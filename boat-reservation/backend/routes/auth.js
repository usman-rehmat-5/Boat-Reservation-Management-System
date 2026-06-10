// routes/auth.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const ctrl = require('../controllers/authController');
const { protect, invalidateToken } = require('../middleware/auth');
const { handleValidation, registerRules, loginRules, forgotPasswordRules, resetPasswordRules, changePasswordRules } = require('../middleware/validate');

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) return cb(null, true);
  cb(new Error('Only image files (jpg, png, gif, webp) are allowed'));
};
const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/register', registerRules, handleValidation, ctrl.register);
router.get('/verify-email/:token', ctrl.verifyEmail);
router.post('/login', loginRules, handleValidation, ctrl.login);
router.post('/forgot-password', forgotPasswordRules, handleValidation, ctrl.forgotPassword);
router.post('/reset-password/:token', resetPasswordRules, handleValidation, ctrl.resetPassword);
router.get('/profile', protect, ctrl.getProfile);
router.put('/profile', protect, upload.single('profile_pic'), ctrl.updateProfile);
router.put('/change-password', protect, changePasswordRules, handleValidation, ctrl.changePassword);
router.post('/logout', protect, invalidateToken, (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;
