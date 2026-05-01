const { primaryTransporter, backupTransporter } = require('../config/nodemailer');
const EmailLog = require('../models/EmailLog');

/**
 * HTML Templates (Inline)
 */
const templates = {
  verificationOtp: (name, otp) => `
    <h1>Verify Your Account</h1>
    <p>Hi ${name},</p>
    <p>Your verification OTP is: <b>${otp}</b></p>
    <p>This OTP will expire in 10 minutes.</p>
  `,
  agentAccountApproved: (name) => `
    <h1>Congratulations!</h1>
    <p>Hi ${name},</p>
    <p>Your agent account has been verified. You can now list properties and receive inquiries.</p>
  `,
  agentAccountRejected: (name, reason) => `
    <h1>Application Update</h1>
    <p>Hi ${name},</p>
    <p>Your agent application was not approved for the following reason:</p>
    <p style="color: red;">${reason}</p>
    <p>You may reapply after 30 days.</p>
  `,
  inquiryNotification: (agentName, buyerName, phone, message, title) => `
    <h1>New Property Inquiry</h1>
    <p>Hi ${agentName},</p>
    <p>You have a new inquiry for <b>${title}</b> from <b>${buyerName}</b>.</p>
    <p><b>Contact:</b> ${phone}</p>
    <p><b>Message:</b> ${message}</p>
  `,
  otpEmail: (name, otp) => `
    <h1>Reset Your Password</h1>
    <p>Hi ${name},</p>
    <p>Your OTP for password reset is: <b>${otp}</b></p>
    <p>This OTP is valid for 10 minutes.</p>
  `
};

/**
 * Email Service
 */
const sendEmail = async ({ to, subject, html, type }) => {
  let status = 'sent';
  let error = null;

  try {
    // Try primary transporter
    await primaryTransporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html
    });
    console.log(`[EMAIL] Successfully sent ${type} email to ${to}`);
  } catch (err) {
    console.warn(`[EMAIL] Primary failed for ${to}: ${err.message}. Trying backup...`);
    try {
      // Try backup transporter
      await backupTransporter.sendMail({
        from: process.env.EMAIL_FROM,
        to,
        subject,
        html
      });
    } catch (backupErr) {
      console.error(`[EMAIL] All transporters failed for ${to}: ${backupErr.message}`);
      status = 'failed';
      error = backupErr.message;
    }
  }

  // Log the email attempt (fire and forget)
  EmailLog.create({ to, subject, type, status, error }).catch(logErr => {
    console.error('[EMAIL_LOG] Failed to create log:', logErr.message);
  });

  return { success: status === 'sent' };
};

module.exports = {
  sendEmail,
  templates
};
