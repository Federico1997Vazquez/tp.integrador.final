import { pool } from '../config/db.js';

const courtRepository = {
  async findAll({ sport, isActive } = {}) {
    const conditions = [];
    const values = [];

    if (sport) {
      values.push(sport);
      conditions.push(`sport = $${values.length}`);
    }

    if (typeof isActive === 'boolean') {
      values.push(isActive);
      conditions.push(`is_active = $${values.length}`);
    }

    let query = `
      SELECT id, name, sport, surface, hourly_rate, is_active, created_at
      FROM courts
    `;

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ' ORDER BY id ASC';

    const { rows } = await pool.query(query, values);
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query(
      `SELECT id, name, sport, surface, hourly_rate, is_active, created_at
       FROM courts
       WHERE id = $1`,
      [id]
    );
    return rows[0] || null;
  },

  async create({ name, sport, surface = null, hourly_rate, is_active = true }) {
    const { rows } = await pool.query(
      `INSERT INTO courts (name, sport, surface, hourly_rate, is_active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, sport, surface, hourly_rate, is_active, created_at`,
      [name, sport, surface, hourly_rate, is_active]
    );
    return rows[0];
  },

  async update(id, { name, sport, surface, hourly_rate, is_active }) {
    const { rows } = await pool.query(
      `UPDATE courts
       SET
         name = COALESCE($1, name),
         sport = COALESCE($2, sport),
         surface = COALESCE($3, surface),
         hourly_rate = COALESCE($4, hourly_rate),
         is_active = COALESCE($5, is_active)
       WHERE id = $6
       RETURNING id, name, sport, surface, hourly_rate, is_active, created_at`,
      [name, sport, surface, hourly_rate, is_active, id]
    );
    return rows[0] || null;
  },

  async remove(id) {
    const { rows } = await pool.query(
      `DELETE FROM courts
       WHERE id = $1
       RETURNING id`,
      [id]
    );
    return rows[0] || null;
  },
};

export default courtRepository;