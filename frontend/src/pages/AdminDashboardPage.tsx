import { useCallback, useEffect, useState } from "react";
import {
  Shield,
  Eye,
  BookOpen,
  Users,
  Plus,
  Trash2,
  RefreshCw,
  LogOut,
  Lock,
  AlertTriangle,
  CheckCircle2,
  Power,
  Award,
} from "lucide-react";
import {
  adminCreateExam,
  adminCreateExpert,
  adminDeleteExam,
  adminDeleteExpert,
  adminLogin,
  adminToggleExam,
  fetchAdminOverview,
} from "../services/api";
import type { SubjectCategory } from "../types/exam";
import type { ExpertProfile } from "../types/expert";

interface AdminExamItem {
  id: string;
  courseCode: string;
  subject: Exclude<SubjectCategory, "All">;
  title: string;
  topicSummary: string;
  weekNumber: number;
  durationMinutes: number;
  passMark: number;
  closesAt: string;
  isActive: boolean;
  questionCount: number;
  attemptCount: number;
}

interface AdminAttemptItem {
  id: string;
  examCode: string;
  examTitle: string;
  studentName: string;
  scorePercentage: number;
  correctCount: number;
  totalQuestions: number;
  terminated: boolean;
  terminationReason: string;
  submittedAt: string;
}

interface AdminVisitItem {
  id: string;
  path: string;
  eventType: string;
  ipAddress: string;
  sessionId: string;
  screenWidth: number | null;
  userAgent: string;
  visitedAt: string;
}

interface AdminOverviewData {
  stats: {
    totalVisits: number;
    uniqueSessions: number;
    totalExams: number;
    totalExperts: number;
    totalAttempts: number;
    terminatedAttempts: number;
  };
  exams: AdminExamItem[];
  experts: ExpertProfile[];
  attempts: AdminAttemptItem[];
  visits: AdminVisitItem[];
}

type AdminTab = "visitors" | "exams" | "experts";

interface QuestionDraft {
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

const emptyQuestion = (): QuestionDraft => ({
  prompt: "",
  options: ["", "", "", ""],
  correctIndex: 0,
  explanation: "",
});

export const AdminDashboardPage = () => {
  const [token, setToken] = useState<string>(
    () => localStorage.getItem("dg_admin_token") || ""
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [activeTab, setActiveTab] = useState<AdminTab>("visitors");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(false);

  // Add Exam Form State
  const [showExamForm, setShowExamForm] = useState(false);
  const [courseCode, setCourseCode] = useState("");
  const [subject, setSubject] =
    useState<Exclude<SubjectCategory, "All">>("Computer Science");
  const [title, setTitle] = useState("");
  const [topicSummary, setTopicSummary] = useState("");
  const [weekNumber, setWeekNumber] = useState(6);
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [passMark, setPassMark] = useState(75);
  const [questions, setQuestions] = useState<QuestionDraft[]>([emptyQuestion()]);
  const [jsonImportText, setJsonImportText] = useState("");

  // Add Expert Form State
  const [showExpertForm, setShowExpertForm] = useState(false);
  const [expertExamId, setExpertExamId] = useState("");
  const [expertName, setExpertName] = useState("");
  const [expertUniversity, setExpertUniversity] = useState("UDSM");
  const [expertProgram, setExpertProgram] = useState("");
  const [expertYear, setExpertYear] = useState(2);
  const [expertBio, setExpertBio] = useState("");
  const [expertWhatsapp, setExpertWhatsapp] = useState("255");
  const [expertScore, setExpertScore] = useState(90);

  const loadOverview = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetchAdminOverview();
      setData(res);
      if (res.exams.length > 0 && !expertExamId) {
        setExpertExamId(res.exams[0].id);
      }
    } catch {
      localStorage.removeItem("dg_admin_token");
      setToken("");
    } finally {
      setLoading(false);
    }
  }, [token, expertExamId]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    try {
      const res = await adminLogin(username, password);
      localStorage.setItem("dg_admin_token", res.token);
      setToken(res.token);
    } catch {
      setLoginError("Invalid Django admin username or password.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("dg_admin_token");
    setToken("");
    setData(null);
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonImportText);
      if (Array.isArray(parsed) && parsed.length > 0) {
        setQuestions(parsed);
        setJsonImportText("");
      }
    } catch {
      alert(
        'Invalid JSON. Format: [{"prompt":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"..."}]'
      );
    }
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    const validQuestions = questions.filter((q) => q.prompt.trim() !== "");
    await adminCreateExam({
      courseCode,
      subject,
      title,
      topicSummary,
      weekNumber,
      durationMinutes,
      passMark,
      closesAt: "Sun, 11:59 PM",
      questions: validQuestions,
    });
    setCourseCode("");
    setTitle("");
    setTopicSummary("");
    setQuestions([emptyQuestion()]);
    setShowExamForm(false);
    loadOverview();
  };

  const handleCreateExpert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expertExamId) {
      alert("Please create an exam first so you can assign expertise.");
      return;
    }
    await adminCreateExpert({
      examId: expertExamId,
      fullName: expertName,
      university: expertUniversity,
      program: expertProgram,
      yearOfStudy: expertYear,
      bio: expertBio,
      whatsappNumber: expertWhatsapp,
      allowWhatsapp: true,
      score: expertScore,
    });
    setExpertName("");
    setExpertProgram("");
    setExpertBio("");
    setExpertWhatsapp("255");
    setShowExpertForm(false);
    loadOverview();
  };

  // --- LOGIN GATE ---
  if (!token) {
    return (
      <main className="mx-auto flex min-h-[80vh] max-w-md items-center justify-center px-4">
        <form
          onSubmit={handleLogin}
          className="w-full rounded-3xl border border-black/[0.06] bg-white p-8 shadow-xl"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1D1D1F] text-white">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
            Admin Control Center
          </h1>
          <p className="mt-1 text-sm text-[#6E6E73]">
            Sign in with your Django superuser account to manage exams,
            experts, and live visitors.
          </p>

          {loginError && (
            <p className="mt-4 rounded-xl bg-[#FF3B30]/10 px-3.5 py-2 text-xs font-medium text-[#D70015]">
              {loginError}
            </p>
          )}

          <div className="mt-5 space-y-3">
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Django Admin Username"
              className="w-full rounded-2xl border border-black/[0.08] bg-[#F5F5F7] px-4 py-3 text-sm outline-none focus:border-[#0071E3] focus:bg-white"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-2xl border border-black/[0.08] bg-[#F5F5F7] px-4 py-3 text-sm outline-none focus:border-[#0071E3] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            className="mt-5 w-full rounded-full bg-[#0071E3] py-3 text-sm font-semibold text-white transition hover:bg-[#0077ED]"
          >
            Unlock Admin Control
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D1D1F] px-3 py-1 text-xs font-semibold text-white">
            <Shield className="h-3.5 w-3.5" />
            Admin Control Center
          </span>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
            Platform Command
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadOverview}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-semibold text-[#1D1D1F] hover:bg-[#F5F5F7]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh Live
          </button>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3B30]/10 px-4 py-2 text-xs font-semibold text-[#D70015] hover:bg-[#FF3B30]/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Lock
          </button>
        </div>
      </div>

      {/* Top 4 Stats */}
      {data && (
        <section className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-3xl border border-black/[0.06] bg-white p-5">
            <p className="text-xs font-medium text-[#6E6E73]">Page Visits</p>
            <p className="mt-1 text-3xl font-semibold text-[#1D1D1F]">
              {data.stats.totalVisits}
            </p>
            <p className="mt-1 text-xs text-[#86868B]">
              {data.stats.uniqueSessions} unique sessions
            </p>
          </div>
          <div className="rounded-3xl border border-black/[0.06] bg-white p-5">
            <p className="text-xs font-medium text-[#6E6E73]">Uploaded Exams</p>
            <p className="mt-1 text-3xl font-semibold text-[#1D1D1F]">
              {data.stats.totalExams}
            </p>
            <p className="mt-1 text-xs text-[#86868B]">Managed by you</p>
          </div>
          <div className="rounded-3xl border border-black/[0.06] bg-white p-5">
            <p className="text-xs font-medium text-[#6E6E73]">Verified Experts</p>
            <p className="mt-1 text-3xl font-semibold text-[#34C759]">
              {data.stats.totalExperts}
            </p>
            <p className="mt-1 text-xs text-[#86868B]">Public on Experts page</p>
          </div>
          <div className="rounded-3xl border border-black/[0.06] bg-white p-5">
            <p className="text-xs font-medium text-[#6E6E73]">Exam Attempts</p>
            <p className="mt-1 text-3xl font-semibold text-[#0071E3]">
              {data.stats.totalAttempts}
            </p>
            <p className="mt-1 text-xs text-[#FF3B30]">
              {data.stats.terminatedAttempts} anti-cheat quits
            </p>
          </div>
        </section>
      )}

      {/* Segmented Tab Control */}
      <div className="mb-6 inline-flex rounded-full bg-black/[0.05] p-1">
        <button
          onClick={() => setActiveTab("visitors")}
          className={`flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-medium transition ${
            activeTab === "visitors" ? "bg-white shadow-sm" : "text-[#6E6E73]"
          }`}
        >
          <Eye className="h-4 w-4" />
          Live Entrants &amp; Exams Log
        </button>
        <button
          onClick={() => setActiveTab("exams")}
          className={`flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-medium transition ${
            activeTab === "exams" ? "bg-white shadow-sm" : "text-[#6E6E73]"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Manage Exams
        </button>
        <button
          onClick={() => setActiveTab("experts")}
          className={`flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-medium transition ${
            activeTab === "experts" ? "bg-white shadow-sm" : "text-[#6E6E73]"
          }`}
        >
          <Users className="h-4 w-4" />
          Manage Experts
        </button>
      </div>

      {/* TAB 1: LIVE VISITORS & EXAM ATTEMPTS */}
      {activeTab === "visitors" && data && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Who Entered the Site */}
          <section className="rounded-3xl border border-black/[0.06] bg-white p-6">
            <h2 className="text-base font-semibold text-[#1D1D1F]">
              Who Entered the System (Live Visitors)
            </h2>
            <div className="mt-4 max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
              {data.visits.length === 0 ? (
                <p className="text-sm text-[#86868B]">No visits logged yet.</p>
              ) : (
                data.visits.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between rounded-2xl bg-[#F5F5F7] px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#1D1D1F]">
                        {v.ipAddress} →{" "}
                        <span className="text-[#0071E3]">{v.path}</span>
                      </p>
                      <p className="mt-0.5 text-[#6E6E73]">
                        {v.eventType} · Screen {v.screenWidth || "?"}px ·{" "}
                        {v.sessionId}
                      </p>
                    </div>
                    <span className="shrink-0 text-[#86868B]">
                      {v.visitedAt}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Who Entered & Finished/Quit Exams */}
          <section className="rounded-3xl border border-black/[0.06] bg-white p-6">
            <h2 className="text-base font-semibold text-[#1D1D1F]">
              Exam Entrants &amp; Anti-Cheat Log
            </h2>
            <div className="mt-4 max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
              {data.attempts.length === 0 ? (
                <p className="text-sm text-[#86868B]">
                  No exam attempts recorded yet.
                </p>
              ) : (
                data.attempts.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between rounded-2xl bg-[#F5F5F7] px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#1D1D1F]">
                        {a.studentName} · {a.examCode}
                      </p>
                      <p className="mt-0.5 text-[#6E6E73]">
                        {a.terminated ? (
                          <span className="inline-flex items-center gap-1 font-medium text-[#D70015]">
                            <AlertTriangle className="h-3 w-3" />
                            Auto-Quit: {a.terminationReason}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#248A3D]">
                            <CheckCircle2 className="h-3 w-3" />
                            Clean Submit ({a.correctCount}/{a.totalQuestions})
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-[#1D1D1F]">
                        {a.scorePercentage}%
                      </span>
                      <p className="mt-1 text-[11px] text-[#86868B]">
                        {a.submittedAt}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: ADD / TOGGLE / DELETE EXAMS */}
      {activeTab === "exams" && data && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#1D1D1F]">
              Your Weekly Exams ({data.exams.length})
            </h2>
            <button
              onClick={() => setShowExamForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0077ED]"
            >
              <Plus className="h-4 w-4" />
              {showExamForm ? "Close Form" : "Add Weekly Exam"}
            </button>
          </div>

          {showExamForm && (
            <form
              onSubmit={handleCreateExam}
              className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm"
            >
              <h3 className="text-base font-semibold text-[#1D1D1F]">
                Upload New Weekly Exam
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  required
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  placeholder="Course Code (e.g. CS 204)"
                  className="rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none"
                />
                <select
                  value={subject}
                  onChange={(e) =>
                    setSubject(
                      e.target.value as Exclude<SubjectCategory, "All">
                    )
                  }
                  className="rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Economics">Economics</option>
                  <option value="Accounting">Accounting</option>
                </select>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Exam Title"
                  className="rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none"
                />
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4">
                <input
                  required
                  value={topicSummary}
                  onChange={(e) => setTopicSummary(e.target.value)}
                  placeholder="Topics covered..."
                  className="rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none sm:col-span-2"
                />
                <input
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  placeholder="Minutes"
                  className="rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none"
                />
                <input
                  type="number"
                  value={passMark}
                  onChange={(e) => setPassMark(Number(e.target.value))}
                  placeholder="Pass Mark %"
                  className="rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none"
                />
              </div>

              <div className="mt-3">
                <label className="text-xs font-medium text-[#6E6E73]">
                  Week Number
                </label>
                <input
                  type="number"
                  value={weekNumber}
                  onChange={(e) => setWeekNumber(Number(e.target.value))}
                  className="ml-2 w-20 rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3 py-1.5 text-sm outline-none"
                />
              </div>

              {/* Quick Naps JSON Paste Helper */}
              <div className="mt-5 rounded-2xl bg-[#F5F5F7] p-4">
                <p className="text-xs font-semibold text-[#1D1D1F]">
                  Optional: Bulk Paste Questions JSON (from Naps past papers)
                </p>
                <div className="mt-2 flex gap-2">
                  <input
                    value={jsonImportText}
                    onChange={(e) => setJsonImportText(e.target.value)}
                    placeholder='[{"prompt":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"..."}]'
                    className="flex-1 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleImportJson}
                    className="rounded-xl bg-[#1D1D1F] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Load JSON
                  </button>
                </div>
              </div>

              {/* Manual Questions Builder */}
              <div className="mt-5 space-y-4">
                {questions.map((q, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-black/[0.08] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#0071E3]">
                        Question {idx + 1}
                      </span>
                      {questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setQuestions((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="text-xs text-[#D70015]"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <input
                      required
                      value={q.prompt}
                      onChange={(e) =>
                        setQuestions((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, prompt: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Question prompt..."
                      className="mt-2 w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-sm outline-none"
                    />
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => (
                        <input
                          key={optIdx}
                          required
                          value={opt}
                          onChange={(e) =>
                            setQuestions((prev) =>
                              prev.map((item, i) => {
                                if (i !== idx) return item;
                                const nextOpts = [...item.options] as [
                                  string,
                                  string,
                                  string,
                                  string,
                                ];
                                nextOpts[optIdx] = e.target.value;
                                return { ...item, options: nextOpts };
                              })
                            )
                          }
                          placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                          className="rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs outline-none"
                        />
                      ))}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <select
                        value={q.correctIndex}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, correctIndex: Number(e.target.value) }
                                : item
                            )
                          )
                        }
                        className="rounded-xl bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium outline-none"
                      >
                        <option value={0}>Correct: Option A</option>
                        <option value={1}>Correct: Option B</option>
                        <option value={2}>Correct: Option C</option>
                        <option value={3}>Correct: Option D</option>
                      </select>
                      <input
                        value={q.explanation}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, explanation: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="Short explanation (optional)"
                        className="flex-1 rounded-xl bg-[#F5F5F7] px-3 py-1.5 text-xs outline-none"
                      />
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    setQuestions((prev) => [...prev, emptyQuestion()])
                  }
                  className="rounded-full bg-[#F5F5F7] px-4 py-2 text-xs font-semibold text-[#1D1D1F]"
                >
                  + Add Another Question
                </button>
              </div>

              <button
                type="submit"
                className="mt-6 rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0077ED]"
              >
                Publish Weekly Exam
              </button>
            </form>
          )}

          {/* Existing Exams List */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.exams.map((exam) => (
              <div
                key={exam.id}
                className="flex items-center justify-between rounded-3xl border border-black/[0.06] bg-white p-5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#F5F5F7] px-2.5 py-0.5 text-xs font-semibold">
                      {exam.courseCode}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        exam.isActive
                          ? "bg-[#34C759]/15 text-[#248A3D]"
                          : "bg-black/10 text-[#6E6E73]"
                      }`}
                    >
                      {exam.isActive ? "Live" : "Hidden"}
                    </span>
                  </div>
                  <p className="mt-2 font-semibold text-[#1D1D1F]">
                    {exam.title}
                  </p>
                  <p className="text-xs text-[#6E6E73]">
                    Week {exam.weekNumber} · {exam.questionCount} Qs ·{" "}
                    {exam.attemptCount} attempts
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    title="Show / Hide Exam"
                    onClick={async () => {
                      await adminToggleExam(exam.id, !exam.isActive);
                      loadOverview();
                    }}
                    className="rounded-full bg-[#F5F5F7] p-2.5 text-[#1D1D1F] hover:bg-black/10"
                  >
                    <Power className="h-4 w-4" />
                  </button>
                  <button
                    title="Delete Exam"
                    onClick={async () => {
                      if (confirm(`Delete ${exam.courseCode} permanently?`)) {
                        await adminDeleteExam(exam.id);
                        loadOverview();
                      }
                    }}
                    className="rounded-full bg-[#FF3B30]/10 p-2.5 text-[#D70015] hover:bg-[#FF3B30]/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: ADD / REMOVE EXPERTS */}
      {activeTab === "experts" && data && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#1D1D1F]">
              Manage Subject Experts ({data.experts.length})
            </h2>
            <button
              onClick={() => setShowExpertForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0077ED]"
            >
              <Plus className="h-4 w-4" />
              {showExpertForm ? "Close Form" : "Add Expert"}
            </button>
          </div>

          {showExpertForm && (
            <form
              onSubmit={handleCreateExpert}
              className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm"
            >
              <h3 className="text-base font-semibold text-[#1D1D1F]">
                Add Verified Expert
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  required
                  value={expertName}
                  onChange={(e) => setExpertName(e.target.value)}
                  placeholder="Full Name"
                  className="rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none"
                />
                <input
                  required
                  value={expertUniversity}
                  onChange={(e) => setExpertUniversity(e.target.value)}
                  placeholder="University (e.g. UDSM)"
                  className="rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none"
                />
                <input
                  required
                  value={expertProgram}
                  onChange={(e) => setExpertProgram(e.target.value)}
                  placeholder="Program (e.g. BSc. Computer Science)"
                  className="rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none"
                />
                <input
                  required
                  value={expertWhatsapp}
                  onChange={(e) => setExpertWhatsapp(e.target.value)}
                  placeholder="WhatsApp (e.g. 255712345678)"
                  className="rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none"
                />
                <select
                  value={expertExamId}
                  onChange={(e) => setExpertExamId(e.target.value)}
                  className="rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none"
                >
                  {data.exams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      Subject: {ex.courseCode} — {ex.title}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={expertYear}
                    onChange={(e) => setExpertYear(Number(e.target.value))}
                    placeholder="Year"
                    className="w-1/2 rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none"
                  />
                  <input
                    type="number"
                    value={expertScore}
                    onChange={(e) => setExpertScore(Number(e.target.value))}
                    placeholder="Score %"
                    className="w-1/2 rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none"
                  />
                </div>
              </div>

              <textarea
                required
                rows={3}
                value={expertBio}
                onChange={(e) => setExpertBio(e.target.value)}
                placeholder="Student Bio (topics they are strong at)..."
                className="mt-3 w-full rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-sm outline-none"
              />

              <button
                type="submit"
                className="mt-4 rounded-full bg-[#34C759] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2EB850]"
              >
                Save Expert
              </button>
            </form>
          )}

          {/* Experts List */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.experts.map((expert) => (
              <div
                key={expert.id}
                className="flex items-start justify-between rounded-3xl border border-black/[0.06] bg-white p-5"
              >
                <div>
                  <p className="font-semibold text-[#1D1D1F]">
                    {expert.fullName} ·{" "}
                    <span className="text-xs font-normal text-[#6E6E73]">
                      {expert.university}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-[#6E6E73]">{expert.bio}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {expert.badges.map((b) => (
                      <span
                        key={b.id}
                        className="inline-flex items-center gap-1 rounded-full bg-[#0071E3]/10 px-2.5 py-0.5 text-xs font-semibold text-[#0071E3]"
                      >
                        <Award className="h-3 w-3" />
                        {b.courseCode} · {b.score}%
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  title="Remove Expert"
                  onClick={async () => {
                    if (confirm(`Remove ${expert.fullName}?`)) {
                      await adminDeleteExpert(expert.id);
                      loadOverview();
                    }
                  }}
                  className="rounded-full bg-[#FF3B30]/10 p-2.5 text-[#D70015] hover:bg-[#FF3B30]/20"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};