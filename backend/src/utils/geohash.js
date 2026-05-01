/**
 * Geohash utility
 * Implements the standard geohash algorithm for coordinate encoding.
 */

const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';

/**
 * Encode coordinates into a geohash string
 */
const encode = (lat, lng, precision = 6) => {
  let minLat = -90, maxLat = 90;
  let minLng = -180, maxLng = 180;
  let result = '';
  let bit = 0;
  let ch = 0;
  let isEven = true;

  while (result.length < precision) {
    if (isEven) {
      const mid = (minLng + maxLng) / 2;
      if (lng > mid) {
        ch |= (1 << (4 - bit));
        minLng = mid;
      } else {
        maxLng = mid;
      }
    } else {
      const mid = (minLat + maxLat) / 2;
      if (lat > mid) {
        ch |= (1 << (4 - bit));
        minLat = mid;
      } else {
        maxLat = mid;
      }
    }

    isEven = !isEven;
    if (bit < 4) {
      bit++;
    } else {
      result += BASE32[ch];
      bit = 0;
      ch = 0;
    }
  }

  return result;
};

module.exports = { encode };
