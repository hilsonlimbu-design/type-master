import pool from "../config/db.js";

try {
  await pool.query("DROP TABLE IF EXISTS typing_sessions, lessons, users CASCADE");
  console.log("Database tables dropped. Restart the server to recreate them.");
} finally {
  await pool.end();
}
