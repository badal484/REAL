const Property = require('../models/Property');
const Inquiry = require('../models/Inquiry');
const Payment = require('../models/Payment');
const { apiResponse } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Agent Controller
 */

// 1. GET AGENT LISTINGS
exports.getMyProperties = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.validated.query;
  const agentId = req.user._id;

  const filter = { agentId, isDeleted: false };
  
  if (status === 'approved') filter.isApproved = true;
  if (status === 'pending') filter.isApproved = false;
  if (status === 'rejected') filter.rejectionReason = { $exists: true, $ne: '' };

  const properties = await Property.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const total = await Property.countDocuments(filter);

  return apiResponse.success(res, 200, 'Your listings retrieved', properties, {
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalCount: total
  });
});

// 2. GET AGENT DASHBOARD STATS
exports.getAgentStats = asyncHandler(async (req, res) => {
  const agentId = req.user._id;

  const [
    activeListings,
    totalViews,
    totalInquiries,
    totalRevenue
  ] = await Promise.all([
    Property.countDocuments({ agentId, isApproved: true, isActive: true, isDeleted: false }),
    Property.aggregate([
      { $match: { agentId, isDeleted: false } },
      { $group: { _id: null, total: { $sum: '$viewCount' } } }
    ]),
    Inquiry.countDocuments({ agentId }),
    Payment.aggregate([
      { $match: { agentId, status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ])
  ]);

  const stats = {
    activeListings,
    views: totalViews[0] ? totalViews[0].total : 0,
    inquiries: totalInquiries,
    revenue: totalRevenue[0] ? totalRevenue[0].total : 0
  };

  return apiResponse.success(res, 200, 'Agent statistics', stats);
});

// 3. GET AGENT PROFILE (Detail)
exports.getAgentProfile = asyncHandler(async (req, res) => {
  // Profile data is already in req.user from auth middleware, 
  // but we can fetch the full profile if needed
  const user = req.user;
  return apiResponse.success(res, 200, 'Agent profile', user);
});
