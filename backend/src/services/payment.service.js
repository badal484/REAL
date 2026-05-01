const Razorpay = require('razorpay');
const crypto = require('crypto');

/**
 * Razorpay Payment Service
 */

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

/**
 * Create a Razorpay Order
 */
const createOrder = async ({ amount, currency = 'INR', receipt, notes = {} }) => {
  try {
    const options = {
      amount, // Amount in smallest currency unit (e.g., 100 for 1.00 INR)
      currency,
      receipt,
      notes
    };
    const order = await razorpay.orders.create(options);
    return order;
  } catch (error) {
    console.error('[PAYMENT] Razorpay order creation failed:', error.message);
    throw error;
  }
};

/**
 * Verify Webhook Signature
 */
const verifyWebhookSignature = (rawBody, signature) => {
  const expectedSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest('hex');

  return expectedSig === signature;
};

module.exports = {
  createOrder,
  verifyWebhookSignature
};
