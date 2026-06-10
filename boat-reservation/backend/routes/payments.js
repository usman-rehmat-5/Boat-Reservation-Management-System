// routes/payments.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/paymentController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/fields', protect, ctrl.getMethodFields);
router.get('/account/:method', protect, ctrl.getAccountDetails);
router.post('/', protect, ctrl.createPayment);
router.get('/my', protect, ctrl.getMyPayments);
router.get('/invoice/:id', protect, ctrl.generateInvoice);
router.get('/all', protect, adminOnly, ctrl.getAllPayments);
router.post('/:id/approve', protect, adminOnly, ctrl.approvePayment);
router.post('/:id/reject', protect, adminOnly, ctrl.rejectPayment);
router.post('/:id/refund', protect, adminOnly, ctrl.refundPayment);

module.exports = router;
