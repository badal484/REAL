const axios = require('axios');

/**
 * Geocoding Service (Nominatim)
 * Features: 3-retry logic, India bounds validation, result ranking.
 */

const NOMINATIM_URL = process.env.NOMINATIM_BASE_URL || 'https://nominatim.openstreetmap.org';

const geocodeAddress = async (address) => {
  const retries = 3;
  const delays = [0, 1000, 2000]; // ms
  let lastError = null;

  for (let i = 0; i < retries; i++) {
    try {
      if (delays[i] > 0) await new Promise(res => setTimeout(res, delays[i]));

      const response = await axios.get(`${NOMINATIM_URL}/search`, {
        params: {
          q: address,
          format: 'json',
          limit: 3,
          countrycodes: 'in' // Limit to India
        },
        headers: {
          'User-Agent': 'RealEstateApp/1.0 (contact@yourapp.com)'
        },
        timeout: 5000
      });

      if (!response.data || response.data.length === 0) {
        throw new Error('No coordinates found for this address');
      }

      // Sort by importance descending and take the best result
      const bestMatch = response.data.sort((a, b) => b.importance - a.importance)[0];
      const lat = parseFloat(bestMatch.lat);
      const lng = parseFloat(bestMatch.lon);

      // Validate India Bounds
      if (lat < 8.0 || lat > 37.6 || lng < 68.0 || lng > 97.4) {
        throw new Error('Address is outside India bounds');
      }

      return {
        lat,
        lng,
        displayName: bestMatch.display_name,
        importance: bestMatch.importance
      };

    } catch (error) {
      lastError = error;
      if (error.message === 'Address is outside India bounds') throw error; // Don't retry if out of bounds
      console.warn(`[GEOCODING] Attempt ${i + 1} failed: ${error.message}`);
    }
  }

  throw { errorCode: 'GEOCODING_FAILED', message: lastError.message };
};

module.exports = { geocodeAddress };
