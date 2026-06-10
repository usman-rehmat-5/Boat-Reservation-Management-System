const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  requireTLS: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    console.log(`✅ Email sent to ${to}: ${info.messageId}`);
  } catch (err) {
    console.error(`❌ Email send failed to ${to}:`, err.message);
    if (err.code === 'EAUTH') {
      console.error('   → Gmail authentication failed! App Password may be incorrect.');
      console.error('   → Generate a new one at: https://myaccount.google.com/apppasswords');
    }
    throw err;
  }
};

// Email Templates
const emailTemplates = {
  verifyEmail: (name, link) => `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;">
      <h2 style="color:#1a73e8;">🚢 Boat Reserve</h2>
      <h3>Hello ${name}, verify your email!</h3>
      <p>Click the button below to verify your email address:</p>
      <a href="${link}" style="background:#1a73e8;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;margin:16px 0;">Verify Email</a>
      <p style="color:#666;font-size:13px;">This link expires in 24 hours.</p>
    </div>`,

  welcomeEmail: (name) => `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;">
      <h2 style="color:#1a73e8;">🚢 Welcome to Boat Reserve!</h2>
      <h3>Hi ${name}!</h3>
      <p>Your account has been verified. You can now book amazing boat experiences!</p>
      <a href="${process.env.CLIENT_URL}" style="background:#1a73e8;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;">Browse Boats</a>
    </div>`,

  bookingConfirmation: (name, boat, start, end, amount, reservationId) => `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;">
      <h2 style="color:#1a73e8;">🚢 Booking Confirmed!</h2>
      <p>Hi <strong>${name}</strong>, your reservation is confirmed.</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        <tr><td style="padding:8px;background:#f5f5f5;"><strong>Booking ID</strong></td><td style="padding:8px;">#${reservationId}</td></tr>
        <tr><td style="padding:8px;background:#f5f5f5;"><strong>Boat</strong></td><td style="padding:8px;">${boat}</td></tr>
        <tr><td style="padding:8px;background:#f5f5f5;"><strong>From</strong></td><td style="padding:8px;">${start}</td></tr>
        <tr><td style="padding:8px;background:#f5f5f5;"><strong>To</strong></td><td style="padding:8px;">${end}</td></tr>
        <tr><td style="padding:8px;background:#f5f5f5;"><strong>Total</strong></td><td style="padding:8px;">PKR ${amount}</td></tr>
      </table>
      <p style="color:#666;">Please arrive 15 minutes early. Enjoy your trip! 🌊</p>
    </div>`,

  cancellationEmail: (name, boat, reservationId, refundAmount) => {
    const refundSection = refundAmount > 0
      ? `<div style="background:#fef3c7;border:1px solid #f59e0b;border-radius:8px;padding:12px;margin:12px 0;">
           <p style="margin:0;font-weight:bold;color:#92400e;">💰 Refund Initiated</p>
           <p style="margin:4px 0 0;color:#92400e;">Amount: <strong>PKR ${Number(refundAmount).toLocaleString()}</strong> will be refunded to your account within 5-7 business days.</p>
         </div>`
      : '';
    return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;">
      <h2 style="color:#e53935;">Booking Cancelled</h2>
      <p>Hi <strong>${name}</strong>, your reservation <strong>#${reservationId}</strong> for <strong>${boat}</strong> has been cancelled.</p>
      ${refundSection}
      <p>If you have any questions, contact our support team.</p>
    </div>`;
  },

  paymentRejectedEmail: (name, boat, reservationId, amount) => `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;">
      <h2 style="color:#e53935;">Payment Rejected ❌</h2>
      <p>Hi <strong>${name}</strong>, your payment of <strong>PKR ${Number(amount).toLocaleString()}</strong> for <strong>${boat}</strong> (Booking #${reservationId}) has been rejected by the admin.</p>
      <p>Your reservation has been cancelled. No amount has been charged.</p>
      <p>If you believe this is a mistake, please contact support or make a new booking.</p>
    </div>`,

  paymentRefundEmail: (name, boat, reservationId, amount) => `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;">
      <h2 style="color:#1a73e8;">Refund Processed 💰</h2>
      <p>Hi <strong>${name}</strong>, your payment for <strong>${boat}</strong> (Booking #${reservationId}) has been refunded.</p>
      <div style="background:#f0fdf4;border:1px solid #22c55e;border-radius:8px;padding:12px;margin:12px 0;">
        <p style="margin:0;font-weight:bold;color:#166534;">Refund Amount: PKR ${Number(amount).toLocaleString()}</p>
        <p style="margin:4px 0 0;color:#166534;">The amount will be credited back to your account within 5-7 business days.</p>
      </div>
      <p>If you have any questions, contact our support team.</p>
    </div>`,

  bookingReminder: (name, boat, start, reservationId) => `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;">
      <h2 style="color:#1a73e8;">🚢 Reminder: Your Boat Trip is Tomorrow!</h2>
      <p>Hi <strong>${name}</strong>, this is a friendly reminder about your upcoming trip.</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        <tr><td style="padding:8px;background:#f5f5f5;"><strong>Booking ID</strong></td><td style="padding:8px;">#${reservationId}</td></tr>
        <tr><td style="padding:8px;background:#f5f5f5;"><strong>Boat</strong></td><td style="padding:8px;">${boat}</td></tr>
        <tr><td style="padding:8px;background:#f5f5f5;"><strong>Start Time</strong></td><td style="padding:8px;">${start}</td></tr>
      </table>
      <p style="color:#666;">Please arrive 15 minutes early at the departure point. Bring sunscreen, water, and your booking reference.</p>
      <p style="color:#666;">Enjoy your trip! 🌊</p>
    </div>`,

  resetPassword: (name, link) => `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;">
      <h2 style="color:#1a73e8;">🚢 Boat Reserve</h2>
      <h3>Password Reset Request</h3>
      <p>Hi ${name}, click below to reset your password:</p>
      <a href="${link}" style="background:#e53935;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;margin:16px 0;">Reset Password</a>
      <p style="color:#666;font-size:13px;">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
    </div>`,
};

module.exports = { sendEmail, emailTemplates };
