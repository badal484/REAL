const express = require('express');
const multer = require('multer');
const propertyController = require('../controllers/property.controller');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { requireVerifiedAgent, requireRole } = require('../middleware/roleGuard');
const schemas = require('../validators');
const { generalLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Multer setup for property media
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit per file
});

const propertyUpload = upload.fields([
  { name: 'images', maxCount: 10 },
  { name: 'vrImage', maxCount: 1 }
]);

// ── Public / Shared Discovery Routes ─────────────────────

// Get wishlist
router.get(
  '/wishlist',
  auth,
  propertyController.getWishlist
);

// Geocode address
router.get(
  '/geocode',
  generalLimiter,
  validate(schemas.geocodeSchema),
  propertyController.geocode
);

// Nearby properties (Discovery)
router.get(
  '/nearby',
  generalLimiter,
  validate(schemas.nearbyQuerySchema),
  propertyController.getNearbyProperties
);

// Search properties
router.get(
  '/search',
  generalLimiter,
  validate(schemas.searchQuerySchema),
  propertyController.searchProperties
);

// Property details
router.get(
  '/:id',
  generalLimiter,
  validate(schemas.propertyIdParamSchema),
  propertyController.getPropertyDetails
);

// ── Agent Protected Routes ───────────────────────────────

// Create property
router.post(
  '/',
  auth,
  requireVerifiedAgent,
  propertyUpload,
  validate(schemas.createPropertySchema),
  propertyController.createProperty
);

// Update property
router.put(
  '/:id',
  auth,
  requireVerifiedAgent,
  validate(schemas.updatePropertySchema),
  propertyController.updateProperty
);

// Delete property
router.delete(
  '/:id',
  auth,
  requireVerifiedAgent,
  validate(schemas.propertyIdParamSchema),
  propertyController.deleteProperty
);

// ── Buyer Protected Routes ───────────────────────────────

// Toggle Save property
router.post(
  '/:id/save',
  auth,
  requireRole('Buyer'),
  validate(schemas.propertyIdParamSchema),
  propertyController.toggleSaveProperty
);

module.exports = router;
