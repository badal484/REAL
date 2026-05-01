const express = require('express');

/**
 * Middleware to capture raw body for webhook verification
 * Used specifically for Razorpay to ensure signature integrity.
 * This is mounted BEFORE express.json() in app.js.
 */
const rawBodyMiddleware = express.raw({ type: 'application/json' });

module.exports = rawBodyMiddleware;
