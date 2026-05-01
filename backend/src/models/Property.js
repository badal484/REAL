const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  agentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Agent ID is required']
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [10, 'Title must be at least 10 characters'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    minlength: [30, 'Description must be at least 30 characters'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  bhk: {
    type: Number,
    required: [true, 'BHK is required'],
    min: 1,
    max: 10
  },
  propertyType: {
    type: String,
    enum: ['Apartment', 'Villa', 'Plot', 'PG', 'Commercial'],
    required: [true, 'Property type is required']
  },
  furnishing: {
    type: String,
    enum: ['Unfurnished', 'Semi-Furnished', 'Fully-Furnished'],
    required: [true, 'Furnishing status is required']
  },
  totalArea: {
    type: Number,
    required: [true, 'Total area is required'],
    min: 1
  },
  address: {
    type: String,
    required: [true, 'Address is required']
  },
  locality: {
    type: String,
    required: [true, 'Locality is required']
  },
  city: {
    type: String,
    required: [true, 'City is required']
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number], // [lng, lat]
      required: true
    }
  },
  amenities: [String],
  images: [{
    url: { type: String, required: true },
    fileId: { type: String, required: true }
  }],
  vrImageUrl: String,
  vrImageFileId: String,
  isApproved: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isDeleted: {
    type: Boolean,
    default: false,
    index: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  featuredExpiresAt: Date,
  rejectionReason: String,
  viewCount: {
    type: Number,
    default: 0
  },
  inquiryCount: {
    type: Number,
    default: 0
  },
  savedCount: {
    type: Number,
    default: 0
  },
  imageUploadFailed: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Explicit Indexes
propertySchema.index({ location: '2dsphere' });
propertySchema.index({ isApproved: 1, isDeleted: 1, isFeatured: -1, createdAt: -1 });
propertySchema.index({ agentId: 1, isDeleted: 1 });
propertySchema.index({ price: 1, bhk: 1, propertyType: 1 });
propertySchema.index({ isFeatured: -1, _id: 1 });
propertySchema.index({ city: 1, isApproved: 1, isDeleted: 1 });
propertySchema.index({ title: 'text', description: 'text' });

const Property = mongoose.model('Property', propertySchema);

module.exports = Property;
