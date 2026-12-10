import { AppError } from "../utils/AppError.js";
import { validateSession } from "../utils/validator.js";
import { findLessonById } from "../models/lessonModel.js";
import {
  findSessionsByUser,
  getUserSessionStats,
  createSession as insertSession,
} from "../models/sessionModel.js";

export async function getMySessions(req, res) {
  const [sessions, stats] = await Promise.all([
    findSessionsByUser(req.userId),
    getUserSessionStats(req.userId),
  ]);
  res.json({ stats, sessions });
}

export async function createTypingSession(req, res) {
  const error = validateSession(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const { lesson_id, duration_seconds, wpm, accuracy, error_count } = req.body;
  if (lesson_id) {
    const lesson = await findLessonById(lesson_id);
    if (!lesson) {
      throw new AppError("Lesson not found", 404);
    }
  }

  const session = await insertSession({
    userId: req.userId,
    lessonId: lesson_id ?? null,
    durationSeconds: duration_seconds,
    wpm,
    accuracy,
    errorCount: error_count,
  });

  res.status(201).json({ message: "Typing session saved", session });
}
