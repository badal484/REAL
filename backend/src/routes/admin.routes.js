const express = require('express');
const adminController = require('../controllers/admin.controller');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/roleGuard');
const schemas = require('../validators');

const router = express.Router();

// All admin routes require Admin role
router.use(auth);
router.use(requireRole('Admin'));

// ── Property Management ──────────────────────────────────
router.get(
  '/properties',
  validate(schemas.adminGetPropertiesSchema),
  adminController.getProperties
);

router.put(
  '/properties/:id/approve',
  validate(schemas.propertyIdParamSchema),
  adminController.approveProperty
);

router.put(
  '/properties/:id/reject',
  validate(schemas.rejectPropertySchema),
  adminController.rejectProperty
);

router.post(
  '/properties/bulk-approve',
  validate(schemas.bulkApproveSchema),
  adminController.bulkApproveProperties
);

// ── Agent Management ─────────────────────────────────────
router.get(
  '/agents/applications',
  validate(schemas.adminGetPropertiesSchema), // Reusing schema for status/pagination
  adminController.getAgentApplications
);

router.put(
  '/agents/:id/verify',
  validate(schemas.propertyIdParamSchema),
  adminController.verifyAgent
);

router.put(
  '/agents/:id/reject',
  validate(schemas.rejectAgentSchema),
  adminController.rejectAgent
);

// ── System & User Moderation ─────────────────────────────
router.get(
  '/stats',
  adminController.getSystemStats
);

router.put(
  '/users/:id/ban',
  validate(schemas.banUserSchema),
  adminController.banUser
);

module.exports = router;
