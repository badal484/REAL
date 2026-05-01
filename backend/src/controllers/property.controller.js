const crypto = require('crypto');
const Property = require('../models/Property');
const SavedProperty = require('../models/SavedProperty');
const { apiResponse } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const cache = require('../config/cache');
const { geocodeAddress } = require('../services/geocoding.service');
const { uploadFile, deleteFile } = require('../services/imagekit.service');
const { validateVRAspectRatio } = require('../utils/imageValidator');

/**
 * Property Controller
 */

// 1. DISCOVERY - NEARBY PROPERTIES
exports.getNearbyProperties = asyncHandler(async (req, res) => {
  const { lat, lng, radius, cursor, limit, minPrice, maxPrice, bhk, type, amenities } = req.validated.query;

  // Build filter hash for caching
  const filterParams = { lat, lng, radius, minPrice, maxPrice, bhk, type, amenities };
  const filterHash = crypto.createHash('md5').update(JSON.stringify(filterParams)).digest('hex');
  const cacheKey = `nearby:${lat.toFixed(4)},${lng.toFixed(4)}:${filterHash}`;

  // Check Cache
  const cachedData = cache.get(cacheKey);
  if (cachedData && !cursor) {
    return apiResponse.success(res, 200, 'Nearby properties (cached)', cachedData.properties, { 
      nextCursor: cachedData.nextCursor, 
      totalCount: cachedData.totalCount 
    });
  }

  // Build Mongo Filter
  const filter = { 
    isApproved: true, 
    isDeleted: false, 
    isActive: true 
  };

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = minPrice;
    if (maxPrice) filter.price.$lte = maxPrice;
  }

  if (bhk) filter.bhk = bhk;
  if (type) filter.propertyType = type;
  if (amenities) filter.amenities = { $all: amenities };

  // Geospatial Query
  const properties = await Property.find({
    ...filter,
    location: {
      $nearSphere: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: radius
      }
    },
    ...(cursor ? { _id: { $gt: cursor } } : {})
  })
  .sort({ isFeatured: -1, _id: 1 }) // Featured first, then by ID for cursor stability
  .limit(limit + 1)
  .select('title price bhk propertyType images location isFeatured viewCount city locality agentId')
  .lean();

  const hasMore = properties.length > limit;
  const results = hasMore ? properties.slice(0, limit) : properties;
  const nextCursor = hasMore ? results[results.length - 1]._id : null;

  const responseData = {
    properties: results,
    nextCursor,
    totalCount: results.length // This is simplified; usually you'd want a separate count
  };

  // Cache only the first page
  if (!cursor) cache.set(cacheKey, responseData, 120);

  return apiResponse.success(res, 200, 'Nearby properties found', responseData.properties, { nextCursor });
});

// 2. SEARCH PROPERTIES
exports.searchProperties = asyncHandler(async (req, res) => {
  const { q, minPrice, maxPrice, bhk, type, amenities, city, page, limit } = req.validated.query;

  const filter = { isApproved: true, isDeleted: false, isActive: true };

  if (q) filter.$text = { $search: q };
  if (city) filter.city = new RegExp(city, 'i');
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = minPrice;
    if (maxPrice) filter.price.$lte = maxPrice;
  }
  if (bhk) filter.bhk = bhk;
  if (type) filter.propertyType = type;
  if (amenities) filter.amenities = { $all: amenities };

  const properties = await Property.find(filter)
    .sort({ isFeatured: -1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const total = await Property.countDocuments(filter);

  return apiResponse.success(res, 200, 'Search results', properties, {
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalCount: total
  });
});

// 3. PROPERTY DETAILS
exports.getPropertyDetails = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;

  // Check Cache
  const cacheKey = `property:${id}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    // Fire and forget view increment
    Property.findByIdAndUpdate(id, { $inc: { viewCount: 1 } }).exec();
    return apiResponse.success(res, 200, 'Property details (cached)', cached);
  }

  const property = await Property.findOne({ _id: id, isDeleted: false })
    .populate('agentId', 'name phone avatar agentProfile.agencyName agentProfile.reraNumber')
    .lean();

  if (!property) {
    return apiResponse.error(res, 404, 'Property not found', 'PROPERTY_NOT_FOUND');
  }

  // Get similar properties
  const similarProperties = await Property.find({
    city: property.city,
    bhk: property.bhk,
    price: { $gte: property.price * 0.8, $lte: property.price * 1.2 },
    isApproved: true,
    isDeleted: false,
    _id: { $ne: id }
  })
  .limit(4)
  .select('title price images locality bhk')
  .lean();

  const data = { property, similarProperties };
  cache.set(cacheKey, data, 600);

  // Increment view count
  Property.findByIdAndUpdate(id, { $inc: { viewCount: 1 } }).exec();

  return apiResponse.success(res, 200, 'Property details', data);
});

// 4. CREATE PROPERTY (Agent)
exports.createProperty = asyncHandler(async (req, res) => {
  const data = req.validated.body;
  const agentId = req.user._id;

  // 1. Geocoding
  const geo = await geocodeAddress(`${data.address}, ${data.locality}, ${data.city}`);
  
  // 2. Initial Property Object
  const property = new Property({
    ...data,
    agentId,
    location: {
      type: 'Point',
      coordinates: [geo.lng, geo.lat]
    }
  });

  // 3. Handle Media Uploads
  const imageFiles = req.files.images || [];
  const vrFile = req.files.vrImage ? req.files.vrImage[0] : null;

  const uploadedImages = [];
  for (const file of imageFiles) {
    const upload = await uploadFile({
      buffer: file.buffer,
      fileName: `img_${Date.now()}`,
      folder: `/properties/${agentId}/${property._id}/images/`
    });
    if (!upload.failed) {
      uploadedImages.push({ url: upload.url, fileId: upload.fileId });
    }
  }
  property.images = uploadedImages;

  if (vrFile) {
    // Validate aspect ratio
    const isValidVR = validateVRAspectRatio(vrFile.buffer);
    if (!isValidVR) {
      // Don't fail the whole request, but log it or warn
      console.warn('[PROPERTY] VR Image failed aspect ratio check');
    }
    
    const vrUpload = await uploadFile({
      buffer: vrFile.buffer,
      fileName: `vr_${Date.now()}`,
      folder: `/properties/${agentId}/${property._id}/vr/`
    });
    if (!vrUpload.failed) {
      property.vrImageUrl = vrUpload.url;
      property.vrImageFileId = vrUpload.fileId;
    }
  }

  await property.save();

  // Clear nearby caches as a new property exists
  cache.keys().filter(k => k.startsWith('nearby:')).forEach(k => cache.del(k));

  return apiResponse.success(res, 201, 'Property created and awaiting approval', property);
});

// 5. UPDATE PROPERTY
exports.updateProperty = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;
  const updates = req.validated.body;

  const property = await Property.findOne({ _id: id, isDeleted: false });
  if (!property) return apiResponse.error(res, 404, 'Property not found');

  // Verify Ownership
  if (property.agentId.toString() !== req.user._id.toString()) {
    return apiResponse.error(res, 403, 'Not authorized to edit this property');
  }

  // If approved, reset status for re-review
  if (property.isApproved) {
    property.isApproved = false;
    // Notify admin
  }

  Object.assign(property, updates);
  await property.save();

  cache.del(`property:${id}`);
  
  return apiResponse.success(res, 200, 'Property updated', property);
});

// 6. DELETE PROPERTY
exports.deleteProperty = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;

  const property = await Property.findOne({ _id: id, isDeleted: false });
  if (!property) return apiResponse.error(res, 404, 'Property not found');

  if (property.agentId.toString() !== req.user._id.toString()) {
    return apiResponse.error(res, 403, 'Not authorized');
  }

  property.isDeleted = true;
  property.isActive = false;
  await property.save();

  // Fire and forget: cleanup ImageKit
  property.images.forEach(img => deleteFile(img.fileId));
  if (property.vrImageFileId) deleteFile(property.vrImageFileId);

  cache.del(`property:${id}`);
  
  return apiResponse.success(res, 200, 'Property deleted');
});



// 7. SAVE / UNSAVE PROPERTY
exports.toggleSaveProperty = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;
  const buyerId = req.user._id;

  const existing = await SavedProperty.findOne({ buyerId, propertyId: id });

  if (existing) {
    await existing.deleteOne();
    await Property.findByIdAndUpdate(id, { $inc: { savedCount: -1 } });
    return apiResponse.success(res, 200, 'Property unsaved', { isSaved: false });
  } else {
    await SavedProperty.create({ buyerId, propertyId: id });
    await Property.findByIdAndUpdate(id, { $inc: { savedCount: 1 } });
    return apiResponse.success(res, 200, 'Property saved', { isSaved: true });
  }
});

// 8. GET WISHLIST
exports.getWishlist = asyncHandler(async (req, res) => {
  const buyerId = req.user._id;

  const saved = await SavedProperty.find({ buyerId })
    .populate({
      path: 'propertyId',
      select: 'title price bhk propertyType images location city locality isFeatured',
      match: { isDeleted: false, isActive: true }
    })
    .sort({ createdAt: -1 })
    .lean();

  // Filter out any null propertyId (cases where match didn't find anything)
  const properties = saved
    .filter(s => s.propertyId)
    .map(s => s.propertyId);

  return apiResponse.success(res, 200, 'Wishlist retrieved', properties);
});

// 9. GEOCODE ADDRESS (For frontend map placement)
exports.geocode = asyncHandler(async (req, res) => {
  const { address } = req.validated.query;
  const geo = await geocodeAddress(address);
  return apiResponse.success(res, 200, 'Geocoding successful', geo);
});
