import ImageResizer from 'react-native-image-resizer';
import { Platform } from 'react-native';

/**
 * Image Processing Utility
 * Resizes and compresses images for optimized uploads.
 */

export const processImageForUpload = async (imageUri) => {
  try {
    // Clean URI for iOS
    const cleanUri = Platform.OS === 'ios' ? imageUri.replace('file://', '') : imageUri;

    const result = await ImageResizer.createResizedImage(
      cleanUri,
      1200,    // maxWidth
      1200,    // maxHeight
      'JPEG',  // format
      80,      // quality
      0,       // rotation
      null     // outputPath
    );

    return {
      uri: result.uri,
      name: result.name,
      type: 'image/jpeg'
    };
  } catch (error) {
    console.error('[IMAGE_RESIZER] Processing failed:', error);
    // Return original if processing fails
    return {
      uri: imageUri,
      name: 'property_image.jpg',
      type: 'image/jpeg'
    };
  }
};

/**
 * Batch process multiple images
 */
export const processImagesBatch = async (images) => {
  const processed = await Promise.all(
    images.map(img => processImageForUpload(img.uri))
  );
  return processed;
};
