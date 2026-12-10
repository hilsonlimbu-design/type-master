import { useCallback, useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { fetchLessons, fetchMySessions, saveTypingSession } from "../api/typing";

const LEVELS = ["all", "beginner", "intermediate", "advanced"];

export default function Dashboard() {
  const { user } = useAuth();
  const [lessons, setLessons] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState({
    total_sessions: 0,
    best_wpm: 0,
    average_wpm: 0,
    average_accuracy: 0,
  });
  const [levelFilter, setLevelFilter] = useState("all");
  const [activeLesson, setActiveLesson] = useState(null);
  const [typedText, setTypedText] = useState("");
  const [startedAt, setStartedAt] = useState(null);
  const [elapsedSec, setElapsedSec] = useState(1);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const refreshDashboard = useCallback(async (selectedLevel) => {
    const [lessonData, sessionData] = await Promise.all([
      fetchLessons(selectedLevel),
      fetchMySessions(),
    ]);
    setLessons(lessonData.lessons || []);
    setSessions(sessionData.sessions || []);
    setStats(
      sessionData.stats || {
        total_sessions: 0,
        best_wpm: 0,
        average_wpm: 0,
        average_accuracy: 0,
      },
    );
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetchLessons(levelFilter), fetchMySessions()])
      .then(([lessonData, sessionData]) => {
        if (!active) return;
        setError("");
        setLessons(lessonData.lessons || []);
        setSessions(sessionData.sessions || []);
        setStats(
          sessionData.stats || {
            total_sessions: 0,
            best_wpm: 0,
            average_wpm: 0,
            average_accuracy: 0,
          },
        );
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [levelFilter]);

  useEffect(() => {
    if (!activeLesson || !startedAt) return;
    const timer = setInterval(() => {
      setElapsedSec(Math.max(Math.round((Date.now() - startedAt) / 1000), 1));
    }, 500);
    return () => clearInterval(timer);
  }, [activeLesson, startedAt]);

  function startLesson(lesson) {
    setActiveLesson(lesson);
    setTypedText("");
    setStartedAt(null);
    setElapsedSec(1);
    setSuccessMsg("");
    setError("");
  }

  function handleTypingChange(e) {
    const value = e.target.value;
    if (!startedAt && value.length > 0) {
      setStartedAt(Date.now());
      setElapsedSec(1);
    }
    setTypedText(value);
  }

  function computeMetrics(seconds) {
    if (!activeLesson) return { wpm: 0, accuracy: 100, errorCount: 0 };
    const target = activeLesson.content;
    let errors = 0;
    for (let i = 0; i < typedText.length; i++) {
      if (typedText[i] !== target[i]) errors++;
    }
    const wordsTyped = typedText.length / 5;
    const wpm = Math.max(0, Math.round((wordsTyped / seconds) * 60));
    const accuracy =
      typedText.length === 0
        ? 100
        : Number(
            Math.max(
              0,
              ((typedText.length - errors) / typedText.length) * 100,
            ).toFixed(1),
          );
    return { wpm, accuracy, errorCount: errors };
  }

  async function handleSaveSession() {
    if (!activeLesson || typedText.trim().length === 0) {
      setError("Type part of the passage before saving your session.");
      return;
    }
    const finalSeconds = startedAt
      ? Math.max(Math.round((Date.now() - startedAt) / 1000), 1)
      : 1;
    const { wpm, accuracy, errorCount } = computeMetrics(finalSeconds);
    setSaving(true);
    setError("");
    setSuccessMsg("");
    try {
      await saveTypingSession({
        lesson_id: activeLesson.lesson_id,
        duration_seconds: finalSeconds,
        wpm,
        accuracy,
        error_count: errorCount,
      });
      setSuccessMsg(
        `Session saved! ${wpm} WPM · ${accuracy}% accuracy · ${errorCount} errors`,
      );
      setActiveLesson(null);
      setTypedText("");
      setStartedAt(null);
      setElapsedSec(1);
      await refreshDashboard(levelFilter);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const metrics = computeMetrics(elapsedSec);

  return (
    <Container className="py-8 sm:py-12">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Welcome back, {user.name}
          </h1>
          <p className="mt-1 text-slate-600">
            Role: {user.role}. Member since{" "}
            {new Date(user.created_at).toLocaleDateString()}.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-sm font-medium text-slate-500">Best WPM</p>
          <p className="mt-1 text-3xl font-bold text-brand-700">
            {stats.best_wpm}
          </p>
        </Card>
        <Card>
          <p className="text-sm font-medium text-slate-500">Average WPM</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {stats.average_wpm}
          </p>
        </Card>
        <Card>
          <p className="text-sm font-medium text-slate-500">Average Accuracy</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {stats.average_accuracy}%
          </p>
        </Card>
        <Card>
          <p className="text-sm font-medium text-slate-500">Total Sessions</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {stats.total_sessions}
          </p>
        </Card>
      </div>

      <div className="mt-4">
        {successMsg && <Alert type="success">{successMsg}</Alert>}
        <Alert>{error}</Alert>
      </div>

      {activeLesson && (
        <Card className="mt-6 border-brand-200 bg-brand-50/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Practicing: {activeLesson.title}
              </h2>
              <p className="text-xs font-medium uppercase tracking-wide text-brand-700">
                {activeLesson.level} · {activeLesson.category}
              </p>
            </div>
            <div className="flex gap-4 text-sm font-semibold text-slate-700">
              <span>WPM: {metrics.wpm}</span>
              <span>Accuracy: {metrics.accuracy}%</span>
              <span>Errors: {metrics.errorCount}</span>
            </div>
          </div>
          <p className="mt-4 rounded-lg border border-slate-200 bg-white p-4 font-mono text-base leading-relaxed text-slate-800">
            {activeLesson.content}
          </p>
          <textarea
            rows={3}
            value={typedText}
            onChange={handleTypingChange}
            placeholder="Start typing the passage above..."
            className="mt-3 w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-base text-slate-900 focus:border-brand-600 focus:outline-none"
          />
          <div className="mt-4 flex gap-3">
            <Button onClick={handleSaveSession} disabled={saving}>
              {saving ? "Saving..." : "Finish & Save Result"}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setActiveLesson(null);
                setTypedText("");
                setStartedAt(null);
                setElapsedSec(1);
              }}
            >
              Cancel
            </Button>
          </div>
        </Card>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Practice Lessons
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Loaded from the protected <code>/api/lessons</code> PostgreSQL
            endpoint.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition-colors ${
                levelFilter === lvl
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        {loading ? (
          <p className="text-slate-600">Loading lessons...</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lessons.map((lesson) => (
              <Card
                key={lesson.lesson_id}
                className="flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-brand-700">
                    {lesson.level}
                  </span>
                  <h3 className="mt-2 text-lg font-semibold text-slate-900">
                    {lesson.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                    {lesson.content}
                  </p>
                </div>
                <div className="mt-4">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => startLesson(lesson)}
                  >
                    Start Practice
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <h2 className="mt-12 text-xl font-semibold text-slate-900">
        Recent Typing Sessions
      </h2>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Lesson</th>
              <th className="px-4 py-3">WPM</th>
              <th className="px-4 py-3">Accuracy</th>
              <th className="px-4 py-3">Errors</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sessions.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                  No typing sessions recorded yet. Start a lesson above!
                </td>
              </tr>
            ) : (
              sessions.map((s) => (
                <tr key={s.session_id}>
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(s.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {s.lesson_title || "Quick Practice"}
                  </td>
                  <td className="px-4 py-3 font-semibold text-brand-700">
                    {s.wpm}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{s.accuracy}%</td>
                  <td className="px-4 py-3 text-slate-700">{s.error_count}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Container>
  );
}
