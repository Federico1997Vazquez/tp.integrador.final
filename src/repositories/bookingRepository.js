import { pool } from '../config/db.js';

const bookingRepository = {
  async findAll({ courtId, userId, bookingDate, status } = {}) {
    const conditions = [];
    const values = [];

    if (courtId) {
      values.push(courtId);
      conditions.push(`b.court_id = $${values.length}`);
    }

    if (userId) {
      values.push(userId);
      conditions.push(`b.user_id = $${values.length}`);
    }

    if (bookingDate) {
      values.push(bookingDate);
      conditions.push(`b.booking_date = $${values.length}`);
    }

    if (status) {
      values.push(status);
      conditions.push(`b.status = $${values.length}`);
    }

    let query = `
      SELECT
        b.id,
        b.user_id,
        b.court_id,
        c.name AS court_name,
        b.booking_date,
        b.start_time,
        b.end_time,
        b.status,
        b.created_at
      FROM bookings b
      INNER JOIN courts c ON c.id = b.court_id
    `;

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ' ORDER BY b.booking_date ASC, b.start_time ASC, b.id ASC';

    const { rows } = await pool.query(query, values);
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query(
      `SELECT
         b.id,
         b.user_id,
         b.court_id,
         c.name AS court_name,
         b.booking_date,
         b.start_time,
         b.end_time,
         b.status,
         b.created_at
       FROM bookings b
       INNER JOIN courts c ON c.id = b.court_id
       WHERE b.id = $1`,
      [id]
    );
    return rows[0] || null;
  },

  async findOverlapping({ courtId, bookingDate, startTime, endTime, excludeBookingId = null }) {
    const values = [courtId, bookingDate, startTime, endTime];
    let query = `
      SELECT id, start_time, end_time, status
      FROM bookings
      WHERE court_id = $1
        AND booking_date = $2
        AND status = 'confirmed'
        AND start_time < $4
        AND end_time > $3
    `;

    if (excludeBookingId) {
      values.push(excludeBookingId);
      query += ` AND id <> $${values.length}`;
    }

    const { rows } = await pool.query(query, values);
    return rows;
  },

  async create({ user_id, court_id, booking_date, start_time, end_time, status = 'confirmed' }) {
    const { rows } = await pool.query(
      `INSERT INTO bookings (user_id, court_id, booking_date, start_time, end_time, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, user_id, court_id, booking_date, start_time, end_time, status, created_at`,
      [user_id, court_id, booking_date, start_time, end_time, status]
    );
    return rows[0];
  },

  async updateStatus(id, status) {
    const { rows } = await pool.query(
      `UPDATE bookings
       SET status = $1
       WHERE id = $2
       RETURNING id, user_id, court_id, booking_date, start_time, end_time, status, created_at`,
      [status, id]
    );
    return rows[0] || null;
  },
};

export default bookingRepository;