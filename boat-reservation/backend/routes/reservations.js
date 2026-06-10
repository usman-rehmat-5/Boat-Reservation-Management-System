// routes/reservations.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/reservationController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, ctrl.createReservation);
router.get('/my', protect, ctrl.getMyReservations);
router.get('/all', protect, adminOnly, ctrl.getAllReservations);
router.get('/detail/:id', protect, adminOnly, ctrl.adminGetReservationDetail);
router.get('/:id', protect, ctrl.getReservationDetail);
router.put('/:id/cancel', protect, ctrl.cancelReservation);
router.put('/:id/status', protect, adminOnly, ctrl.updateReservationStatus);

module.exports = router;
