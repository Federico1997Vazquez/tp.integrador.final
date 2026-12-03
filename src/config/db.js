import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes("localhost")
    ? false
    : { rejectUnauthorized: false },
});

export async function testDbConnection() {
  const client = await pool.connect();
  try {
    await client.query("SELECT 1");
    console.log("Conexión a PostgreSQL exitosa");
  } finally {
    client.release();
  }
}