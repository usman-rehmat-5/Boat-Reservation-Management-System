const { execute, getConnection } = require('../config/db');
const PDFDocument = require('pdfkit');
const { sendEmail, emailTemplates } = require('../utils/email');

const validMethods = ['cash', 'jazzcash', 'easypaisa', 'card', 'sadapay', 'nayapay', 'bank_account'];

const methodFields = {
  easypaisa:   { mobile_number: 'Your Easypaisa Number', transaction_id: 'Transaction ID' },
  jazzcash:    { mobile_number: 'Your JazzCash Number', transaction_id: 'Transaction ID' },
  sadapay:     { account_number: 'Your SadaPay Number', transaction_id: 'Transaction ID' },
  nayapay:     { account_number: 'Your NayaPay Number', transaction_id: 'Transaction ID' },
  bank_account: { account_number: 'Your Bank Account Number', transaction_id: 'Transaction ID' },
  cash:        {},
};

const methodRequired = {
  easypaisa:   ['mobile_number', 'transaction_id'],
  jazzcash:    ['mobile_number', 'transaction_id'],
  sadapay:     ['account_number', 'transaction_id'],
  nayapay:     ['account_number', 'transaction_id'],
  bank_account: ['account_number', 'transaction_id'],
  cash:        [],
};

exports.getMethodFields = (req, res) => {
  const { method } = req.query;
  if (!method || !validMethods.includes(method)) {
    return res.status(400).json({ success: false, message: 'Invalid payment method' });
  }
  res.json({
    success: true,
    fields: methodFields[method] || {},
    required: methodRequired[method] || [],
  });
};

exports.getAccountDetails = async (req, res) => {
  try {
    const { method } = req.params;
    if (!validMethods.includes(method)) {
      return res.status(400).json({ success: false, message: 'Invalid payment method' });
    }

    const result = await execute(`SELECT * FROM SETTINGS`);
    const settings = {};
    result.rows.forEach(row => { settings[row.KEY] = row.VALUE; });

    const accountMap = {
      easypaisa: {
        account: settings.easypaisa_account || '',
        account_name: settings.easypaisa_account_name || '',
      },
      jazzcash: {
        account: settings.jazzcash_account || '',
        account_name: settings.jazzcash_account_name || '',
      },
      sadapay: {
        account: settings.sadapay_account || '',
        account_name: settings.sadapay_account_name || '',
      },
      nayapay: {
        account: settings.nayapay_account || '',
        account_name: settings.nayapay_account_name || '',
      },
      bank_account: {
        bank_name: settings.bank_name || '',
        account_title: settings.bank_account_title || '',
        account_number: settings.bank_account_number || '',
        iban: settings.bank_iban || '',
      },
      cash: {
        instructions: 'Pay the full amount in cash at the boat location before departure.',
      },
    };

    const data = accountMap[method] || {};
    if (Object.keys(data).length === 0) {
      return res.status(404).json({ success: false, message: 'No account details found' });
    }

    res.json({ success: true, method, details: data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createPayment = async (req, res) => {
  try {
    const { reservation_id, method, payment_details, amount_confirmed } = req.body;
    const user_id = req.user.id;

    if (method && !validMethods.includes(method)) {
      return res.status(400).json({ success: false, message: `Invalid payment method. Valid: ${validMethods.join(', ')}` });
    }

    const r = await execute(
      `SELECT * FROM RESERVATIONS WHERE reservation_id = :rid AND user_id = :p_uid`,
      { rid: reservation_id, p_uid: user_id }
    );
    if (r.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Reservation not found' });

    const reservation = r.rows[0];

    const existing = await execute(
      `SELECT * FROM PAYMENTS WHERE reservation_id = :rid AND status IN ('paid', 'pending')`,
      { rid: reservation_id }
    );
    if (existing.rows.length > 0) {
      const status = existing.rows[0].STATUS;
      return res.status(400).json({ success: false, message: status === 'paid' ? 'Already paid' : 'Payment already pending approval' });
    }

    const amount = reservation.TOTAL_AMOUNT;
    if (amount == null || isNaN(amount)) {
      return res.status(400).json({ success: false, message: 'Invalid reservation amount' });
    }

    // Real-time amount confirmation check
    if (!amount_confirmed || Number(amount_confirmed) !== Number(amount)) {
      return res.status(400).json({
        success: false,
        message: `Amount mismatch. You must confirm exactly PKR ${Number(amount).toLocaleString()}`,
      });
    }

    const required = methodRequired[method] || [];
    const details = payment_details || {};

    for (const field of required) {
      if (!details[field] || !details[field].toString().trim()) {
        return res.status(400).json({
          success: false,
          message: `${methodFields[method]?.[field] || field} is required for ${method}`,
        });
      }
    }

    const detailsJson = Object.keys(details).length > 0 ? JSON.stringify({ ...details, confirmed_amount: amount_confirmed }) : JSON.stringify({ confirmed_amount: amount_confirmed });

    await execute(
      `INSERT INTO PAYMENTS (reservation_id, user_id, amount, method, status, payment_details)
       VALUES (:rid, :p_uid, :amt, :mtd, 'pending', :details)`,
      { rid: reservation_id, p_uid: user_id, amt: amount, mtd: method, details: detailsJson }
    );

    res.status(201).json({ success: true, message: 'Payment submitted for admin verification. You will be notified once confirmed.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyPayments = async (req, res) => {
  try {
    const result = await execute(
      `SELECT p.*, b.name as boat_name, r.start_datetime, r.end_datetime
       FROM PAYMENTS p
       JOIN RESERVATIONS r ON p.reservation_id = r.reservation_id
       JOIN BOATS b ON r.boat_id = b.boat_id
       WHERE p.user_id = :user_id ORDER BY p.created_at DESC`,
      { user_id: req.user.id }
    );
    res.json({ success: true, payments: result.rows });
  } catch (err) {
    if (err.message?.includes('ORA-00942')) {
      return res.json({ success: true, payments: [] });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.generateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await execute(
      `SELECT p.*, u.full_name, u.email, u.phone,
              b.name as boat_name, b.location,
              r.start_datetime, r.end_datetime, r.passengers, r.duration_hours
       FROM PAYMENTS p
       JOIN USERS u ON p.user_id = u.user_id
       JOIN RESERVATIONS r ON p.reservation_id = r.reservation_id
       JOIN BOATS b ON r.boat_id = b.boat_id
        WHERE p.payment_id = :p_id AND p.user_id = :user_id`,
      { p_id: id, user_id: req.user.id }
    );

    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Invoice not found' });

    const d = result.rows[0];

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${id}.pdf`);
    doc.pipe(res);

    doc.fontSize(24).fillColor('#1a73e8').text('Boat Reserve', { align: 'center' });
    doc.fontSize(14).fillColor('#333').text('PAYMENT INVOICE', { align: 'center' });
    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke('#ccc');
    doc.moveDown();

    doc.fontSize(12).fillColor('#000');
    doc.text(`Invoice #: ${d.PAYMENT_ID}`);
    doc.text(`Date: ${new Date(d.PAID_AT).toLocaleDateString()}`);
    doc.moveDown();

    doc.text(`Customer: ${d.FULL_NAME}`);
    doc.text(`Email: ${d.EMAIL}`);
    doc.text(`Phone: ${d.PHONE || 'N/A'}`);
    doc.moveDown();

    doc.text(`Boat: ${d.BOAT_NAME}`);
    doc.text(`Location: ${d.LOCATION}`);
    doc.text(`From: ${new Date(d.START_DATETIME).toLocaleString()}`);
    doc.text(`To: ${new Date(d.END_DATETIME).toLocaleString()}`);
    doc.text(`Duration: ${d.DURATION_HOURS} hours`);
    doc.text(`Passengers: ${d.PASSENGERS}`);
    doc.moveDown();

    if (d.PAYMENT_DETAILS) {
      let details;
      try { details = JSON.parse(d.PAYMENT_DETAILS); } catch { details = null; }
      if (details) {
        doc.moveDown();
        doc.text('Payment Details:', { underline: true });
        for (const [key, val] of Object.entries(details)) {
          doc.text(`  ${key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}: ${val}`);
        }
      }
    }

    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke('#ccc');
    doc.moveDown();
    doc.fontSize(14).text(`Total Amount: PKR ${d.AMOUNT}`, { align: 'right' });
    doc.fontSize(12).text(`Payment Method: ${d.METHOD.toUpperCase()}`, { align: 'right' });
    doc.text(`Status: PAID`, { align: 'right' });

    doc.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.approvePayment = async (req, res) => {
  let conn;
  try {
    conn = await getConnection();

    const payment = await conn.execute(
      `SELECT p.*, u.full_name, u.email, b.name as boat_name, r.start_datetime, r.end_datetime
       FROM PAYMENTS p
       JOIN USERS u ON p.user_id = u.user_id
       JOIN RESERVATIONS r ON p.reservation_id = r.reservation_id
       JOIN BOATS b ON r.boat_id = b.boat_id
       WHERE p.payment_id = :id AND p.status = 'pending'`,
      { id: req.params.id }
    );
    if (payment.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Pending payment not found' });

    const p = payment.rows[0];

    await conn.execute(
      `UPDATE PAYMENTS SET status = 'paid', paid_at = SYSDATE WHERE payment_id = :id`,
      { id: req.params.id }
    );
    await conn.execute(
      `UPDATE RESERVATIONS SET status = 'confirmed' WHERE reservation_id = :rid`,
      { rid: p.RESERVATION_ID }
    );
    await conn.commit();

    try {
      await sendEmail({
        to: p.EMAIL,
        subject: 'Payment Approved - Booking Confirmed 🚢',
        html: emailTemplates.bookingConfirmation(p.FULL_NAME, p.BOAT_NAME, p.START_DATETIME, p.END_DATETIME, p.AMOUNT, p.RESERVATION_ID),
      });
    } catch (emailErr) {
      console.error('Approval email failed:', emailErr);
    }

    res.json({ success: true, message: 'Payment approved and booking confirmed' });
  } catch (err) {
    if (conn) await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (conn) await conn.close();
  }
};

exports.rejectPayment = async (req, res) => {
  try {
    const payment = await execute(
      `SELECT p.*, u.full_name, u.email, b.name as boat_name
       FROM PAYMENTS p
       JOIN USERS u ON p.user_id = u.user_id
       JOIN RESERVATIONS r ON p.reservation_id = r.reservation_id
       JOIN BOATS b ON r.boat_id = b.boat_id
       WHERE p.payment_id = :id AND p.status = 'pending'`,
      { id: req.params.id }
    );
    if (payment.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Pending payment not found' });

    const p = payment.rows[0];

    await execute(
      `UPDATE PAYMENTS SET status = 'failed' WHERE payment_id = :id`,
      { id: req.params.id }
    );
    await execute(
      `UPDATE RESERVATIONS SET status = 'cancelled', cancel_reason = 'Payment rejected by admin' WHERE reservation_id = :rid`,
      { rid: p.RESERVATION_ID }
    );

    try {
      await sendEmail({
        to: p.EMAIL,
        subject: 'Payment Rejected - Boat Reserve',
        html: emailTemplates.paymentRejectedEmail(p.FULL_NAME, p.BOAT_NAME, p.RESERVATION_ID, p.AMOUNT),
      });
    } catch (emailErr) {
      console.error('Rejection email failed:', emailErr);
    }

    res.json({ success: true, message: 'Payment rejected and reservation cancelled' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.refundPayment = async (req, res) => {
  try {
    const payment = await execute(
      `SELECT p.*, u.full_name, u.email, b.name as boat_name, r.status as res_status
       FROM PAYMENTS p
       JOIN USERS u ON p.user_id = u.user_id
       JOIN RESERVATIONS r ON p.reservation_id = r.reservation_id
       JOIN BOATS b ON r.boat_id = b.boat_id
       WHERE p.payment_id = :id AND p.status = 'paid'`,
      { id: req.params.id }
    );
    if (payment.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Paid payment not found' });

    const p = payment.rows[0];

    if (p.RES_STATUS === 'completed') {
      return res.status(400).json({ success: false, message: 'Cannot refund a completed tour' });
    }

    await execute(
      `UPDATE PAYMENTS SET status = 'refunded' WHERE payment_id = :id`,
      { id: req.params.id }
    );
    await execute(
      `UPDATE RESERVATIONS SET status = 'cancelled', cancel_reason = 'Refunded by admin' WHERE reservation_id = :rid`,
      { rid: p.RESERVATION_ID }
    );

    try {
      await sendEmail({
        to: p.EMAIL,
        subject: 'Refund Processed - Boat Reserve',
        html: emailTemplates.paymentRefundEmail(p.FULL_NAME, p.BOAT_NAME, p.RESERVATION_ID, p.AMOUNT),
      });
    } catch (emailErr) {
      console.error('Refund email failed:', emailErr);
    }

    res.json({ success: true, message: 'Payment refunded and reservation cancelled' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllPayments = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const countResult = await execute(
      `SELECT COUNT(*) AS total FROM PAYMENTS`
    );
    const total = countResult.rows[0].TOTAL;

    const result = await execute(
      `SELECT p.*, u.full_name, u.email, b.name as boat_name
       FROM PAYMENTS p
       JOIN USERS u ON p.user_id = u.user_id
       JOIN RESERVATIONS r ON p.reservation_id = r.reservation_id
       JOIN BOATS b ON r.boat_id = b.boat_id
       ORDER BY p.created_at DESC
       OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY`,
      { offset: Number(offset), limit: Number(limit) }
    );
    res.json({ success: true, payments: result.rows, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
