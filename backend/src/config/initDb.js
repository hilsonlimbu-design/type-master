import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import {
  createLessonsTable,
  seedDefaultLessons,
} from "../models/lessonModel.js";
import { createTypingSessionsTable } from "../models/sessionModel.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createLessonsTable();
  await createTypingSessionsTable();
  await seedDefaultLessons();
}
