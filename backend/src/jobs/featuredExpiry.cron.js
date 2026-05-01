const cron = require('node-cron');
const Property = require('../models/Property');
const cache = require('../config/cache');

/**
 * Featured Listing Expiry Job
 * Runs daily at midnight (00:00) to deactivate expired featured status.
 */
const startFeaturedExpiryJob = () => {
  // schedule: '0 0 * * *' (Midnight every day)
  cron.schedule('0 0 * * *', async () => {
    console.log('[CRON] Starting featured listing expiry check...');
    
    try {
      const now = new Date();
      
      // Find properties where isFeatured is true and expiry date has passed
      const expiredProperties = await Property.find({
        isFeatured: true,
        featuredExpiresAt: { $lt: now },
        isDeleted: false
      });

      if (expiredProperties.length === 0) {
        console.log('[CRON] No expired featured listings found today.');
        return;
      }

      const expiredIds = expiredProperties.map(p => p._id);

      // Update in bulk
      const result = await Property.updateMany(
        { _id: { $in: expiredIds } },
        { 
          $set: { 
            isFeatured: false,
            featuredExpiresAt: null // Optional: clear the date
          } 
        }
      );

      // Invalidate cache for each expired property
      expiredIds.forEach(id => {
        cache.del(`property:${id}`);
      });

      // Clear all nearby caches as featured status affects sorting
      const keys = cache.keys();
      keys.forEach(key => {
        if (key.startsWith('nearby:')) {
          cache.del(key);
        }
      });

      console.log(`[CRON] Success: Expired ${result.modifiedCount} featured listings.`);
    } catch (error) {
      console.error('[CRON] Error during featured expiry job:', error.message);
    }
  });

  console.log('[CRON] Featured expiry job scheduled: 0 0 * * *');
};

module.exports = startFeaturedExpiryJob;
