const nodemailer = require('nodemailer');

// Primary Transporter: SMTP (e.g., Gmail, Outlook, etc.)
const primaryTransporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_PORT == 465, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Backup Transporter: SendGrid SMTP
// (Note: SendGrid SDK is also installed, but this allows for a consistent Nodemailer interface)
const backupTransporter = nodemailer.createTransport({
  host: 'smtp.sendgrid.net',
  port: 587,
  auth: {
    user: 'apikey', // This is literal 'apikey' for SendGrid
    pass: process.env.SENDGRID_API_KEY,
  },
});

// Verify connection
primaryTransporter.verify((error, success) => {
  if (error) {
    console.warn('[NODEMAILER] Primary SMTP connection failed:', error.message);
  } else {
    console.log('[NODEMAILER] Primary SMTP server is ready');
  }
});

module.exports = {
  primaryTransporter,
  backupTransporter,
};
