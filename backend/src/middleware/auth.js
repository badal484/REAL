const jwt = require('jsonwebtoken');
const cache = require('../config/cache');
const User = require('../models/User');
const { apiResponse } = require('../utils/apiResponse');

const auth = async (req, res, next) => {
  try {
    // 1. Extract Bearer token
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return apiResponse.error(res, 401, 'Authentication required', 'AUTH_REQUIRED');
    }

    // 2. Check blacklist in node-cache
    const isBlacklisted = cache.get(`blacklist:${token}`);
    if (isBlacklisted) {
      return apiResponse.error(res, 401, 'Token is no longer valid', 'TOKEN_BLACKLISTED');
    }

    // 3. Verify Token
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    // 4. Check iat vs SERVER_START_TIME (handles post-restart invalidation)
    if (decoded.iat * 1000 < global.SERVER_START_TIME) {
      return apiResponse.error(res, 401, 'Session expired due to server restart', 'SESSION_EXPIRED_RESTART');
    }

    // 5. Find user (lean query for performance)
    const user = await User.findById(decoded.userId)
      .select('_id role isBanned isDeleted agentStatus')
      .lean();

    if (!user) {
      return apiResponse.error(res, 401, 'User not found', 'USER_NOT_FOUND');
    }

    // 6. Check if Banned or Deleted
    if (user.isBanned) {
      return apiResponse.error(res, 403, 'Your account has been banned', 'ACCOUNT_BANNED');
    }

    if (user.isDeleted) {
      return apiResponse.error(res, 403, 'Your account has been deleted', 'ACCOUNT_DELETED');
    }

    // Attach user and token to request
    req.user = user;
    req.token = token;
    next();

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return apiResponse.error(res, 401, 'Token expired', 'TOKEN_EXPIRED');
    }
    return apiResponse.error(res, 401, 'Invalid token', 'INVALID_TOKEN');
  }
};

module.exports = auth;
