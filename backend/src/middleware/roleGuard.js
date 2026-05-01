const { apiResponse } = require('../utils/apiResponse');

/**
 * Check if user has one of the required roles
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return apiResponse.error(res, 403, 'Permission denied', 'FORBIDDEN_ROLE');
    }
    next();
  };
};

/**
 * Strict check for verified agents only
 */
const requireVerifiedAgent = (req, res, next) => {
  if (req.user.role !== 'Agent') {
    return apiResponse.error(res, 403, 'Only agents can access this', 'NOT_AN_AGENT');
  }

  if (req.user.agentStatus !== 'verified') {
    return apiResponse.error(res, 403, 'Agent account not verified yet', 'AGENT_NOT_VERIFIED');
  }

  next();
};

module.exports = {
  requireRole,
  requireVerifiedAgent
};
