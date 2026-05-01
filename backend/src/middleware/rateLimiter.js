const rateLimit = require('express-rate-limit');
const { apiResponse } = require('../utils/apiResponse');

const createLimiter = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      return apiResponse.error(res, 429, message, 'TOO_MANY_REQUESTS');
    }
  });
};

// General API Rate Limiter: 100 requests per 15 minutes
const generalLimiter = createLimiter(
  15 * 60 * 1000, 
  100, 
  'Too many requests from this IP, please try again after 15 minutes'
);

// Auth Rate Limiter (Login/Register/OTP): 5 requests per 15 minutes
const authLimiter = createLimiter(
  15 * 60 * 1000, 
  process.env.NODE_ENV === 'development' ? 50 : 5, 
  'Too many auth attempts, please try again after 15 minutes'
);

// Payment Rate Limiter: 10 requests per 15 minutes
const paymentLimiter = createLimiter(
  15 * 60 * 1000, 
  10, 
  'Too many payment attempts, please try again after 15 minutes'
);

module.exports = {
  generalLimiter,
  authLimiter,
  paymentLimiter
};
