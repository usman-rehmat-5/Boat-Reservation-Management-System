// routes/boats.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const ctrl = require('../controllers/boatController');
const { protect, adminOnly } = require('../middleware/auth');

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

router.get('/', ctrl.getBoats);
router.get('/suggestions', ctrl.getSuggestions);
router.get('/stats/public', ctrl.getPublicStats);
router.get('/availability', ctrl.checkAvailability);
router.get('/:id', ctrl.getBoatById);
router.post('/', protect, adminOnly, upload.single('image'), ctrl.addBoat);
router.put('/:id', protect, adminOnly, upload.single('image'), ctrl.updateBoat);
router.delete('/:id', protect, adminOnly, ctrl.deleteBoat);

module.exports = router;
