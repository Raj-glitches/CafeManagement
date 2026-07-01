const nodemailer = require('nodemailer');

// Debug env vars (remove in production)
console.log('Email config loaded:', {
  host: process.env.EMAIL_HOST ? 'SET' : 'MISSING',
  user: process.env.EMAIL_USER ? 'SET' : 'MISSING',
  pass: process.env.EMAIL_PASS ? 'SET' : 'MISSING'
});

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: Number(process.env.EMAIL_PORT || 587),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  logger: process.env.NODE_ENV === 'development', // Log emails in dev
  debug: process.env.NODE_ENV === 'development'
});

const sendEmail = async (to, subject, html, text = '') => {
  try {
    const result = await transporter.sendMail({
      from: `"${process.env.EMAIL_NAME || 'Rakshi Cafe'}" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text
    });
    console.log('Email sent successfully:', { to, messageId: result.messageId });
    return result;
  } catch (error) {
    console.error('Email send failed:', {
      to,
      error: error.message,
      code: error.code,
      responseCode: error.responseCode
    });
    throw new Error(`Email failed: ${error.response || error.message}`);
  }
};

const sendOtpEmail = async (email, otp) => {
  return sendEmail(
    email,
    'Your OTP Code - Rakshi Cafe',
    `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f4f4f4;">
        <div style="background: white; padding: 40px; border-radius: 10px; box-shadow: 0 0 20px rgba(0,0,0,0.1);">
          <h1 style="color: #27ae60; text-align: center;">☕ Rakshi Cafe</h1>
          <p style="color: #34495e; font-size: 18px;">Your verification code:</p>
          <div style="font-size: 42px; font-weight: bold; color: #e74c3c; letter-spacing: 10px; background: linear-gradient(135deg, #f8f9fa, #e9ecef); padding: 30px; border-radius: 15px; text-align: center; margin: 30px 0; box-shadow: inset 0 2px 4px rgba(0,0,0,0.1);">
            ${otp}
          </div>
          <p style="color: #7f8c8d; font-size: 16px;">Valid for 5 minutes only</p>
          <p style="color: #5a6c7d; font-size: 14px;">Didn't request this? Ignore safely.</p>
          <hr style="margin: 40px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #7f8c8d; font-size: 12px; text-align: center;">
            Rakshi Cafe Team | Cafe Management System
          </p>
        </div>
      </div>
    `,
    `Your Rakshi Cafe OTP: ${otp} (expires in 5 minutes)`
  );
};

// Test transporter
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Email setup failed:', error.message);
  } else {
    console.log('✅ Email transporter ready');
  }
});

module.exports = { sendEmail, sendOtpEmail };

