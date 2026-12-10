import express from "express";
import cookieParser from "cookie-parser";
import { corsMiddleware } from "./src/middleware/cors.js";
import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { protect } from "./src/middleware/authMiddleware.js";
import { initDb } from "./src/config/initDb.js";
import authRoutes from "./src/routes/authRoutes.js";
import lessonRoutes from "./src/routes/lessonRoutes.js";
import sessionRoutes from "./src/routes/sessionRoutes.js";

const app = express();
const PORT = process.env.PORT || 8000;

app.use(corsMiddleware);
app.use(express.json());
app.use(cookieParser());
app.use(logger);

app.get("/", (req, res) => {
  res.send("TypeMaster backend says hello");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is healthy",
  });
});

app.get("/api/about", (req, res) => {
  res.json({
    project: "TypeMaster",
    version: "v1.0.0",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/lessons", protect, lessonRoutes);
app.use("/api/sessions", protect, sessionRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`Server running on ${PORT}`);
    });
  } catch (error) {
    console.error("Could not start the server", error);
  }
}

start();
