const mongoose = require('mongoose');

const savedPropertySchema = new mongoose.Schema({
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Buyer ID is required']
  },
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: [true, 'Property ID is required']
  }
}, {
  timestamps: true
});

// Explicit Indexes
savedPropertySchema.index({ buyerId: 1, propertyId: 1 }, { unique: true });

const SavedProperty = mongoose.model('SavedProperty', savedPropertySchema);

module.exports = SavedProperty;
