const express = require('express');
const multer = require('multer');
const authController = require('../controllers/auth.controller');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const schemas = require('../validators');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Multer setup for temporary memory storage (processed by ImageKit service)
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// ── Public Routes ────────────────────────────────────────

// Buyer Registration
router.post(
  '/register', 
  authLimiter, 
  validate(schemas.registerBuyerSchema), 
  authController.registerBuyer
);

// Agent Registration (Multipart)
router.post(
  '/register-agent', 
  authLimiter, 
  upload.single('govIdImage'),
  validate(schemas.registerAgentSchema), 
  authController.registerAgent
);

// Login
router.post(
  '/login', 
  authLimiter, 
  validate(schemas.loginSchema), 
  authController.login
);

// Token Refresh
router.post(
  '/refresh', 
  validate(schemas.refreshTokenSchema), 
  authController.refreshToken
);

// Forgot Password
router.post(
  '/forgot-password', 
  authLimiter, 
  validate(schemas.forgotPasswordSchema), 
  authController.forgotPassword
);

// Reset Password
router.post(
  '/reset-password', 
  authLimiter, 
  validate(schemas.resetPasswordSchema), 
  authController.resetPassword
);

// Registration OTP Verification
router.post(
  '/verify-otp',
  authLimiter,
  validate(schemas.verifyOTPSchema),
  authController.verifyOTP
);

// Resend Registration OTP
router.post(
  '/resend-otp',
  authLimiter,
  validate(schemas.resendOTPSchema),
  authController.resendOTP
);

// ── Protected Routes ─────────────────────────────────────

// Logout
router.post(
  '/logout', 
  auth, 
  validate(schemas.logoutSchema), 
  authController.logout
);

module.exports = router;
