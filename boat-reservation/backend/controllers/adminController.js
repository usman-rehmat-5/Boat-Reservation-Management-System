const { execute } = require('../config/db');

// DASHBOARD STATS
exports.getDashboardStats = async (req, res) => {
  try {
    const stats = await execute(`SELECT * FROM V_ADMIN_STATS`);
    const recentBookings = await execute(
      `SELECT * FROM V_RESERVATION_DETAILS ORDER BY created_at DESC FETCH FIRST 10 ROWS ONLY`
    );
    const topBoats = await execute(
      `SELECT b.name, b.boat_type, b.location, COUNT(r.reservation_id) as total_bookings,
              NVL(SUM(p.amount),0) as revenue
       FROM BOATS b
       LEFT JOIN RESERVATIONS r ON b.boat_id = r.boat_id AND r.status != 'cancelled'
       LEFT JOIN PAYMENTS p ON r.reservation_id = p.reservation_id AND p.status = 'paid'
       GROUP BY b.boat_id, b.name, b.boat_type, b.location
       ORDER BY total_bookings DESC FETCH FIRST 5 ROWS ONLY`
    );

    res.json({
      success: true,
      stats: stats.rows[0],
      recentBookings: recentBookings.rows,
      topBoats: topBoats.rows,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET ALL USERS
exports.getAllUsers = async (req, res) => {
  try {
    const result = await execute(
      `SELECT user_id, full_name, email, phone, role, is_verified, is_banned, created_at
       FROM USERS ORDER BY created_at DESC`
    );
    res.json({ success: true, users: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// BAN / UNBAN USER
exports.toggleBan = async (req, res) => {
  try {
    const result = await execute(`SELECT is_banned FROM USERS WHERE user_id = :id`, { id: req.params.id });
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'User not found' });

    const newStatus = result.rows[0].IS_BANNED === 1 ? 0 : 1;
    await execute(`UPDATE USERS SET is_banned = :stat WHERE user_id = :id`, { stat: newStatus, id: req.params.id });

    res.json({ success: true, message: newStatus ? 'User banned' : 'User unbanned' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET CONTACT MESSAGES
exports.getContactMessages = async (req, res) => {
  try {
    const result = await execute(
      `SELECT * FROM CONTACT_MESSAGES ORDER BY created_at DESC`
    );
    res.json({ success: true, messages: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// MARK MESSAGE AS READ
exports.markMessageRead = async (req, res) => {
  try {
    await execute(
      `UPDATE CONTACT_MESSAGES SET is_read = 1 WHERE contact_id = :id`,
      { id: req.params.id }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// REVENUE REPORT
exports.getRevenueReport = async (req, res) => {
  try {
    const monthly = await execute(
      `SELECT TO_CHAR(paid_at,'YYYY-MM') as month, SUM(amount) as revenue, COUNT(*) as transactions
       FROM PAYMENTS WHERE status = 'paid'
       GROUP BY TO_CHAR(paid_at,'YYYY-MM')
       ORDER BY month DESC FETCH FIRST 12 ROWS ONLY`
    );
    res.json({ success: true, monthly: monthly.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET SETTINGS
exports.getSettings = async (req, res) => {
  try {
    const result = await execute(`SELECT * FROM SETTINGS`);
    const settings = {};
    result.rows.forEach(row => { settings[row.KEY] = row.VALUE; });
    res.json({ success: true, settings });
  } catch (err) {
    if (err.message?.includes('ORA-00942')) {
      return res.json({ success: true, settings: {} });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// UPDATE SETTINGS
exports.updateSettings = async (req, res) => {
  try {
    const entries = Object.entries(req.body);
    for (const [key, value] of entries) {
      const exists = await execute(`SELECT COUNT(*) as cnt FROM SETTINGS WHERE key = :k`, { k: key });
      if (exists.rows[0].CNT > 0) {
        await execute(`UPDATE SETTINGS SET value = :v WHERE key = :k`, { v: value, k: key });
      } else {
        await execute(`INSERT INTO SETTINGS (key, value) VALUES (:k, :v)`, { k: key, v: value });
      }
    }
    res.json({ success: true, message: 'Settings updated' });
  } catch (err) {
    if (err.message?.includes('ORA-00942')) {
      return res.status(400).json({ success: false, message: 'SETTINGS table does not exist. Run database migration first.' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};
