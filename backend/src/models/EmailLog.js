const mongoose = require('mongoose');

const emailLogSchema = new mongoose.Schema({
  to: {
    type: String,
    required: [true, 'Recipient email is required']
  },
  subject: {
    type: String,
    required: [true, 'Subject is required']
  },
  type: {
    type: String, // e.g., 'verification', 'reset_password', 'inquiry'
    required: [true, 'Email type is required']
  },
  status: {
    type: String,
    enum: ['sent', 'failed'],
    required: true
  },
  error: {
    type: String
  },
  retried: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const EmailLog = mongoose.model('EmailLog', emailLogSchema);

module.exports = EmailLog;
