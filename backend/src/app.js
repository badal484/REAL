const express = require('express');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const cors = require('cors');
const morgan = require('morgan');
const { errorHandler } = require('./middleware/errorHandler');
const { apiResponse } = require('./utils/apiResponse');

const app = express();

// 1. Raw body middleware for Razorpay Webhook (STRICT order)
// This must be before express.json()
app.use('/api/payments/webhook', require('./middleware/rawBody'), require('./routes/payment.routes'));

// 2. Standard Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Security Middlewares
app.use(helmet());
app.use(mongoSanitize());
app.use(xss());
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true
}));

// 4. Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// 5. Routes (Mount points)
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/properties', require('./routes/property.routes'));
app.use('/api/agents', require('./routes/agent.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/payments', require('./routes/payment.routes')); // Rest of payment routes
app.use('/api/inquiries', require('./routes/inquiry.routes'));

// 6. Health Check
app.get('/health', (req, res) => {
  return apiResponse.success(res, 200, 'Server is healthy', {
    uptime: process.uptime(),
    timestamp: Date.now()
  });
});

// 7. 404 Handler
app.use('*', (req, res) => {
  return apiResponse.error(res, 404, 'Route not found', 'ROUTE_NOT_FOUND');
});

// 8. Global Error Handler (LAST)
app.use(errorHandler);

module.exports = app;
