const express = require('express');
const paymentController = require('../controllers/payment.controller');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { requireVerifiedAgent } = require('../middleware/roleGuard');
const schemas = require('../validators');
const { paymentLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

/**
 * Payment Routes
 * Note: Webhook is mounted at /api/payments/webhook in app.js
 * Other routes are mounted at /api/payments in app.js
 */

// 1. Webhook (No Auth, Raw Body handled by middleware in app.js)
router.post(
  '/', 
  paymentController.handleWebhook
);

// 2. Create Order (Agent Only)
router.post(
  '/create-order',
  auth,
  requireVerifiedAgent,
  paymentLimiter,
  validate(schemas.createOrderSchema),
  paymentController.createPaymentOrder
);

// 3. Verify Payment (Agent Only)
router.get(
  '/verify/:orderId',
  auth,
  requireVerifiedAgent,
  paymentController.verifyPayment
);

module.exports = router;
