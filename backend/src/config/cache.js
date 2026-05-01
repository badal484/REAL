const NodeCache = require('node-cache');

/**
 * Cache Strategy:
 * stdTTL: 0 (Key never expires by default, we set custom TTLs per key)
 * checkperiod: 60 (Check for expired keys every 60 seconds)
 * useClones: false (Speed up cache by not cloning objects, but be careful with mutations)
 */
const cache = new NodeCache({
  stdTTL: 0,
  checkperiod: 60,
  useClones: false
});

console.log('[CACHE] NodeCache instance initialized');

module.exports = cache;
