import pool from "../config/db.js";

export async function createLessonsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS lessons (
      lesson_id SERIAL PRIMARY KEY,
      title VARCHAR(150) NOT NULL,
      level VARCHAR(30) NOT NULL
        CHECK (level IN ('beginner', 'intermediate', 'advanced')),
      category VARCHAR(50) NOT NULL DEFAULT 'sentences',
      content TEXT NOT NULL,
      created_by INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

const DEFAULT_LESSONS = [
  {
    title: "Home Row Foundation",
    level: "beginner",
    category: "home_row",
    content:
      "asdf jkl; asdf jkl; dad sad lad fad ask fall salad flask; a lad had a small flask.",
  },
  {
    title: "The Morning Routine",
    level: "beginner",
    category: "sentences",
    content:
      "Every morning is a fresh opportunity to learn something new. A calm start, a clear plan, and steady typing build strong habits.",
  },
  {
    title: "Small Steps, Big Progress",
    level: "intermediate",
    category: "sentences",
    content:
      "Improvement does not happen all at once. Small and consistent steps help you build accuracy first, and typing speed naturally follows.",
  },
  {
    title: "Technology in Education",
    level: "advanced",
    category: "full_passage",
    content:
      "Technology has changed the way students discover information, collaborate on projects, and develop practical skills for an increasingly connected world.",
  },
];

export async function seedDefaultLessons() {
  const existing = await pool.query("SELECT COUNT(*)::int AS count FROM lessons");
  if (existing.rows[0].count > 0) return;

  for (const lesson of DEFAULT_LESSONS) {
    await pool.query(
      `INSERT INTO lessons (title, level, category, content)
       VALUES ($1, $2, $3, $4)`,
      [lesson.title, lesson.level, lesson.category, lesson.content],
    );
  }
}

export async function findAllLessons(level) {
  if (level) {
    const result = await pool.query(
      `SELECT lesson_id, title, level, category, content, created_by, created_at
       FROM lessons
       WHERE level = $1
       ORDER BY lesson_id ASC`,
      [level],
    );
    return result.rows;
  }

  const result = await pool.query(
    `SELECT lesson_id, title, level, category, content, created_by, created_at
     FROM lessons
     ORDER BY lesson_id ASC`,
  );
  return result.rows;
}

export async function findLessonById(lessonId) {
  const result = await pool.query(
    `SELECT lesson_id, title, level, category, content, created_by, created_at
     FROM lessons
     WHERE lesson_id = $1`,
    [lessonId],
  );
  return result.rows[0];
}

export async function createLesson({ title, level, category, content, createdBy }) {
  const result = await pool.query(
    `INSERT INTO lessons (title, level, category, content, created_by)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING lesson_id, title, level, category, content, created_by, created_at`,
    [title, level, category, content, createdBy],
  );
  return result.rows[0];
}

export async function updateLesson(lessonId, { title, level, category, content }) {
  const result = await pool.query(
    `UPDATE lessons
     SET title = $1, level = $2, category = $3, content = $4
     WHERE lesson_id = $5
     RETURNING lesson_id, title, level, category, content, created_by, created_at`,
    [title, level, category, content, lessonId],
  );
  return result.rows[0];
}

export async function deleteLesson(lessonId) {
  const result = await pool.query(
    `DELETE FROM lessons
     WHERE lesson_id = $1
     RETURNING lesson_id, title, level, category, content, created_by, created_at`,
    [lessonId],
  );
  return result.rows[0];
}
