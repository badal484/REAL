/**
 * Standard API Response Helper
 */

const apiResponse = {
  /**
   * Success Response
   */
  success: (res, statusCode, message, data = null, pagination = null) => {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      pagination: pagination || null,
      errorCode: null,
      errors: null
    });
  },

  /**
   * Error Response
   */
  error: (res, statusCode, message, errorCode, errors = null, data = null) => {
    return res.status(statusCode).json({
      success: false,
      message,
      data: data || null,
      pagination: null,
      errorCode,
      errors: errors || null
    });
  }
};

module.exports = { apiResponse };
