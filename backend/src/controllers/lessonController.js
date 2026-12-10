import { AppError } from "../utils/AppError.js";
import { validateLesson } from "../utils/validator.js";
import {
  findAllLessons,
  findLessonById,
  createLesson as insertLesson,
  updateLesson as modifyLesson,
  deleteLesson as removeLesson,
} from "../models/lessonModel.js";

function parseLessonId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid lesson id", 400);
  }
  return id;
}

export async function getLessons(req, res) {
  const level = req.query.level?.trim().toLowerCase();
  const lessons = await findAllLessons(level);
  res.json({ lessons });
}

export async function getLessonById(req, res) {
  const lessonId = parseLessonId(req.params.id);
  const lesson = await findLessonById(lessonId);
  if (!lesson) {
    throw new AppError("Lesson not found", 404);
  }
  res.json({ lesson });
}

export async function createLesson(req, res) {
  const error = validateLesson(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const lesson = await insertLesson({
    title: req.body.title.trim(),
    level: req.body.level.trim().toLowerCase(),
    category: (req.body.category || "sentences").trim(),
    content: req.body.content.trim(),
    createdBy: req.userId,
  });

  res.status(201).json({ message: "Lesson created", lesson });
}

export async function updateLesson(req, res) {
  const lessonId = parseLessonId(req.params.id);
  const error = validateLesson(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const updated = await modifyLesson(lessonId, {
    title: req.body.title.trim(),
    level: req.body.level.trim().toLowerCase(),
    category: (req.body.category || "sentences").trim(),
    content: req.body.content.trim(),
  });

  if (!updated) {
    throw new AppError("Lesson not found", 404);
  }

  res.json({ message: "Lesson updated", lesson: updated });
}

export async function deleteLesson(req, res) {
  const lessonId = parseLessonId(req.params.id);
  const deleted = await removeLesson(lessonId);
  if (!deleted) {
    throw new AppError("Lesson not found", 404);
  }
  res.json({ message: "Lesson deleted", lesson: deleted });
}
