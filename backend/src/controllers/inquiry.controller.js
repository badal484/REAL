const Inquiry = require('../models/Inquiry');
const Property = require('../models/Property');
const User = require('../models/User');
const { apiResponse } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { sendEmail, templates } = require('../services/email.service');

/**
 * Inquiry Controller
 */

// 1. CREATE INQUIRY (Buyer only)
exports.createInquiry = asyncHandler(async (req, res) => {
  const { propertyId, message, contactPhone } = req.validated.body;
  const buyerId = req.user._id;

  // 1. Check if property exists and is active
  const property = await Property.findOne({ _id: propertyId, isDeleted: false, isActive: true });
  if (!property) {
    return apiResponse.error(res, 404, 'Property not found or no longer active');
  }

  // 2. Prevent duplicate inquiries
  const existing = await Inquiry.findOne({ propertyId, buyerId });
  if (existing) {
    return apiResponse.error(res, 409, 'You have already sent an inquiry for this property', 'ALREADY_INQUIRED');
  }

  // 3. Create Inquiry
  const inquiry = await Inquiry.create({
    propertyId,
    buyerId,
    agentId: property.agentId,
    message,
    contactPhone
  });

  // 4. Update property inquiry count (fire and forget)
  Property.findByIdAndUpdate(propertyId, { $inc: { inquiryCount: 1 } }).exec();

  // 5. Notify Agent
  const [agent, buyer] = await Promise.all([
    User.findById(property.agentId).select('name email'),
    User.findById(buyerId).select('name')
  ]);

  if (agent) {
    sendEmail({
      to: agent.email,
      subject: `New Inquiry for ${property.title}`,
      html: templates.inquiryNotification(
        agent.name,
        buyer.name,
        contactPhone,
        message,
        property.title
      ),
      type: 'inquiry_notification'
    });
  }

  return apiResponse.success(res, 201, 'Inquiry sent successfully', inquiry);
});

// 2. GET INQUIRIES (Role-based)
exports.getInquiries = asyncHandler(async (req, res) => {
  const { propertyId, page, limit } = req.validated.query;
  const user = req.user;

  const filter = {};

  // Role-based filtering
  if (user.role === 'Buyer') {
    filter.buyerId = user._id;
  } else if (user.role === 'Agent') {
    filter.agentId = user._id;
    if (propertyId) filter.propertyId = propertyId; // Agent can filter by their own property
  } else if (user.role === 'Admin') {
    if (propertyId) filter.propertyId = propertyId;
  }

  const inquiries = await Inquiry.find(filter)
    .populate('propertyId', 'title images price city locality')
    .populate('buyerId', 'name email phone')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const total = await Inquiry.countDocuments(filter);

  // Mark as read if an agent is viewing their own inquiries
  if (user.role === 'Agent') {
    const unreadIds = inquiries.filter(i => i.status === 'new').map(i => i._id);
    if (unreadIds.length > 0) {
      await Inquiry.updateMany({ _id: { $in: unreadIds } }, { status: 'read' });
    }
  }

  return apiResponse.success(res, 200, 'Inquiries retrieved', inquiries, {
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalCount: total
  });
});
