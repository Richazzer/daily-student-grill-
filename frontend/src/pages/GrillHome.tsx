import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock,
  FileText,
  Search,
  ChevronRight,
  Maximize,
  ShieldAlert,
  BellOff,
  CheckCircle2,
  X,
} from "lucide-react";
import { MOCK_WEEKLY_EXAMS } from "../data/mockExams";
import { fetchWeeklyExams } from "../services/api";
import type { SubjectCategory, WeeklyExam } from "../types/exam";

const CATEGORIES: SubjectCategory[] = [
  "All",
  "Computer Science",
  "Mathematics",
  "Economics",
  "Accounting",
];

export const GrillHome = () => {
  const navigate = useNavigate();

  const [exams, setExams] = useState<WeeklyExam[]>(MOCK_WEEKLY_EXAMS);
  const [selectedCategory, setSelectedCategory] =
    useState<SubjectCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedExam, setSelectedExam] = useState<WeeklyExam | null>(null);

  // Try loading live weekly exams from Django; keep mock exams if offline
  useEffect(() => {
    let isMounted = true;

    fetchWeeklyExams()
      .then((data) => {
        if (isMounted && Array.isArray(data) && data.length > 0) {
          setExams(data);
        }
      })
      .catch(() => {
        // Backend not running yet — mock data remains active
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredExams = useMemo(() => {
    return exams.filter((exam) => {
      const matchesCategory =
        selectedCategory === "All" || exam.subject === selectedCategory;
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        exam.title.toLowerCase().includes(query) ||
        exam.courseCode.toLowerCase().includes(query) ||
        exam.topicSummary.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [exams, selectedCategory, searchQuery]);

  const handleBeginExam = async (exam: WeeklyExam) => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Proceed even if browser blocks fullscreen
    }
    setSelectedExam(null);
    navigate(`/exam/${exam.id}`);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6">
      {/* Hero Header */}
      <section className="mb-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center rounded-full bg-black/[0.05] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
            Week 6 · Active Now
          </span>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
            This Week&apos;s Grill
          </h1>
          <p className="mt-1.5 max-w-xl text-base text-[#6E6E73]">
            Test yourself on weekly topics. Score 75%+ to unlock your Expert
            badge—your misses stay completely private.
          </p>
        </div>

        {/* Minimal Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86868B]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search course or topic..."
            className="w-full rounded-2xl border border-black/[0.08] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1D1D1F] placeholder-[#86868B] outline-none transition focus:border-[#0071E3] focus:ring-4 focus:ring-[#0071E3]/10"
          />
        </div>
      </section>

      {/* Subject Filter Pills */}
      <section className="mb-8 flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-[#1D1D1F] text-white shadow-sm"
                  : "border border-black/[0.06] bg-white text-[#6E6E73] hover:text-[#1D1D1F]"
              }`}
            >
              {category}
            </button>
          );
        })}
      </section>

      {/* Exam Cards Grid */}
      {filteredExams.length === 0 ? (
        <div className="rounded-3xl border border-black/[0.06] bg-white p-12 text-center">
          <p className="text-base font-medium text-[#1D1D1F]">
            No weekly exams match your filter.
          </p>
          <p className="mt-1 text-sm text-[#6E6E73]">
            Try clearing your search or switching subjects.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredExams.map((exam) => (
            <article
              key={exam.id}
              className="group flex flex-col justify-between rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)]"
            >
              <div>
                {/* Top Card Meta */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-semibold text-[#1D1D1F]">
                      {exam.courseCode}
                    </span>
                    <span className="text-xs font-medium text-[#86868B]">
                      {exam.subject}
                    </span>
                  </div>

                  {exam.completed ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#34C759]/12 px-2.5 py-1 text-xs font-medium text-[#248A3D]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Done
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-[#86868B]">
                      Closes {exam.closesAt}
                    </span>
                  )}
                </div>

                {/* Title & Topic */}
                <h2 className="mt-4 text-xl font-semibold tracking-tight text-[#1D1D1F]">
                  {exam.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#6E6E73]">
                  {exam.topicSummary}
                </p>
              </div>

              {/* Card Footer */}
              <div className="mt-6 flex items-center justify-between border-t border-black/[0.05] pt-4">
                <div className="flex items-center gap-4 text-xs font-medium text-[#6E6E73]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#86868B]" />
                    {exam.durationMinutes} mins
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-[#86868B]" />
                    {exam.questionCount} questions
                  </span>
                </div>

                {exam.completed ? (
                  <button
                    disabled
                    className="rounded-full bg-[#F5F5F7] px-4 py-2 text-xs font-semibold text-[#86868B]"
                  >
                    Submitted
                  </button>
                ) : (
                  <button
                    onClick={() => setSelectedExam(exam)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#0071E3] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0077ED] active:scale-[0.98]"
                  >
                    Start Exam
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Pre-Exam Focus Mode Modal */}
      {selectedExam && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-4 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#0071E3]">
                  Focus Mode · {selectedExam.courseCode}
                </span>
                <h3 className="mt-1 text-xl font-semibold tracking-tight text-[#1D1D1F]">
                  {selectedExam.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedExam(null)}
                className="rounded-full bg-[#F5F5F7] p-1.5 text-[#6E6E73] transition hover:text-[#1D1D1F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-sm text-[#6E6E73]">
              You have{" "}
              <strong className="font-medium text-[#1D1D1F]">
                {selectedExam.durationMinutes} minutes
              </strong>{" "}
              for {selectedExam.questionCount} questions. Read carefully before
              starting:
            </p>

            {/* 3 Anti-Cheat Rules */}
            <div className="mt-5 space-y-3 rounded-2xl bg-[#F5F5F7] p-4">
              <div className="flex items-start gap-3">
                <Maximize className="mt-0.5 h-4 w-4 shrink-0 text-[#0071E3]" />
                <p className="text-xs leading-relaxed text-[#1D1D1F]">
                  <strong>Fullscreen stays locked.</strong> Exiting fullscreen
                  automatically ends and submits your exam.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#FF3B30]" />
                <p className="text-xs leading-relaxed text-[#1D1D1F]">
                  <strong>No tab switching or split screen.</strong> Leaving
                  this screen quits the exam immediately.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <BellOff className="mt-0.5 h-4 w-4 shrink-0 text-[#6E6E73]" />
                <p className="text-xs leading-relaxed text-[#1D1D1F]">
                  <strong>Turn on Do Not Disturb</strong> so calls or popups
                  don&apos;t accidentally pull you off the screen.
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={() => setSelectedExam(null)}
                className="w-1/3 rounded-full bg-[#F5F5F7] py-3 text-sm font-medium text-[#1D1D1F] transition hover:bg-black/[0.08]"
              >
                Cancel
              </button>
              <button
                onClick={() => handleBeginExam(selectedExam)}
                className="w-2/3 rounded-full bg-[#0071E3] py-3 text-sm font-semibold text-white transition hover:bg-[#0077ED] active:scale-[0.99]"
              >
                Begin Exam
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};