const oracledb = require('oracledb');
const { execute, getConnection } = require('../config/db');
const { sendEmail, emailTemplates } = require('../utils/email');

// CREATE RESERVATION
exports.createReservation = async (req, res) => {
  let conn;
  try {
    const { boat_id, start_datetime, end_datetime, passengers } = req.body;
    const user_id = req.user.id;

    if (new Date(end_datetime) <= new Date(start_datetime)) {
      return res.status(400).json({ success: false, message: 'End time must be after start time' });
    }

    if (!passengers || passengers < 1) {
      return res.status(400).json({ success: false, message: 'At least 1 passenger required' });
    }

    const boatCheck = await execute(`SELECT capacity FROM BOATS WHERE boat_id = :id`, { id: boat_id });
    if (boatCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Boat not found' });
    }
    if (passengers > boatCheck.rows[0].CAPACITY) {
      return res.status(400).json({ success: false, message: `Passengers cannot exceed ${boatCheck.rows[0].CAPACITY}` });
    }

    conn = await getConnection();

    const result = await conn.execute(
      `BEGIN SP_CREATE_RESERVATION(:p_uid, :bid, TO_DATE(:p_start,'YYYY-MM-DD HH24:MI:SS'),
       TO_DATE(:p_end,'YYYY-MM-DD HH24:MI:SS'), :pass, :rid, :msg); END;`,
      {
        p_uid: user_id,
        bid: boat_id,
        p_start: start_datetime,
        p_end: end_datetime,
        pass: passengers,
        rid: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
        msg: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 500 },
      },
      { autoCommit: true }
    );

    const message = result.outBinds.msg;
    const reservationId = result.outBinds.rid;

    if (message !== 'Reservation created successfully') {
      return res.status(400).json({ success: false, message });
    }

    // Send confirmation email
    const userResult = await execute(`SELECT full_name, email FROM USERS WHERE user_id = :id`, { id: user_id });
    const boatResult = await execute(`SELECT name FROM BOATS WHERE boat_id = :id`, { id: boat_id });

    if (userResult.rows.length > 0 && boatResult.rows.length > 0) {
      const user = userResult.rows[0];
      const boat = boatResult.rows[0];
      const hours = ((new Date(end_datetime) - new Date(start_datetime)) / 3600000);
      const priceResult = await execute(`SELECT price_per_hour FROM BOATS WHERE boat_id = :id`, { id: boat_id });
      const total = hours * priceResult.rows[0].PRICE_PER_HOUR;

      await sendEmail({
        to: user.EMAIL,
        subject: 'Booking Confirmed - Boat Reserve 🚢',
        html: emailTemplates.bookingConfirmation(
          user.FULL_NAME, boat.NAME, start_datetime, end_datetime, total, reservationId
        ),
      });
    }

    res.status(201).json({ success: true, message, reservation_id: reservationId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (conn) await conn.close();
  }
};

// GET MY RESERVATIONS
exports.getMyReservations = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const countResult = await execute(
      `SELECT COUNT(*) AS total FROM RESERVATIONS WHERE user_id = :id`,
      { id: req.user.id }
    );
    const total = countResult.rows[0].TOTAL;

    const result = await execute(
      `SELECT r.*, b.name as boat_name, b.image_url, b.location, b.boat_type,
              p.status as payment_status, p.method as payment_method,
              rv.review_id
       FROM RESERVATIONS r
       JOIN BOATS b ON r.boat_id = b.boat_id
       LEFT JOIN PAYMENTS p ON r.reservation_id = p.reservation_id
       LEFT JOIN REVIEWS rv ON r.reservation_id = rv.reservation_id AND rv.user_id = r.user_id
       WHERE r.user_id = :id ORDER BY r.created_at DESC
       OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY`,
      { id: req.user.id, offset: Number(offset), limit: Number(limit) }
    );
    res.json({ success: true, reservations: result.rows, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// CANCEL RESERVATION
exports.cancelReservation = async (req, res) => {
  let conn;
  try {
    const { reason } = req.body;
    conn = await getConnection();

    const result = await conn.execute(
      `BEGIN SP_CANCEL_RESERVATION(:rid, :p_uid, :reason, :msg); END;`,
      {
        rid: parseInt(req.params.id),
        p_uid: req.user.id,
        reason: reason || 'Cancelled by user',
        msg: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 500 },
      },
      { autoCommit: true }
    );

    const message = result.outBinds.msg;
    if (message !== 'Reservation cancelled successfully') {
      return res.status(400).json({ success: false, message });
    }

    // Send cancellation email with refund info
    const details = await execute(
      `SELECT u.full_name, u.email, b.name as boat_name, p.amount as paid_amount
       FROM RESERVATIONS r JOIN USERS u ON r.user_id=u.user_id JOIN BOATS b ON r.boat_id=b.boat_id
       LEFT JOIN PAYMENTS p ON r.reservation_id = p.reservation_id AND p.status = 'paid'
       WHERE r.reservation_id = :id`,
      { id: req.params.id }
    );
    if (details.rows.length > 0) {
      const d = details.rows[0];
      await sendEmail({
        to: d.EMAIL,
        subject: 'Booking Cancelled - Boat Reserve',
        html: emailTemplates.cancellationEmail(d.FULL_NAME, d.BOAT_NAME, req.params.id, d.PAID_AMOUNT || 0),
      });
    }

    res.json({ success: true, message });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (conn) await conn.close();
  }
};

// GET SINGLE RESERVATION DETAIL
exports.getReservationDetail = async (req, res) => {
  try {
    const result = await execute(
      `SELECT r.*, b.name as boat_name, b.image_url, b.location, b.boat_type, b.description,
              b.price_per_hour, b.capacity,
              u.full_name, u.email, u.phone,
              p.status as payment_status, p.method as payment_method, p.amount as paid_amount, p.paid_at,
               rv.review_id
       FROM RESERVATIONS r
       JOIN BOATS b ON r.boat_id = b.boat_id
       JOIN USERS u ON r.user_id = u.user_id
       LEFT JOIN PAYMENTS p ON r.reservation_id = p.reservation_id
       LEFT JOIN REVIEWS rv ON r.reservation_id = rv.reservation_id AND rv.user_id = r.user_id
        WHERE r.reservation_id = :rid AND r.user_id = :p_uid`,
      { rid: req.params.id, p_uid: req.user.id }
    );
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    res.json({ success: true, reservation: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ADMIN - GET ALL RESERVATIONS
exports.getAllReservations = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    let where = status ? `WHERE reservation_status = :stat` : '';
    let binds = status ? { stat: status } : {};

    const offset = (page - 1) * limit;

    const countResult = await execute(
      `SELECT COUNT(*) AS total FROM V_RESERVATION_DETAILS ${where}`,
      binds
    );
    const total = countResult.rows[0].TOTAL;

    const result = await execute(
      `SELECT * FROM V_RESERVATION_DETAILS ${where} ORDER BY created_at DESC
       OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY`,
      { ...binds, offset: Number(offset), limit: Number(limit) }
    );
    res.json({ success: true, reservations: result.rows, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ADMIN - GET RESERVATION DETAIL
exports.adminGetReservationDetail = async (req, res) => {
  try {
    const result = await execute(
      `SELECT r.*, b.name as boat_name, b.image_url, b.location, b.boat_type, b.description,
              b.price_per_hour, b.capacity,
              u.full_name, u.email, u.phone,
              p.status as payment_status, p.method as payment_method, p.amount as paid_amount, p.paid_at
       FROM RESERVATIONS r
       JOIN BOATS b ON r.boat_id = b.boat_id
       JOIN USERS u ON r.user_id = u.user_id
       LEFT JOIN PAYMENTS p ON r.reservation_id = p.reservation_id
       WHERE r.reservation_id = :rid`,
      { rid: req.params.id }
    );
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    res.json({ success: true, reservation: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ADMIN - UPDATE STATUS
const validTransitions = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['in_progress', 'cancelled', 'completed'],
  in_progress: ['completed'],
  cancelled: [],
  completed: [],
};

exports.updateReservationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const result = await execute(
      `SELECT status FROM RESERVATIONS WHERE reservation_id = :id`,
      { id: req.params.id }
    );
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Reservation not found' });

    const current = result.rows[0].STATUS;
    const allowed = validTransitions[current] || [];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change status from '${current}' to '${status}'. Allowed: ${allowed.join(', ') || 'none'}`,
      });
    }

    await execute(
      `UPDATE RESERVATIONS SET status = :stat WHERE reservation_id = :id`,
      { stat: status, id: req.params.id }
    );
    res.json({ success: true, message: 'Status updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
