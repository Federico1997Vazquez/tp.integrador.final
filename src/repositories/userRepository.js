import { pool } from "../config/db.js";

export async function findUserByEmail(email) {
  const { rows } = await pool.query(
    `SELECT id, name, email, password_hash, role, is_verified, verification_token, verification_expires, created_at
     FROM users
     WHERE email = $1`,
    [email]
  );
  return rows[0] || null;
}

export async function findUserById(id) {
  const { rows } = await pool.query(
    `SELECT id, name, email, role, is_verified, created_at
     FROM users
     WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
}

export async function createUser({ name, email, passwordHash, verificationToken, verificationExpires }) {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, verification_token, verification_expires)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, email, role, is_verified, created_at`,
    [name, email, passwordHash, verificationToken, verificationExpires]
  );
  return rows[0];
}

export async function findUserByVerificationToken(token) {
  const { rows } = await pool.query(
    `SELECT id, name, email, is_verified, verification_expires
     FROM users
     WHERE verification_token = $1`,
    [token]
  );
  return rows[0] || null;
}

export async function verifyUserEmail(userId) {
  const { rows } = await pool.query(
    `UPDATE users
     SET is_verified = TRUE,
         verification_token = NULL,
         verification_expires = NULL
     WHERE id = $1
     RETURNING id, name, email, role, is_verified`,
    [userId]
  );
  return rows[0];
}