const express = require('express');
const router = express.Router();
const { execute } = require('../config/db');
const { protect, adminOnly } = require('../middleware/auth');

function isMissingTable(err) {
  return err.message?.includes('ORA-00942');
}

router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message)
      return res.status(400).json({ success: false, message: 'All fields are required' });

    await execute(
      `INSERT INTO CONTACT_MESSAGES (contact_id, name, email, subject, message)
       VALUES (SEQ_CONTACT.NEXTVAL, :name, :email, :subject, :msg)`,
      { name, email, subject, msg: message }
    );

    res.json({ success: true, message: 'Message sent!' });
  } catch (err) {
    if (isMissingTable(err)) {
      return res.status(500).json({ success: false, message: 'Database not fully set up. Run the schema migration first.' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const result = await execute(
      `SELECT * FROM CONTACT_MESSAGES ORDER BY created_at DESC`
    );
    res.json({ success: true, messages: result.rows });
  } catch (err) {
    if (isMissingTable(err)) {
      return res.json({ success: true, messages: [] });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id/read', protect, adminOnly, async (req, res) => {
  try {
    await execute(
      `UPDATE CONTACT_MESSAGES SET is_read = 1 WHERE contact_id = :id`,
      { id: req.params.id }
    );
    res.json({ success: true });
  } catch (err) {
    if (isMissingTable(err)) {
      return res.status(400).json({ success: false, message: 'CONTACT_MESSAGES table does not exist. Run migration first.' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
