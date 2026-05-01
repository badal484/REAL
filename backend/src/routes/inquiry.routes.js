const express = require('express');
const inquiryController = require('../controllers/inquiry.controller');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/roleGuard');
const schemas = require('../validators');

const router = express.Router();

// All inquiry routes require authentication
router.use(auth);

// Create Inquiry (Buyer Only)
router.post(
  '/',
  requireRole('Buyer'),
  validate(schemas.createInquirySchema),
  inquiryController.createInquiry
);

// Get Inquiries (Shared - Role based filtering in controller)
router.get(
  '/',
  validate(schemas.getInquiriesSchema),
  inquiryController.getInquiries
);

module.exports = router;
