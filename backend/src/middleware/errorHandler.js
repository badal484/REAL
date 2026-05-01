const { apiResponse } = require('../utils/apiResponse');

/**
 * Global Error Handler Middleware
 * Handles Zod, Mongoose, JWT, and generic errors.
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errorCode = err.errorCode || 'INTERNAL_ERROR';
  let errors = null;

  // Log error for debugging (except in production for generic errors)
  if (process.env.NODE_ENV === 'development') {
    console.error(`[ERROR] ${err.name}: ${err.message}`);
    console.error(err.stack);
  }

  // 1. Zod Validation Error
  if (err.name === 'ZodError') {
    statusCode = 400;
    message = 'Validation failed';
    errorCode = 'VALIDATION_ERROR';
    errors = err.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message
    }));
  }

  // 2. Mongoose Validation Error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Data validation failed';
    errorCode = 'MONGOOSE_VALIDATION_ERROR';
    errors = Object.values(err.errors).map(val => ({
      field: val.path,
      message: val.message
    }));
  }

  // 3. Mongoose Cast Error (Invalid ID)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for ${err.path}: ${err.value}`;
    errorCode = 'INVALID_ID_FORMAT';
  }

  // 4. Mongoose Duplicate Key Error (MongoDB Code 11000)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate field value entered: ${field}`;
    errorCode = 'DUPLICATE_ENTRY';
  }

  // 5. JWT Errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
    errorCode = 'INVALID_TOKEN';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
    errorCode = 'TOKEN_EXPIRED';
  }

  // 6. Multer Errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'File size is too large';
    errorCode = 'FILE_TOO_LARGE';
  }

  return apiResponse.error(res, statusCode, message, errorCode, errors);
};

module.exports = { errorHandler };
