const express = require('express');
const router = express.Router();
const { execute } = require('../config/db');
const { protect } = require('../middleware/auth');

// Helper: get set of read notification IDs for a user
async function getReadIds(uid) {
  try {
    const result = await execute(
      `SELECT notification_id FROM NOTIFICATION_READS WHERE user_id = :p_uid`,
      { p_uid: uid }
    );
    return new Set(result.rows.map(r => r.NOTIFICATION_ID));
  } catch {
    return new Set();
  }
}

router.get('/', protect, async (req, res) => {
  try {
    const uid = req.user.id;
    const role = req.user.role;
    const readIds = await getReadIds(uid);
    const notifications = [];

    // Recent reservations
    const resResult = await execute(
      `SELECT r.reservation_id, r.boat_id, r.status, r.start_datetime, r.created_at,
              'reservation' as type, b.name as boat_name
       FROM RESERVATIONS r JOIN BOATS b ON r.boat_id = b.boat_id
       WHERE r.user_id = :p_uid ORDER BY r.created_at DESC FETCH FIRST 20 ROWS ONLY`,
       { p_uid: uid }
    );
    for (const r of resResult.rows) {
      let msg, icon;
      switch (r.STATUS) {
        case 'pending': msg = `Booking #${r.RESERVATION_ID} for ${r.BOAT_NAME} is pending payment`; icon = '📅'; break;
        case 'confirmed': msg = `Booking #${r.RESERVATION_ID} for ${r.BOAT_NAME} is confirmed!`; icon = '✅'; break;
        case 'completed': msg = `Your trip on ${r.BOAT_NAME} has ended. Leave a review!`; icon = '⭐'; break;
        case 'cancelled': msg = `Booking #${r.RESERVATION_ID} for ${r.BOAT_NAME} was cancelled`; icon = '❌'; break;
        default: msg = `Booking #${r.RESERVATION_ID} status: ${r.STATUS}`; icon = 'ℹ️';
      }
      const nid = `res-${r.RESERVATION_ID}`;
      notifications.push({
        id: nid,
        type: r.TYPE,
        icon,
        message: msg,
        link: role === 'admin' ? `/admin/bookings/${r.RESERVATION_ID}` : `/my-reservations/${r.RESERVATION_ID}`,
        created_at: r.CREATED_AT,
        is_read: readIds.has(nid),
      });
    }

    // Recent payments
    const payResult = await execute(
      `SELECT p.payment_id, p.amount, p.method, p.status, p.paid_at, p.created_at,
              r.reservation_id, b.name as boat_name
       FROM PAYMENTS p
       JOIN RESERVATIONS r ON p.reservation_id = r.reservation_id
       JOIN BOATS b ON r.boat_id = b.boat_id
       WHERE p.user_id = :p_uid ORDER BY p.created_at DESC FETCH FIRST 20 ROWS ONLY`,
       { p_uid: uid }
    );
    for (const p of payResult.rows) {
      const nid = `pay-${p.PAYMENT_ID}`;
      notifications.push({
        id: nid,
        type: 'payment',
        icon: '💳',
        message: `Payment of PKR ${Number(p.AMOUNT).toLocaleString()} via ${p.METHOD} — ${p.STATUS}`,
        link: role === 'admin' ? `/admin/payments` : `/my-reservations/${p.RESERVATION_ID}`,
        created_at: p.PAID_AT || p.CREATED_AT,
        is_read: readIds.has(nid),
      });
    }

    // Recent reviews
    const revResult = await execute(
      `SELECT rv.review_id, rv.rating, rv.created_at, b.name as boat_name, b.boat_id
       FROM REVIEWS rv
       JOIN BOATS b ON rv.boat_id = b.boat_id
       WHERE rv.user_id = :p_uid ORDER BY rv.created_at DESC FETCH FIRST 20 ROWS ONLY`,
       { p_uid: uid }
    );
    for (const rv of revResult.rows) {
      const nid = `rev-${rv.REVIEW_ID}`;
      notifications.push({
        id: nid,
        type: 'review',
        icon: '⭐',
        message: `You reviewed ${rv.BOAT_NAME} — ${rv.RATING}/5 stars`,
        link: `/boats/${rv.BOAT_ID}`,
        created_at: rv.CREATED_AT,
        is_read: readIds.has(nid),
      });
    }

    // Admin-only: pending payments needing review
    if (role === 'admin') {
      const pendingResult = await execute(
        `SELECT p.payment_id, p.amount, p.method, p.created_at,
                u.full_name, b.name as boat_name
         FROM PAYMENTS p
         JOIN USERS u ON p.user_id = u.user_id
         JOIN RESERVATIONS r ON p.reservation_id = r.reservation_id
         JOIN BOATS b ON r.boat_id = b.boat_id
         WHERE p.status = 'pending'
         ORDER BY p.created_at DESC`
      );
      for (const p of pendingResult.rows) {
        const nid = `admin-pay-${p.PAYMENT_ID}`;
        notifications.push({
          id: nid,
          type: 'admin',
          icon: '🔔',
          message: `New payment of PKR ${Number(p.AMOUNT).toLocaleString()} via ${p.METHOD} from ${p.FULL_NAME} for ${p.BOAT_NAME}`,
          link: `/admin/payments`,
          created_at: p.CREATED_AT,
          is_read: readIds.has(nid),
        });
      }
    }

    // Sort by date desc
    notifications.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json({ success: true, notifications });
  } catch (err) {
    if (err.message?.includes('ORA-00942')) {
      return res.json({ success: true, notifications: [] });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

// Mark notifications as read
router.post('/read', protect, async (req, res) => {
  try {
    const uid = req.user.id;
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'No notification IDs provided' });
    }

    for (const nid of ids) {
      try {
        await execute(
          `INSERT INTO NOTIFICATION_READS (user_id, notification_id) VALUES (:uid, :nid)`,
          { uid, nid }
        );
      } catch (insertErr) {
        // Ignore duplicate key errors (already read)
        if (!insertErr.message?.includes('ORA-00001')) {
          console.error('Failed to mark notification as read:', nid, insertErr);
        }
      }
    }

    res.json({ success: true, message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
