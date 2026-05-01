const express = require('express');
const agentController = require('../controllers/agent.controller');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { requireVerifiedAgent } = require('../middleware/roleGuard');
const schemas = require('../validators');

const router = express.Router();

// All agent routes require authentication and verified agent status
router.use(auth);
router.use(requireVerifiedAgent);

// Get My Listings
router.get(
  '/properties',
  validate(schemas.agentPropertiesQuerySchema),
  agentController.getMyProperties
);

// Get Dashboard Stats
router.get(
  '/stats',
  agentController.getAgentStats
);

// Get Profile
router.get(
  '/profile',
  agentController.getAgentProfile
);

module.exports = router;
