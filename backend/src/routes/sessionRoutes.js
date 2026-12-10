import { Router } from "express";
import {
  getMySessions,
  createTypingSession,
} from "../controllers/sessionController.js";

const router = Router();

router.get("/", getMySessions);
router.post("/", createTypingSession);

export default router;
