import pool from "../config/db.js";

export async function createTypingSessionsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS typing_sessions (
      session_id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      lesson_id INTEGER REFERENCES lessons(lesson_id) ON DELETE SET NULL,
      duration_seconds INTEGER NOT NULL CHECK (duration_seconds > 0),
      wpm INTEGER NOT NULL CHECK (wpm >= 0),
      accuracy NUMERIC(5,2) NOT NULL CHECK (accuracy >= 0 AND accuracy <= 100),
      error_count INTEGER NOT NULL DEFAULT 0 CHECK (error_count >= 0),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findSessionsByUser(userId) {
  const result = await pool.query(
    `SELECT
       s.session_id,
       s.user_id,
       s.lesson_id,
       l.title AS lesson_title,
       l.level AS lesson_level,
       s.duration_seconds,
       s.wpm,
       s.accuracy::float AS accuracy,
       s.error_count,
       s.created_at
     FROM typing_sessions s
     LEFT JOIN lessons l ON l.lesson_id = s.lesson_id
     WHERE s.user_id = $1
     ORDER BY s.created_at DESC, s.session_id DESC`,
    [userId],
  );
  return result.rows;
}

export async function getUserSessionStats(userId) {
  const result = await pool.query(
    `SELECT
       COUNT(*)::int AS total_sessions,
       COALESCE(MAX(wpm), 0)::int AS best_wpm,
       COALESCE(ROUND(AVG(wpm)), 0)::int AS average_wpm,
       COALESCE(ROUND(AVG(accuracy), 1), 0)::float AS average_accuracy
     FROM typing_sessions
     WHERE user_id = $1`,
    [userId],
  );
  return result.rows[0];
}

export async function createSession({
  userId,
  lessonId,
  durationSeconds,
  wpm,
  accuracy,
  errorCount,
}) {
  const result = await pool.query(
    `INSERT INTO typing_sessions (user_id, lesson_id, duration_seconds, wpm, accuracy, error_count)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING session_id, user_id, lesson_id, duration_seconds, wpm, accuracy::float AS accuracy, error_count, created_at`,
    [userId, lessonId ?? null, durationSeconds, wpm, accuracy, errorCount],
  );
  return result.rows[0];
}
