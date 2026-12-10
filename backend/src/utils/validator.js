const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LESSON_LEVELS = ["beginner", "intermediate", "advanced"];

export function validateRegister(body) {
  const { name, email, password } = body ?? {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }
  if (name.trim().length < 2) {
    return "Name must be at least 2 characters";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  return null;
}

export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  return null;
}

export function validateLesson(body) {
  const { title, level, content, category } = body ?? {};
  if (
    typeof title !== "string" ||
    typeof level !== "string" ||
    typeof content !== "string"
  ) {
    return "Title, level, and content are required";
  }
  if (title.trim().length < 3) {
    return "Title must be at least 3 characters";
  }
  if (!LESSON_LEVELS.includes(level.trim().toLowerCase())) {
    return "Level must be beginner, intermediate, or advanced";
  }
  if (content.trim().length < 10) {
    return "Lesson content must be at least 10 characters";
  }
  if (category !== undefined && typeof category !== "string") {
    return "Category must be a string";
  }
  return null;
}

export function validateSession(body) {
  const { lesson_id, duration_seconds, wpm, accuracy, error_count } = body ?? {};

  if (
    lesson_id !== undefined &&
    lesson_id !== null &&
    (!Number.isInteger(lesson_id) || lesson_id <= 0)
  ) {
    return "lesson_id must be a positive integer";
  }
  if (!Number.isInteger(duration_seconds) || duration_seconds <= 0) {
    return "duration_seconds must be a positive integer";
  }
  if (typeof wpm !== "number" || !Number.isInteger(wpm) || wpm < 0) {
    return "wpm must be a non-negative integer";
  }
  if (typeof accuracy !== "number" || Number.isNaN(accuracy) || accuracy < 0 || accuracy > 100) {
    return "accuracy must be a number between 0 and 100";
  }
  if (!Number.isInteger(error_count) || error_count < 0) {
    return "error_count must be a non-negative integer";
  }
  return null;
}
