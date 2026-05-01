const User = require('../models/User');
const Property = require('../models/Property');
const Inquiry = require('../models/Inquiry');
const Payment = require('../models/Payment');
const { apiResponse } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const cache = require('../config/cache');
const { sendEmail, templates } = require('../services/email.service');

/**
 * Admin Controller
 */

// 1. GET ALL PROPERTIES (With status filter)
exports.getProperties = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.validated.query;

  const filter = { isDeleted: false };
  if (status === 'pending') filter.isApproved = false;
  if (status === 'approved') filter.isApproved = true;
  if (status === 'rejected') filter.rejectionReason = { $exists: true, $ne: '' };

  const properties = await Property.find(filter)
    .populate('agentId', 'name email phone agentProfile.agencyName agentProfile.reraNumber agentStatus')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const total = await Property.countDocuments(filter);

  return apiResponse.success(res, 200, 'Properties retrieved', properties, {
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalCount: total
  });
});

// 2. APPROVE PROPERTY
exports.approveProperty = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;

  const property = await Property.findById(id).populate('agentId', 'name email');
  if (!property) return apiResponse.error(res, 404, 'Property not found');

  property.isApproved = true;
  property.rejectionReason = '';
  await property.save();

  // Invalidate Caches
  cache.del(`property:${id}`);
  cache.keys().filter(k => k.startsWith('nearby:')).forEach(k => cache.del(k));

  // Notify Agent
  await sendEmail({
    to: property.agentId.email,
    subject: 'Property Listing Approved',
    html: `<p>Hi ${property.agentId.name}, your listing "${property.title}" has been approved and is now live!</p>`,
    type: 'approval'
  });

  return apiResponse.success(res, 200, 'Property approved', property);
});

// 3. REJECT PROPERTY
exports.rejectProperty = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;
  const { rejectionReason } = req.validated.body;

  const property = await Property.findById(id).populate('agentId', 'name email');
  if (!property) return apiResponse.error(res, 404, 'Property not found');

  property.isApproved = false;
  property.rejectionReason = rejectionReason;
  await property.save();

  // Notify Agent
  await sendEmail({
    to: property.agentId.email,
    subject: 'Property Listing Rejected',
    html: `<p>Hi ${property.agentId.name}, your listing "${property.title}" was rejected for the following reason: ${rejectionReason}</p>`,
    type: 'rejection'
  });

  return apiResponse.success(res, 200, 'Property rejected', property);
});

// 4. BULK APPROVE PROPERTIES
exports.bulkApproveProperties = asyncHandler(async (req, res) => {
  const { ids } = req.validated.body;

  const result = await Property.updateMany(
    { _id: { $in: ids }, isDeleted: false },
    { isApproved: true, rejectionReason: '' }
  );

  // Invalidate multiple caches
  ids.forEach(id => cache.del(`property:${id}`));
  cache.keys().filter(k => k.startsWith('nearby:')).forEach(k => cache.del(k));

  return apiResponse.success(res, 200, `Bulk approved ${result.modifiedCount} properties`, { approvedCount: result.modifiedCount });
});

// 5. GET SYSTEM STATS
exports.getSystemStats = asyncHandler(async (req, res) => {
  // Check Cache
  const cachedStats = cache.get('admin:stats');
  if (cachedStats) return apiResponse.success(res, 200, 'Stats (cached)', cachedStats);

  const [
    totalUsers,
    totalBuyers,
    totalAgents,
    pendingAgents,
    activeProperties,
    pendingProperties,
    totalInquiries,
    monthlyRevenue
  ] = await Promise.all([
    User.countDocuments({ isDeleted: false }),
    User.countDocuments({ role: 'Buyer', isDeleted: false }),
    User.countDocuments({ role: 'Agent', isDeleted: false }),
    User.countDocuments({ agentStatus: 'pending_verification' }),
    Property.countDocuments({ isApproved: true, isDeleted: false }),
    Property.countDocuments({ isApproved: false, isDeleted: false }),
    Inquiry.countDocuments(),
    Payment.aggregate([
      { $match: { status: 'paid', paidAt: { $gte: new Date(new Date().setDate(1)) } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ])
  ]);

  const stats = {
    totalUsers,
    totalBuyers,
    totalAgents,
    pendingAgents,
    activeProperties,
    pendingProperties,
    totalInquiries,
    monthlyRevenue: monthlyRevenue[0] ? monthlyRevenue[0].total : 0
  };

  cache.set('admin:stats', stats, 300);

  return apiResponse.success(res, 200, 'System stats retrieved', stats);
});

// 6. BAN USER
exports.banUser = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;

  const user = await User.findById(id);
  if (!user) return apiResponse.error(res, 404, 'User not found');

  user.isBanned = true;
  // Blacklist all refresh tokens
  user.refreshTokens.forEach(rt => {
    cache.set(`blacklist:${rt.token}`, true, 7 * 24 * 3600);
  });
  user.refreshTokens = [];
  await user.save();

  return apiResponse.success(res, 200, 'User banned and all sessions revoked');
});

// 7. GET AGENT APPLICATIONS
exports.getAgentApplications = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.validated.query;
  
  const filter = { role: 'Agent', isDeleted: false };
  if (status) filter.agentStatus = status;

  const agents = await User.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const total = await User.countDocuments(filter);

  return apiResponse.success(res, 200, 'Agent applications retrieved', agents, {
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalCount: total
  });
});

// 8. VERIFY AGENT
exports.verifyAgent = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;

  const user = await User.findById(id);
  if (!user || user.role !== 'Agent') return apiResponse.error(res, 404, 'Agent not found');

  user.agentStatus = 'verified';
  await user.save();

  await sendEmail({
    to: user.email,
    subject: 'Agent Account Verified',
    html: templates.agentAccountApproved(user.name),
    type: 'agent_verified'
  });

  return apiResponse.success(res, 200, 'Agent verified successfully');
});

// 9. REJECT AGENT
exports.rejectAgent = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;
  const { reason } = req.validated.body;

  const user = await User.findById(id);
  if (!user || user.role !== 'Agent') return apiResponse.error(res, 404, 'Agent not found');

  user.agentStatus = 'rejected';
  user.agentRejectionReason = reason;
  await user.save();

  await sendEmail({
    to: user.email,
    subject: 'Agent Application Status',
    html: templates.agentAccountRejected(user.name, reason),
    type: 'agent_rejected'
  });

  return apiResponse.success(res, 200, 'Agent application rejected');
});
