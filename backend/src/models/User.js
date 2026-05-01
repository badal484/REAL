const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true
    // Indian phone validation will be handled by Zod on input, 
    // but we can add a basic regex here too for safety
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false
  },
  role: {
    type: String,
    enum: ['Buyer', 'Agent', 'Admin'],
    required: [true, 'Role is required']
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  isBanned: {
    type: Boolean,
    default: false
  },
  isDeleted: {
    type: Boolean,
    default: false,
    index: true
  },
  avatar: {
    url: String,
    fileId: String
  },
  city: {
    type: String,
    trim: true
  },
  verificationOtp: {
    type: String,
    select: false
  },
  verificationOtpExpires: {
    type: Date,
    select: false
  },
  refreshTokens: [{
    token: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  }],
  // Agent-specific fields
  agentProfile: {
    reraNumber: String,
    agencyName: String,
    experience: {
      type: Number,
      min: 0,
      max: 50
    },
    operatingCities: [String],
    bio: {
      type: String,
      maxlength: 500
    },
    govIdUrl: String,
    govIdFileId: String
  },
  agentStatus: {
    type: String,
    enum: ['pending_verification', 'verified', 'rejected', 'suspended'],
    default: null // null for Buyers
  },
  agentRejectionReason: String
}, {
  timestamps: true
});

// Explicit Indexes
userSchema.index({ role: 1, isDeleted: 1 });
userSchema.index({ agentStatus: 1 });

// Middleware to enforce FIFO for refreshTokens (max 5)
userSchema.pre('save', function(next) {
  if (this.refreshTokens && this.refreshTokens.length > 5) {
    this.refreshTokens = this.refreshTokens.slice(-5);
  }
  next();
});

const User = mongoose.model('User', userSchema);

module.exports = User;
