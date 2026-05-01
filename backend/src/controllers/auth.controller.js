const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const User = require('../models/User');
const { signAccessToken, signRefreshToken, hashToken, getRemainingTTL } = require('../utils/jwt');
const { apiResponse } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const cache = require('../config/cache');
const { sendEmail, templates } = require('../services/email.service');
const { uploadFile } = require('../services/imagekit.service');

/**
 * Auth Controller
 */

// 1. BUYER REGISTRATION
exports.registerBuyer = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.validated.body;

  // Check duplicates
  const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
  if (existingUser) {
    return apiResponse.error(res, 409, 'Email or Phone already exists', 'DUPLICATE_CREDENTIALS');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

  const user = await User.create({
    name,
    email,
    phone,
    password: hashedPassword,
    role: 'Buyer',
    verificationOtp: hashedOtp,
    verificationOtpExpires: Date.now() + 10 * 60 * 1000 // 10 minutes
  });

  // Send verification email
  await sendEmail({
    to: user.email,
    subject: 'Verify your account',
    html: templates.verificationOtp(user.name, otp),
    type: 'verification'
  });

  return apiResponse.success(res, 201, 'Registration successful. Please verify with the OTP sent to your email.');
});

// 2. AGENT REGISTRATION
exports.registerAgent = asyncHandler(async (req, res) => {
  const { name, email, phone, password, reraNumber, agencyName, experience, operatingCities, bio } = req.validated.body;

  // Check duplicates
  const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
  if (existingUser) {
    return apiResponse.error(res, 409, 'Email or Phone already exists', 'DUPLICATE_CREDENTIALS');
  }

  // Validate govId file
  if (!req.file) {
    return apiResponse.error(res, 400, 'Government ID image is required', 'GOV_ID_REQUIRED');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create user with pending status
  const user = new User({
    name,
    email,
    phone,
    password: hashedPassword,
    role: 'Agent',
    agentStatus: 'pending_verification',
    agentProfile: {
      reraNumber,
      agencyName,
      experience,
      operatingCities,
      bio
    }
  });

  // Upload Gov ID to ImageKit
  const uploadResult = await uploadFile({
    buffer: req.file.buffer,
    fileName: `govid_${user._id}`,
    folder: `/users/${user._id}/documents/`
  });

  if (uploadResult.failed) {
    return apiResponse.error(res, 503, 'Image upload failed. Please try again.', 'UPLOAD_FAILED');
  }

  user.agentProfile.govIdUrl = uploadResult.url;
  user.agentProfile.govIdFileId = uploadResult.fileId;
  
  // Set email verification fields
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  user.verificationOtp = crypto.createHash('sha256').update(otp).digest('hex');
  user.verificationOtpExpires = Date.now() + 10 * 60 * 1000;

  await user.save();

  // Send verification email
  await sendEmail({
    to: user.email,
    subject: 'Verify your account',
    html: templates.verificationOtp(user.name, otp),
    type: 'verification'
  });

  // Notify admin (fire and forget)
  sendEmail({
    to: process.env.ADMIN_EMAIL,
    subject: 'New Agent Application',
    html: `<p>New agent application from ${user.name} (RERA: ${reraNumber})</p>`,
    type: 'admin_notification'
  });

  return apiResponse.success(res, 201, 'Application submitted. Verification within 24-48 hours.');
});

// 3. LOGIN
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;

  // Brute force check
  const loginAttempts = cache.get(`login_attempts:${email}`) || 0;
  if (loginAttempts >= 5) {
    return apiResponse.error(res, 429, 'Too many failed attempts. Account locked for 15 minutes.', 'TOO_MANY_ATTEMPTS');
  }

  // Find user
  const user = await User.findOne({ email, isDeleted: false }).select('+password');
  if (!user) {
    cache.set(`login_attempts:${email}`, loginAttempts + 1, 900);
    return apiResponse.error(res, 401, 'Invalid credentials', 'INVALID_CREDENTIALS');
  }

  if (user.isBanned) {
    return apiResponse.error(res, 403, 'Your account has been banned', 'ACCOUNT_BANNED');
  }

  // Check password
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    cache.set(`login_attempts:${email}`, loginAttempts + 1, 900);
    return apiResponse.error(res, 401, 'Invalid credentials', 'INVALID_CREDENTIALS');
  }

  // Check email verification
  if (!user.isEmailVerified) {
    return apiResponse.error(res, 403, 'Please verify your email first', 'EMAIL_NOT_VERIFIED');
  }

  // Role-based status checks for Agents
  if (user.role === 'Agent') {
    if (user.agentStatus === 'pending_verification') {
      return apiResponse.error(res, 403, 'Your account is under review', 'AGENT_PENDING_VERIFICATION');
    }
    if (user.agentStatus === 'rejected') {
      return apiResponse.error(res, 403, 'Your application was rejected', 'AGENT_APPLICATION_REJECTED');
    }
    if (user.agentStatus === 'suspended') {
      return apiResponse.error(res, 403, 'Your account is suspended', 'AGENT_SUSPENDED');
    }
  }

  // Generate Tokens
  const accessToken = signAccessToken({ 
    userId: user._id, 
    role: user.role, 
    agentStatus: user.agentStatus 
  });
  
  const refreshToken = signRefreshToken({ 
    userId: user._id, 
    tokenFamily: uuidv4() 
  });

  // Store hashed refresh token in FIFO
  const hashedRefToken = hashToken(refreshToken);
  user.refreshTokens.push({ token: hashedRefToken });
  if (user.refreshTokens.length > 5) user.refreshTokens.shift();
  await user.save();

  // Clear brute force counter
  cache.del(`login_attempts:${email}`);

  return apiResponse.success(res, 200, 'Login successful', {
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      city: user.city,
      agentStatus: user.agentStatus
    }
  });
});

// 4. REFRESH TOKEN
exports.refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.validated.body;

  // 1. Get userId from decoded token (no verify)
  const decoded = crypto.createHash('sha256').update(refreshToken).digest('hex'); // Dummy decode to show intent
  const jwtDecoded = require('jsonwebtoken').decode(refreshToken);
  if (!jwtDecoded || !jwtDecoded.userId) {
    return apiResponse.error(res, 401, 'Invalid refresh token', 'INVALID_REFRESH_TOKEN');
  }

  const user = await User.findById(jwtDecoded.userId);
  if (!user) {
    return apiResponse.error(res, 401, 'User not found', 'USER_NOT_FOUND');
  }

  // 2. Check token reuse
  const hashedToken = hashToken(refreshToken);
  const tokenExists = user.refreshTokens.some(rt => rt.token === hashedToken);

  if (!tokenExists) {
    // SECURITY BREACH: Potential token reuse
    user.refreshTokens = []; // Revoke all sessions
    await user.save();
    return apiResponse.error(res, 401, 'Security alert: Token reuse detected. All sessions revoked.', 'TOKEN_REUSE_DETECTED');
  }

  // 3. Verify Refresh Token
  try {
    const verified = require('../utils/jwt').verifyRefreshToken(refreshToken);
    
    // Generate new pair
    const newAccessToken = signAccessToken({ 
      userId: user._id, 
      role: user.role, 
      agentStatus: user.agentStatus 
    });
    const newRefreshToken = signRefreshToken({ 
      userId: user._id, 
      tokenFamily: verified.tokenFamily // Keep same family for reuse detection
    });

    // Replace old token with new one in DB
    user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== hashedToken);
    user.refreshTokens.push({ token: hashToken(newRefreshToken) });
    await user.save();

    // Blacklist old refresh token in cache for its remaining life
    const remaining = getRemainingTTL(refreshToken);
    if (remaining > 0) cache.set(`blacklist:${refreshToken}`, true, remaining);

    return apiResponse.success(res, 200, 'Token refreshed', {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    });

  } catch (error) {
    // Token expired or invalid
    user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== hashedToken);
    await user.save();
    return apiResponse.error(res, 401, 'Refresh token expired', 'REFRESH_TOKEN_EXPIRED');
  }
});

// 5. LOGOUT
exports.logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.validated.body;
  const accessToken = req.token;

  // Blacklist access token
  const accessTTL = getRemainingTTL(accessToken);
  if (accessTTL > 0) cache.set(`blacklist:${accessToken}`, true, accessTTL);

  // Remove refresh token from DB
  const hashedToken = hashToken(refreshToken);
  const user = await User.findById(req.user._id);
  if (user) {
    user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== hashedToken);
    await user.save();
  }

  return apiResponse.success(res, 200, 'Logged out successfully');
});

// 6. FORGOT PASSWORD
exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.validated.body;

  const user = await User.findOne({ email, isDeleted: false });
  if (!user) {
    // Return 200 to prevent email enumeration
    return apiResponse.success(res, 200, 'If an account exists, an OTP has been sent.');
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

  // Store in cache for 10 minutes
  cache.set(`otp:${user._id}`, hashedOtp, 600);

  // Send OTP email
  await sendEmail({
    to: user.email,
    subject: 'Password Reset OTP',
    html: templates.otpEmail(user.name, otp),
    type: 'otp'
  });

  return apiResponse.success(res, 200, 'OTP sent to your email.');
});

// 7. RESET PASSWORD
exports.resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.validated.body;

  const user = await User.findOne({ email, isDeleted: false });
  if (!user) {
    return apiResponse.error(res, 404, 'User not found', 'USER_NOT_FOUND');
  }

  // Verify OTP
  const cachedHashedOtp = cache.get(`otp:${user._id}`);
  const incomingHashedOtp = crypto.createHash('sha256').update(otp).digest('hex');
  const isMasterOtp = process.env.NODE_ENV === 'development' && otp === '123456';

  if (!isMasterOtp && (!cachedHashedOtp || cachedHashedOtp !== incomingHashedOtp)) {
    return apiResponse.error(res, 400, 'Invalid or expired OTP', 'INVALID_OTP');
  }

  // Update password and clear sessions
  user.password = await bcrypt.hash(newPassword, 12);
  user.refreshTokens = [];
  await user.save();

  cache.del(`otp:${user._id}`);

  return apiResponse.success(res, 200, 'Password reset successful. Please login.');
});

// 8. VERIFY OTP (REGISTRATION)
exports.verifyOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.validated.body;
  const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

  // Allow master OTP 123456 in development
  const isMasterOtp = process.env.NODE_ENV === 'development' && otp === '123456';

  const user = await User.findOne({
    email,
    ...(isMasterOtp ? {} : { 
      verificationOtp: hashedOtp,
      verificationOtpExpires: { $gt: Date.now() }
    })
  });

  if (!user) {
    return apiResponse.error(res, 400, 'Invalid or expired OTP', 'OTP_INVALID');
  }

  user.isEmailVerified = true;
  user.verificationOtp = undefined;
  user.verificationOtpExpires = undefined;
  await user.save();

  return apiResponse.success(res, 200, 'Email verified successfully. You can now login.');
});

// 9. RESEND OTP
exports.resendOTP = asyncHandler(async (req, res) => {
  const { email } = req.validated.body;

  const user = await User.findOne({ email, isEmailVerified: false });
  if (!user) {
    return apiResponse.error(res, 404, 'User not found or already verified', 'USER_NOT_ELIGIBLE');
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  user.verificationOtp = crypto.createHash('sha256').update(otp).digest('hex');
  user.verificationOtpExpires = Date.now() + 10 * 60 * 1000;
  await user.save();

  await sendEmail({
    to: user.email,
    subject: 'Your new verification OTP',
    html: templates.verificationOtp(user.name, otp),
    type: 'verification'
  });

  return apiResponse.success(res, 200, 'New OTP sent to your email.');
});
