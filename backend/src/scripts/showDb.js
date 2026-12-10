import pool from "../config/db.js";

try {
  const users = await pool.query(
    "SELECT user_id, name, email, role, created_at FROM users ORDER BY user_id",
  );
  console.log("\n=== USERS ===");
  console.table(users.rows);

  const lessons = await pool.query(
    "SELECT lesson_id, title, level, category, created_by, created_at FROM lessons ORDER BY lesson_id",
  );
  console.log("\n=== LESSONS ===");
  console.table(lessons.rows);

  const sessions = await pool.query(
    "SELECT session_id, user_id, lesson_id, duration_seconds, wpm, accuracy, error_count, created_at FROM typing_sessions ORDER BY session_id",
  );
  console.log("\n=== TYPING SESSIONS ===");
  console.table(sessions.rows);
} finally {
  await pool.end();
}
