// routes/reviews.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/reviewController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, ctrl.addReview);
router.get('/boat/:boat_id', ctrl.getBoatReviews);
router.get('/all', protect, adminOnly, ctrl.getAllReviews);
router.delete('/:id', protect, adminOnly, ctrl.deleteReview);

module.exports = router;

// ────────────────────────────────────────
// routes/admin.js
const adminRouter = express.Router();
const adminCtrl = require('../controllers/adminController');

adminRouter.get('/dashboard', protect, adminOnly, adminCtrl.getDashboardStats);
adminRouter.get('/users', protect, adminOnly, adminCtrl.getAllUsers);
adminRouter.put('/users/:id/ban', protect, adminOnly, adminCtrl.toggleBan);
adminRouter.get('/revenue', protect, adminOnly, adminCtrl.getRevenueReport);
adminRouter.get('/messages', protect, adminOnly, adminCtrl.getContactMessages);
adminRouter.put('/messages/:id/read', protect, adminOnly, adminCtrl.markMessageRead);
adminRouter.get('/settings', protect, adminOnly, adminCtrl.getSettings);
adminRouter.put('/settings', protect, adminOnly, adminCtrl.updateSettings);

module.exports = { reviewsRouter: router, adminRouter };
