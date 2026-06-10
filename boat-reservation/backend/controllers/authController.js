const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { execute } = require('../config/db');
const { sendEmail, emailTemplates } = require('../utils/email');

const generateToken = (user) =>
  jwt.sign({ id: user.USER_ID, email: user.EMAIL, role: user.ROLE }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// REGISTER
exports.register = async (req, res) => {
  try {
    const { full_name, email, password, phone } = req.body;
    if (!full_name || !email || !password)
      return res.status(400).json({ success: false, message: 'All fields required' });

    if (!emailRegex.test(email))
      return res.status(400).json({ success: false, message: 'Invalid email format' });

    if (password.length < 8)
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });

    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password))
      return res.status(400).json({ success: false, message: 'Password must include uppercase, lowercase, and a number' });

    const existing = await execute(`SELECT user_id FROM USERS WHERE email = :email`, { email });
    if (existing.rows.length > 0)
      return res.status(400).json({ success: false, message: 'Email already registered' });

    const hash = await bcrypt.hash(password, 10);
    const verifyToken = crypto.randomBytes(32).toString('hex');

    await execute(
      `INSERT INTO USERS (full_name, email, password_hash, phone, verify_token)
       VALUES (:p_full_name, :p_email, :p_hash, :p_phone, :p_token)`,
      { p_full_name: full_name, p_email: email, p_hash: hash, p_phone: phone || null, p_token: verifyToken }
    );

    const verifyLink = `${process.env.CLIENT_URL}/verify-email/${verifyToken}`;
    try {
      await sendEmail({
        to: email,
        subject: 'Verify your email - Boat Reserve',
        html: emailTemplates.verifyEmail(full_name, verifyLink),
      });
    } catch (emailErr) {
      console.error('Email send failed:', emailErr);
    }

    res.status(201).json({ success: true, message: 'Registered! Check your email to verify.' });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// VERIFY EMAIL
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    const result = await execute(
      `SELECT user_id, full_name, email FROM USERS WHERE verify_token = :token AND is_verified = 0`,
      { token }
    );
    if (result.rows.length === 0)
      return res.status(400).json({ success: false, message: 'Invalid or expired token' });

    const user = result.rows[0];
    await execute(
      `UPDATE USERS SET is_verified = 1, verify_token = NULL WHERE user_id = :id`,
      { id: user.USER_ID }
    );

    await sendEmail({
      to: user.EMAIL,
      subject: 'Welcome to Boat Reserve! 🚢',
      html: emailTemplates.welcomeEmail(user.FULL_NAME),
    });

    res.json({ success: true, message: 'Email verified! You can now login.' });
  } catch (err) {
    console.error('Verify email error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await execute(
      `SELECT user_id, full_name, email, role, password_hash, is_verified, is_banned, profile_pic FROM USERS WHERE email = :email`,
      { email }
    );
    if (result.rows.length === 0)
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const user = result.rows[0];

    if (!user.IS_VERIFIED)
      return res.status(401).json({ success: false, message: 'Please verify your email first' });

    if (user.IS_BANNED)
      return res.status(403).json({ success: false, message: 'Account banned. Contact support.' });

    const match = await bcrypt.compare(password, user.PASSWORD_HASH);
    if (!match)
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = generateToken(user);
    res.json({
      success: true,
      token,
      user: {
        id: user.USER_ID,
        name: user.FULL_NAME,
        email: user.EMAIL,
        role: user.ROLE,
        profile_pic: user.PROFILE_PIC,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// FORGOT PASSWORD
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const result = await execute(`SELECT * FROM USERS WHERE email = :email`, { email });
    if (result.rows.length === 0)
      return res.json({ success: true, message: 'If this email exists, a reset link has been sent.' });

    const user = result.rows[0];
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 3600000); // 1 hour

    await execute(
      `UPDATE USERS SET reset_token = :token, reset_expires = :expires WHERE user_id = :id`,
      { token: resetToken, expires, id: user.USER_ID }
    );

    const resetLink = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    try {
      await sendEmail({
        to: email,
        subject: 'Password Reset - Boat Reserve',
        html: emailTemplates.resetPassword(user.FULL_NAME, resetLink),
      });
    } catch (emailErr) {
      console.error('Email send failed:', emailErr);
    }

    res.json({ success: true, message: 'Password reset email sent.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// RESET PASSWORD
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const result = await execute(
      `SELECT * FROM USERS WHERE reset_token = :token AND reset_expires > SYSDATE`,
      { token }
    );
    if (result.rows.length === 0)
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });

    const hash = await bcrypt.hash(password, 10);
    await execute(
      `UPDATE USERS SET password_hash = :hash, reset_token = NULL, reset_expires = NULL WHERE reset_token = :token`,
      { hash, token }
    );

    res.json({ success: true, message: 'Password reset successful. You can now login.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET PROFILE
exports.getProfile = async (req, res) => {
  try {
    const result = await execute(
      `SELECT user_id, full_name, email, phone, role, profile_pic, created_at FROM USERS WHERE user_id = :id`,
      { id: req.user.id }
    );
    res.json({ success: true, user: result.rows[0] });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// CHANGE PASSWORD
exports.changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password)
      return res.status(400).json({ success: false, message: 'Both passwords are required' });
    if (new_password.length < 8)
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters' });
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(new_password))
      return res.status(400).json({ success: false, message: 'Password must include uppercase, lowercase, and a number' });

    const result = await execute(`SELECT password_hash FROM USERS WHERE user_id = :id`, { id: req.user.id });
    const user = result.rows[0];

    const match = await bcrypt.compare(current_password, user.PASSWORD_HASH);
    if (!match)
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });

    if (current_password === new_password)
      return res.status(400).json({ success: false, message: 'New password must be different from current password' });

    const hash = await bcrypt.hash(new_password, 10);
    await execute(`UPDATE USERS SET password_hash = :hash WHERE user_id = :id`, { hash, id: req.user.id });

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// UPDATE PROFILE
exports.updateProfile = async (req, res) => {
  try {
    const { full_name, phone } = req.body;
    const profile_pic = req.file ? `/uploads/${req.file.filename}` : undefined;

    if (!full_name || !full_name.trim()) {
      return res.status(400).json({ success: false, message: 'Full name is required' });
    }

    let sql = `UPDATE USERS SET full_name = :p_name, phone = :p_phone`;
    let binds = { p_name: full_name, p_phone: phone || null, p_id: req.user.id };

    if (profile_pic) {
      sql += `, profile_pic = :p_pic`;
      binds.p_pic = profile_pic;
    }
    sql += ` WHERE user_id = :p_id`;

    await execute(sql, binds);
    res.json({ success: true, message: 'Profile updated' });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};
