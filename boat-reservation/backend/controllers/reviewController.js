const { execute } = require('../config/db');

// ADD REVIEW
exports.addReview = async (req, res) => {
  try {
    const { boat_id, reservation_id, rating, comment } = req.body;
    const user_id = req.user.id;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    // Check user completed the reservation
    const check = await execute(
      `SELECT * FROM RESERVATIONS WHERE reservation_id = :rid AND user_id = :p_uid AND status = 'completed'`,
      { rid: reservation_id, p_uid: user_id }
    );
    if (check.rows.length === 0)
      return res.status(400).json({ success: false, message: 'Can only review completed reservations' });

    // Check not already reviewed
    const exists = await execute(
      `SELECT * FROM REVIEWS WHERE reservation_id = :rid AND user_id = :p_uid`,
      { rid: reservation_id, p_uid: user_id }
    );
    if (exists.rows.length > 0)
      return res.status(400).json({ success: false, message: 'Already reviewed this booking' });

    await execute(
      `INSERT INTO REVIEWS (user_id, boat_id, reservation_id, rating, review_comment)
       VALUES (:p_uid, :bid, :rid, :p_rating, :cmt)`,
      { p_uid: user_id, bid: boat_id, rid: reservation_id, p_rating: rating, cmt: comment }
    );

    res.status(201).json({ success: true, message: 'Review submitted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET REVIEWS FOR BOAT
exports.getBoatReviews = async (req, res) => {
  try {
    const result = await execute(
      `SELECT r.*, u.full_name, u.profile_pic FROM REVIEWS r
       JOIN USERS u ON r.user_id = u.user_id
       WHERE r.boat_id = :id ORDER BY r.created_at DESC`,
      { id: req.params.boat_id }
    );
    res.json({ success: true, reviews: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET ALL REVIEWS (Admin)
exports.getAllReviews = async (req, res) => {
  try {
    const result = await execute(
      `SELECT rv.*, u.full_name, u.email, b.name as boat_name
       FROM REVIEWS rv
       JOIN USERS u ON rv.user_id = u.user_id
       JOIN BOATS b ON rv.boat_id = b.boat_id
       ORDER BY rv.created_at DESC`
    );
    res.json({ success: true, reviews: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ADMIN DELETE REVIEW
exports.deleteReview = async (req, res) => {
  try {
    const result = await execute(`SELECT boat_id FROM REVIEWS WHERE review_id = :id`, { id: req.params.id });
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Review not found' });

    const boat_id = result.rows[0].BOAT_ID;
    await execute(`DELETE FROM REVIEWS WHERE review_id = :id`, { id: req.params.id });

    // Recalculate rating
    await execute(
      `UPDATE BOATS SET
        avg_rating = NVL((SELECT AVG(rating) FROM REVIEWS WHERE boat_id = :bid), 0),
        total_reviews = (SELECT COUNT(*) FROM REVIEWS WHERE boat_id = :bid)
       WHERE boat_id = :bid`,
      { bid: boat_id }
    );

    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
