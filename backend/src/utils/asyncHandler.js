/**
 * Wrapper for async routes to catch errors and forward them to the global error handler.
 * This eliminates the need for try/catch blocks in controllers.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
