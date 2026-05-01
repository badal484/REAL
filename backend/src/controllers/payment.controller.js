const Property = require('../models/Property');
const Payment = require('../models/Payment');
const { apiResponse } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const cache = require('../config/cache');
const { createOrder, verifyWebhookSignature } = require('../services/payment.service');
const { sendEmail } = require('../services/email.service');

/**
 * Payment Controller
 */

// 1. CREATE RAZORPAY ORDER
exports.createPaymentOrder = asyncHandler(async (req, res) => {
  const { propertyId, planType } = req.validated.body;
  const agentId = req.user._id;

  // Verify property ownership and eligibility
  const property = await Property.findOne({ _id: propertyId, agentId, isDeleted: false });
  if (!property) {
    return apiResponse.error(res, 404, 'Property not found or not owned by you');
  }

  // Check if already featured and not expired
  if (property.isFeatured && property.featuredExpiresAt > Date.now()) {
    return apiResponse.success(res, 200, 'Property is already featured', {
      isFeatured: true,
      expiresAt: property.featuredExpiresAt
    });
  }

  const amount = 99900; // ₹999.00 in paise
  const currency = 'INR';
  const receipt = `rcpt_${Date.now()}`;

  try {
    const razorpayOrder = await createOrder({
      amount,
      currency,
      receipt,
      notes: { propertyId: propertyId.toString(), agentId: agentId.toString(), planType }
    });

    // Save initial Payment record
    const payment = await Payment.create({
      agentId,
      propertyId,
      razorpayOrderId: razorpayOrder.id,
      amount: amount / 100,
      currency,
      status: 'created'
    });

    return apiResponse.success(res, 201, 'Order created', {
      orderId: razorpayOrder.id,
      amount,
      currency,
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    return apiResponse.error(res, 503, 'Payment service unavailable', 'PAYMENT_SERVICE_ERROR');
  }
});

// 2. WEBHOOK HANDLER
exports.handleWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const rawBody = req.body; // Captured by rawBodyMiddleware

  // Verify HMAC Signature
  const isValid = verifyWebhookSignature(rawBody, signature);
  if (!isValid) {
    return apiResponse.error(res, 400, 'Invalid webhook signature', 'INVALID_WEBHOOK_SIG');
  }

  const event = JSON.parse(rawBody.toString());

  // Idempotency: Process only payment.captured
  if (event.event === 'payment.captured') {
    const { id: paymentId, order_id: orderId, notes } = event.payload.payment.entity;

    const payment = await Payment.findOne({ razorpayOrderId: orderId });
    if (!payment) return res.status(200).send('Order not found'); // Best effort

    // Prevent duplicate processing
    if (payment.status === 'paid') return res.status(200).send('Already processed');

    // Update Payment
    payment.status = 'paid';
    payment.razorpayPaymentId = paymentId;
    payment.paidAt = new Date();
    await payment.save();

    // Update Property to Featured (30 Days)
    const property = await Property.findById(notes.propertyId);
    if (property) {
      property.isFeatured = true;
      property.featuredExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await property.save();

      // Invalidate Cache
      cache.del(`property:${property._id}`);
      cache.keys().filter(k => k.startsWith('nearby:')).forEach(k => cache.del(k));

      // Notify Agent
      const user = await require('../models/User').findById(property.agentId).select('email name');
      if (user) {
        await sendEmail({
          to: user.email,
          subject: 'Property Featured Successful',
          html: `<p>Hi ${user.name}, your property "${property.title}" is now featured for 30 days!</p>`,
          type: 'payment_success'
        });
      }
    }
  }

  return res.status(200).json({ status: 'ok' });
});

// 3. VERIFY PAYMENT STATUS (Polling fallback)
exports.verifyPayment = asyncHandler(async (req, res) => {
  const { orderId } = req.params;

  const payment = await Payment.findOne({ razorpayOrderId: orderId });
  if (!payment) return apiResponse.error(res, 404, 'Payment record not found');

  return apiResponse.success(res, 200, 'Payment status', {
    success: payment.status === 'paid',
    status: payment.status,
    isFeatured: payment.status === 'paid'
  });
});
