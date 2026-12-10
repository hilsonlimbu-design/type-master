import { api } from "./client";

export function fetchLessons(level) {
  const query = level && level !== "all" ? `?level=${encodeURIComponent(level)}` : "";
  return api(`/lessons${query}`);
}

export function fetchMySessions() {
  return api("/sessions");
}

export function saveTypingSession(payload) {
  return api("/sessions", { method: "POST", body: payload });
}
