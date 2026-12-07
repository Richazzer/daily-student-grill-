import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Users,
  MessageSquare,
  ArrowLeft,
  Award,
} from "lucide-react";
import { MOCK_WEEKLY_EXAMS } from "../data/mockExams";
import {
  FALLBACK_QUESTIONS,
  MOCK_QUESTIONS_BY_EXAM,
} from "../data/mockQuestions";
import {
  fetchExamQuestions,
  fetchWeeklyExams,
  submitExamAttempt,
} from "../services/api";
import type { SubmitExamResponse } from "../services/api";
import { trackVisit } from "../services/visitTracker";
import type { ExamQuestion, WeeklyExam } from "../types/exam";

type ExamStatus = "active" | "submitted" | "terminated";

export const ExamRoomPage = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();

  const initialExam = useMemo(
    () =>
      MOCK_WEEKLY_EXAMS.find((e) => e.id === examId) || MOCK_WEEKLY_EXAMS[0],
    [examId]
  );

  const [exam, setExam] = useState<WeeklyExam>(initialExam);
  const [questions, setQuestions] = useState<ExamQuestion[]>(
    MOCK_QUESTIONS_BY_EXAM[initialExam.id] || FALLBACK_QUESTIONS
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(
    initialExam.durationMinutes * 60
  );
  const [status, setStatus] = useState<ExamStatus>("active");
  const [terminationReason, setTerminationReason] = useState("");
  const [serverResult, setServerResult] = useState<SubmitExamResponse | null>(
    null
  );

  // Refs keep anti-cheat listeners stable while answers/questions update
  const hasEndedRef = useRef(false);
  const answersRef = useRef<Record<string, number>>({});
  const questionsRef = useRef<ExamQuestion[]>(questions);
  const examIdRef = useRef<string>(exam.id);
  const initialWidthRef = useRef(window.innerWidth);
  const enteredFullscreenRef = useRef(Boolean(document.fullscreenElement));

  useEffect(() => {
    questionsRef.current = questions;
  }, [questions]);

  useEffect(() => {
    examIdRef.current = exam.id;
  }, [exam.id]);

  // Load live exam details & questions from Django
  useEffect(() => {
    if (!examId) return;
    let isMounted = true;

    fetchWeeklyExams()
      .then((list) => {
        if (!isMounted || !Array.isArray(list)) return;
        const found = list.find((e) => e.id === examId);
        if (found) {
          setExam(found);
          examIdRef.current = found.id;
          if (!hasEndedRef.current) {
            setSecondsLeft(found.durationMinutes * 60);
          }
        }
      })
      .catch(() => {});

    fetchExamQuestions(examId)
      .then((qs) => {
        if (isMounted && Array.isArray(qs) && qs.length > 0) {
          setQuestions(qs);
          questionsRef.current = qs;
          setCurrentIndex(0);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [examId]);

  const finishExam = useCallback(
    (nextStatus: Exclude<ExamStatus, "active">, reason = "") => {
      if (hasEndedRef.current) return;
      hasEndedRef.current = true;
      setStatus(nextStatus);
      setTerminationReason(reason);

      const currentExamId = examIdRef.current;
      trackVisit(`/exam/${currentExamId}`, `exam_${nextStatus}`);

      submitExamAttempt(currentExamId, {
        answers: answersRef.current,
        terminated: nextStatus === "terminated",
        termination_reason: reason,
      })
        .then((res) => setServerResult(res))
        .catch(() => {});

      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    },
    []
  );

  // Countdown Timer
  useEffect(() => {
    if (status !== "active") return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          finishExam("submitted");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [status, finishExam]);

  // Strict Anti-Cheat Listeners
  useEffect(() => {
    if (status !== "active") return;

    let armed = false;
    const armTimeout = window.setTimeout(() => {
      armed = true;
      enteredFullscreenRef.current = Boolean(document.fullscreenElement);
      initialWidthRef.current = window.innerWidth;
    }, 500);

    const handleVisibilityChange = () => {
      if (armed && document.visibilityState === "hidden") {
        finishExam(
          "terminated",
          "You switched tabs or minimized the exam screen."
        );
      }
    };

    const handleBlur = () => {
      if (armed) {
        finishExam(
          "terminated",
          "Focus left the exam window (app switch or popup)."
        );
      }
    };

    const handleFullscreenChange = () => {
      if (
        armed &&
        enteredFullscreenRef.current &&
        !document.fullscreenElement
      ) {
        finishExam("terminated", "You exited Fullscreen Mode.");
      }
    };

    const handleResize = () => {
      if (!armed) return;
      // Only monitor width drop (avoids false quit when mobile keyboard opens)
      const widthRatio = window.innerWidth / initialWidthRef.current;
      if (widthRatio < 0.75) {
        finishExam(
          "terminated",
          "Split-screen or sudden window resize detected."
        );
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    window.addEventListener("resize", handleResize);

    return () => {
      window.clearTimeout(armTimeout);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      window.removeEventListener("resize", handleResize);
    };
  }, [status, finishExam]);

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setAnswers((prev) => {
      const next = { ...prev, [questionId]: optionIndex };
      answersRef.current = next;
      return next;
    });
  };

  const localCorrectCount = useMemo(() => {
    return questions.reduce((total, q) => {
      return answers[q.id] === q.correctIndex ? total + 1 : total;
    }, 0);
  }, [questions, answers]);

  const displayedTotal = serverResult
    ? serverResult.total_questions
    : questions.length;
  const displayedCorrect = serverResult
    ? serverResult.correct_count
    : localCorrectCount;
  const displayedPercentage = serverResult
    ? serverResult.score_percentage
    : displayedTotal > 0
      ? Math.round((localCorrectCount / displayedTotal) * 100)
      : 0;

  const passedAsExpert = serverResult
    ? serverResult.unlocked_expert_badge
    : status === "submitted" && displayedPercentage >= 75;

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  if (status !== "active") {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-4 py-10">
        <div className="w-full rounded-3xl border border-black/[0.06] bg-white p-8 shadow-xl">
          {status === "terminated" ? (
            <div className="mb-6 flex items-start gap-3 rounded-2xl bg-[#FF3B30]/10 p-4 text-[#D70015]">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-semibold">
                  Exam Auto-Submitted (Focus Lost)
                </p>
                <p className="mt-0.5 text-xs">{terminationReason}</p>
              </div>
            </div>
          ) : passedAsExpert ? (
            <div className="mb-6 flex items-center gap-3 rounded-2xl bg-[#34C759]/12 p-4 text-[#248A3D]">
              <Award className="h-6 w-6 shrink-0" />
              <div>
                <p className="text-sm font-semibold">
                  Expert Badge Unlocked · {exam.courseCode}
                </p>
                <p className="mt-0.5 text-xs">
                  You scored {displayedPercentage}% cleanly and qualify as a
                  verified expert.
                </p>
              </div>
            </div>
          ) : (
            <div className="mb-6 flex items-center gap-3 rounded-2xl bg-[#F5F5F7] p-4 text-[#1D1D1F]">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0071E3]" />
              <div>
                <p className="text-sm font-semibold">
                  Submitted · Private to You
                </p>
                <p className="mt-0.5 text-xs text-[#6E6E73]">
                  Only you can see this score. Score 75%+ cleanly to unlock an
                  Expert badge.
                </p>
              </div>
            </div>
          )}

          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#86868B]">
              {exam.courseCode} · {exam.title}
            </span>
            <p className="mt-2 text-5xl font-semibold tracking-tight text-[#1D1D1F]">
              {displayedPercentage}%
            </p>
            <p className="mt-1 text-sm text-[#6E6E73]">
              {displayedCorrect} out of {displayedTotal} correct
            </p>
          </div>

          <div className="mt-8 space-y-2.5">
            <button
              onClick={() => navigate("/experts")}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0071E3] py-3 text-sm font-semibold text-white transition hover:bg-[#0077ED]"
            >
              <Users className="h-4 w-4" />
              Check Subject Experts
            </button>
            <button
              onClick={() =>
                navigate(
                  `/community?course=${encodeURIComponent(exam.courseCode)}`
                )
              }
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#F5F5F7] py-3 text-sm font-semibold text-[#1D1D1F] transition hover:bg-black/[0.08]"
            >
              <MessageSquare className="h-4 w-4" />
              Discuss in Community
            </button>
            <button
              onClick={() => navigate("/")}
              className="flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Weekly Grill
            </button>
          </div>
        </div>
      </main>
    );
  }

  const currentQuestion = questions[currentIndex] || questions[0];
  const progressPercent = ((currentIndex + 1) / questions.length) * 100;
  const isUrgent = secondsLeft < 60;

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F7] text-[#1D1D1F]">
      {/* Focus Top Bar */}
      <header className="border-b border-black/[0.06] bg-white/90 px-4 py-4 backdrop-blur-xl sm:px-8">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0071E3]">
              Focus Mode · {exam.courseCode}
            </span>
            <p className="text-sm font-semibold text-[#1D1D1F]">
              Question {currentIndex + 1} of {questions.length}
            </p>
          </div>

          <div
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold ${
              isUrgent
                ? "bg-[#FF3B30]/12 text-[#FF3B30]"
                : "bg-[#F5F5F7] text-[#1D1D1F]"
            }`}
          >
            <Clock className="h-4 w-4" />
            {formatTime(secondsLeft)}
          </div>
        </div>

        {/* Thin Apple Progress Bar */}
        <div className="mx-auto mt-3 h-1.5 max-w-3xl overflow-hidden rounded-full bg-[#F5F5F7]">
          <div
            className="h-full rounded-full bg-[#0071E3] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* Single Question Area */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-8 sm:px-8">
        <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-semibold leading-snug tracking-tight text-[#1D1D1F] sm:text-2xl">
            {currentQuestion.prompt}
          </h2>

          <div className="mt-6 space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = answers[currentQuestion.id] === idx;
              const letter = String.fromCharCode(65 + idx);
              return (
                <button
                  key={letter}
                  onClick={() => handleSelectOption(currentQuestion.id, idx)}
                  className={`flex w-full items-center gap-3.5 rounded-2xl border p-4 text-left text-sm transition sm:text-base ${
                    isSelected
                      ? "border-[#0071E3] bg-[#0071E3]/[0.06] font-medium text-[#1D1D1F] ring-2 ring-[#0071E3]/20"
                      : "border-black/[0.08] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      isSelected
                        ? "bg-[#0071E3] text-white"
                        : "bg-[#F5F5F7] text-[#6E6E73]"
                    }`}
                  >
                    {letter}
                  </span>
                  <span>{option}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Anti-Cheat Reminder */}
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#86868B]">
          <ShieldAlert className="h-3.5 w-3.5 text-[#FF3B30]" />
          Anti-cheat active: Leaving or splitting screen submits immediately.
        </p>
      </main>

      {/* Bottom Controls */}
      <footer className="border-t border-black/[0.06] bg-white px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <button
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 rounded-full bg-[#F5F5F7] px-5 py-2.5 text-sm font-medium text-[#1D1D1F] transition hover:bg-black/[0.08] disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              onClick={() =>
                setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
              }
              className="inline-flex items-center gap-1 rounded-full bg-[#1D1D1F] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-black/85"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={() => finishExam("submitted")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0077ED]"
            >
              Submit Exam
              <CheckCircle2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};