const { execute } = require('../config/db');

// GET ALL BOATS (with multi-field search + relevance sorting)
exports.getBoats = async (req, res) => {
  try {
    const { type, min_price, max_price, min_capacity, location, search, sort } = req.query;
    let conditions = ['status != \'inactive\''];
    let binds = {};

    if (type) { conditions.push(`boat_type = :boat_type`); binds.boat_type = type; }
    if (min_price) { conditions.push(`price_per_hour >= :min_price`); binds.min_price = min_price; }
    if (max_price) { conditions.push(`price_per_hour <= :max_price`); binds.max_price = max_price; }
    if (min_capacity) { conditions.push(`capacity >= :min_capacity`); binds.min_capacity = min_capacity; }
    if (location) { conditions.push(`LOWER(location) LIKE :location`); binds.location = `%${location.toLowerCase()}%`; }

    if (search) {
      const s = search.toLowerCase();
      conditions.push(`(
        LOWER(name) LIKE :search_name OR
        LOWER(boat_type) LIKE :search_type OR
        LOWER(location) LIKE :search_location
      )`);
      binds.search_name = `%${s}%`;
      binds.search_type = `%${s}%`;
      binds.search_location = `%${s}%`;
    }

    const allowedSorts = ['price_asc', 'price_desc', 'rating', 'name', 'newest'];
    let orderBy = 'avg_rating DESC, name ASC';
    if (allowedSorts.includes(sort)) {
      const sortMap = {
        price_asc: 'price_per_hour ASC, name ASC',
        price_desc: 'price_per_hour DESC, name ASC',
        rating: 'avg_rating DESC, name ASC',
        name: 'name ASC',
        newest: 'created_at DESC, name ASC',
      };
      orderBy = sortMap[sort];
    }

    const result = await execute(
      `SELECT * FROM BOATS WHERE ${conditions.join(' AND ')} ORDER BY ${orderBy}`,
      binds
    );
    res.json({ success: true, boats: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET SEARCH SUGGESTIONS (autocomplete)
exports.getSuggestions = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json({ success: true, suggestions: [] });

    const s = q.toLowerCase();
    const result = await execute(
      `SELECT boat_id, name, boat_type, location, image_url, price_per_hour
       FROM BOATS
       WHERE status = 'active' AND (
         LOWER(name) LIKE :q OR
         LOWER(boat_type) LIKE :q OR
         LOWER(location) LIKE :q
       )
       ORDER BY
         CASE WHEN LOWER(name) = :exact THEN 0
              WHEN LOWER(name) LIKE :start THEN 1
              ELSE 2 END,
         avg_rating DESC
       FETCH FIRST 6 ROWS ONLY`,
      { q: `%${s}%`, exact: s, start: `${s}%` }
    );
    res.json({ success: true, suggestions: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET SINGLE BOAT
exports.getBoatById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await execute(`SELECT * FROM BOATS WHERE boat_id = :id`, { id });
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Boat not found' });

    const reviews = await execute(
      `SELECT r.*, u.full_name, u.profile_pic FROM REVIEWS r
       JOIN USERS u ON r.user_id = u.user_id
       WHERE r.boat_id = :id ORDER BY r.created_at DESC`,
      { id }
    );

    res.json({ success: true, boat: result.rows[0], reviews: reviews.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ADD BOAT (Admin)
exports.addBoat = async (req, res) => {
  try {
    const { name, boat_type, capacity, price_per_hour, location, description } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    const descr = description || null;

    await execute(
      `INSERT INTO BOATS (name, boat_type, capacity, price_per_hour, location, description, image_url)
       VALUES (:p_name, :p_type, :p_cap, :p_price, :p_loc, :p_descr, :p_img)`,
      { p_name: name, p_type: boat_type, p_cap: capacity, p_price: price_per_hour, p_loc: location, p_descr: descr, p_img: image_url }
    );
    res.status(201).json({ success: true, message: 'Boat added successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// UPDATE BOAT (Admin)
exports.updateBoat = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, boat_type, capacity, price_per_hour, location, description, status } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : undefined;

    let sql = `UPDATE BOATS SET name=:p_name, boat_type=:p_type, capacity=:p_cap,
               price_per_hour=:p_price, location=:p_loc, status=:p_stat`;
    let binds = { p_name: name, p_type: boat_type, p_cap: capacity, p_price: price_per_hour, p_loc: location, p_stat: status, p_id: id };

    if (description !== undefined) {
      sql += `, description=:p_descr`;
      binds.p_descr = description || null;
    }
    if (image_url) { sql += `, image_url=:p_img`; binds.p_img = image_url; }
    sql += ` WHERE boat_id=:p_id`;

    await execute(sql, binds);
    res.json({ success: true, message: 'Boat updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE BOAT (Admin)
exports.deleteBoat = async (req, res) => {
  try {
    await execute(`UPDATE BOATS SET status = 'inactive' WHERE boat_id = :id`, { id: req.params.id });
    res.json({ success: true, message: 'Boat removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET PUBLIC STATS (for home page)
exports.getPublicStats = async (req, res) => {
  try {
    const result = await execute(`
      SELECT
        (SELECT COUNT(*) FROM RESERVATIONS WHERE status IN ('confirmed','completed')) AS total_bookings,
        (SELECT COUNT(*) FROM BOATS WHERE status = 'active') AS active_boats,
        NVL((SELECT ROUND(AVG(avg_rating), 1) FROM BOATS WHERE status = 'active' AND avg_rating > 0), 0) AS avg_rating
      FROM DUAL
    `);
    res.json({ success: true, stats: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// CHECK AVAILABILITY
exports.checkAvailability = async (req, res) => {
  try {
    const { boat_id, start, end } = req.query;
    const result = await execute(
      `SELECT COUNT(*) AS cnt FROM RESERVATIONS
       WHERE boat_id = :boat_id AND status NOT IN ('cancelled')
        AND (:p_start < end_datetime AND :p_end > start_datetime)`,
      { boat_id, p_start: new Date(start), p_end: new Date(end) }
    );
    const available = result.rows[0].CNT === 0;
    res.json({ success: true, available });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
