const sizeOf = require('image-size');

/**
 * Image Validation Utility
 */

const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

const validateMimeType = (mimetype) => {
  return ALLOWED_MIMES.includes(mimetype);
};

const validateSize = (bytes, maxMB) => {
  return bytes <= maxMB * 1024 * 1024;
};

/**
 * Validates that the image has a 2:1 aspect ratio (required for VR panoramas)
 */
const validateVRAspectRatio = (buffer) => {
  try {
    const dimensions = sizeOf(buffer);
    const aspectRatio = dimensions.width / dimensions.height;
    // We allow a tiny margin for floating point errors if necessary, 
    // but usually, it should be exact.
    return Math.abs(aspectRatio - 2) < 0.01;
  } catch (error) {
    return false;
  }
};

module.exports = {
  validateMimeType,
  validateSize,
  validateVRAspectRatio
};
