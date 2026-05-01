const imagekit = require('../config/imagekit');

/**
 * ImageKit Service
 * Handles file uploads, deletions, and authentication parameters.
 */

const uploadFile = async ({ buffer, fileName, folder, tags = [] }) => {
  const retries = 3;
  const delays = [0, 1000, 2000]; // ms

  for (let i = 0; i < retries; i++) {
    try {
      if (delays[i] > 0) await new Promise(res => setTimeout(res, delays[i]));

      const response = await imagekit.upload({
        file: buffer,
        fileName,
        folder,
        tags,
        useUniqueFileName: true
      });

      return {
        url: response.url,
        fileId: response.fileId,
        filePath: response.filePath,
        failed: false
      };
    } catch (error) {
      console.warn(`[IMAGEKIT] Upload attempt ${i + 1} failed: ${error.message}`);
    }
  }

  // If all retries fail, return failed status instead of throwing
  return { failed: true, url: null, fileId: null };
};

/**
 * Delete a file from ImageKit (Fire and forget style)
 */
const deleteFile = async (fileId) => {
  if (!fileId) return;
  try {
    await imagekit.deleteFile(fileId);
  } catch (error) {
    console.error(`[IMAGEKIT] Delete failed for ${fileId}: ${error.message}`);
  }
};

/**
 * Get authentication parameters for client-side uploads (if needed)
 */
const getAuthParams = () => {
  return imagekit.getAuthenticationParameters();
};

module.exports = {
  uploadFile,
  deleteFile,
  getAuthParams
};
