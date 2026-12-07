import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Award,
  MessageCircle,
  MessageSquare,
  GraduationCap,
  X,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { MOCK_EXPERTS } from "../data/mockExperts";
import { fetchExperts } from "../services/api";
import type { SubjectCategory } from "../types/exam";
import type { ExpertProfile } from "../types/expert";

const CATEGORIES: SubjectCategory[] = [
  "All",
  "Computer Science",
  "Mathematics",
  "Economics",
  "Accounting",
];

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const getWhatsAppUrl = (expert: ExpertProfile, courseCode?: string) => {
  const cleanPhone = expert.whatsappNumber.replace(/\D/g, "");
  const firstName = expert.fullName.split(" ")[0];
  const subjectPart = courseCode ? ` in ${courseCode}` : "";
  const text = encodeURIComponent(
    `Hi ${firstName}, I saw your verified expert badge${subjectPart} on Daily_grill. Could you help me with a quick topic?`
  );
  return `https://wa.me/${cleanPhone}?text=${text}`;
};

export const ExpertsPage = () => {
  const navigate = useNavigate();

  const [experts, setExperts] = useState<ExpertProfile[]>(MOCK_EXPERTS);
  const [selectedCategory, setSelectedCategory] =
    useState<SubjectCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedExpert, setSelectedExpert] = useState<ExpertProfile | null>(
    null
  );

  // Load live experts from Django; keep mock experts if backend is offline or empty
  useEffect(() => {
    let isMounted = true;

    fetchExperts()
      .then((data) => {
        if (isMounted && Array.isArray(data) && data.length > 0) {
          setExperts(data);
        }
      })
      .catch(() => {
        // Backend offline — mock data stays active
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Strictly show only experts who passed at least one subject's passMark
  const verifiedExperts = useMemo(() => {
    return experts
      .map((expert) => ({
        ...expert,
        badges: expert.badges.filter((b) => b.score >= b.passMark),
      }))
      .filter((expert) => expert.badges.length > 0);
  }, [experts]);

  const filteredExperts = useMemo(() => {
    return verifiedExperts.filter((expert) => {
      const matchesCategory =
        selectedCategory === "All" ||
        expert.badges.some((badge) => badge.subject === selectedCategory);

      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        expert.fullName.toLowerCase().includes(query) ||
        expert.university.toLowerCase().includes(query) ||
        expert.bio.toLowerCase().includes(query) ||
        expert.badges.some(
          (b) =>
            b.courseCode.toLowerCase().includes(query) ||
            b.subject.toLowerCase().includes(query)
        );

      return matchesCategory && matchesSearch;
    });
  }, [verifiedExperts, selectedCategory, searchQuery]);

  const handleAskInCommunity = (expert: ExpertProfile, courseCode?: string) => {
    setSelectedExpert(null);
    navigate(
      `/community?course=${encodeURIComponent(
        courseCode || ""
      )}&mention=${encodeURIComponent(expert.fullName)}`
    );
  };

  return (
    <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6">
      {/* Header */}
      <section className="mb-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34C759]/12 px-3 py-1 text-xs font-semibold text-[#248A3D]">
            <Sparkles className="h-3.5 w-3.5" />
            Verified by Weekly Exam Scores
          </span>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
            Subject Experts
          </h1>
          <p className="mt-1.5 max-w-xl text-base text-[#6E6E73]">
            Students earn these badges automatically by passing weekly exams
            with 75%+ marks. Reach out in Community or directly on WhatsApp.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86868B]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, UDSM, CS 204..."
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

      {/* Experts Grid */}
      {filteredExperts.length === 0 ? (
        <div className="rounded-3xl border border-black/[0.06] bg-white p-12 text-center">
          <p className="text-base font-medium text-[#1D1D1F]">
            No verified experts found for this filter.
          </p>
          <p className="mt-1 text-sm text-[#6E6E73]">
            Try selecting All or searching another course code.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredExperts.map((expert) => {
            const topBadge = expert.badges[0];
            return (
              <article
                key={expert.id}
                className="flex flex-col justify-between rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)]"
              >
                <div>
                  {/* Profile Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1D1D1F] text-sm font-semibold text-white">
                        {getInitials(expert.fullName)}
                        {expert.isAvailable && (
                          <span
                            title="Available to help"
                            className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#34C759]"
                          />
                        )}
                      </div>

                      <div>
                        <h2 className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
                          {expert.fullName}
                        </h2>
                        <p className="flex items-center gap-1.5 text-xs font-medium text-[#6E6E73]">
                          <GraduationCap className="h-3.5 w-3.5 text-[#86868B]" />
                          {expert.university} · {expert.program} (Yr{" "}
                          {expert.yearOfStudy})
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedExpert(expert)}
                      className="shrink-0 rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-medium text-[#1D1D1F] transition hover:bg-black/[0.08]"
                    >
                      View Bio
                    </button>
                  </div>

                  {/* Earned Expertise Badges */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {expert.badges.map((badge) => (
                      <span
                        key={badge.id}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3]/10 px-3 py-1 text-xs font-semibold text-[#0071E3]"
                      >
                        <Award className="h-3.5 w-3.5" />
                        {badge.courseCode} · {badge.score}%
                      </span>
                    ))}
                  </div>

                  {/* Short Bio */}
                  <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-[#6E6E73]">
                    {expert.bio}
                  </p>
                </div>

                {/* Actions Footer */}
                <div className="mt-6 flex items-center gap-2.5 border-t border-black/[0.05] pt-4">
                  <button
                    onClick={() =>
                      handleAskInCommunity(expert, topBadge?.courseCode)
                    }
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#F5F5F7] py-2.5 text-xs font-semibold text-[#1D1D1F] transition hover:bg-black/[0.08]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Ask in Community
                  </button>

                  {expert.allowWhatsapp && expert.whatsappNumber ? (
                    <a
                      href={getWhatsAppUrl(expert, topBadge?.courseCode)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#34C759] py-2.5 text-xs font-semibold text-white transition hover:bg-[#2EB850] active:scale-[0.98]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  ) : (
                    <span className="flex flex-1 items-center justify-center rounded-full bg-[#F5F5F7] py-2.5 text-xs font-medium text-[#86868B]">
                      Community Only
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Full Expert Bio Modal */}
      {selectedExpert && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-4 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1D1D1F] text-base font-semibold text-white">
                  {getInitials(selectedExpert.fullName)}
                </div>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight text-[#1D1D1F]">
                    {selectedExpert.fullName}
                  </h3>
                  <p className="text-xs font-medium text-[#6E6E73]">
                    {selectedExpert.university} · {selectedExpert.program} ·
                    Year {selectedExpert.yearOfStudy}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedExpert(null)}
                className="rounded-full bg-[#F5F5F7] p-1.5 text-[#6E6E73] transition hover:text-[#1D1D1F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Bio */}
            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#86868B]">
                About &amp; Study Style
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#1D1D1F]">
                {selectedExpert.bio}
              </p>
            </div>

            {/* Verified Badges Breakdown */}
            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#86868B]">
                Earned Subject Expertise
              </h4>
              <div className="mt-2 space-y-2">
                {selectedExpert.badges.map((badge) => (
                  <div
                    key={badge.id}
                    className="flex items-center justify-between rounded-2xl bg-[#F5F5F7] px-4 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#1D1D1F]">
                        {badge.courseCode} · {badge.subject}
                      </p>
                      <p className="text-xs text-[#6E6E73]">
                        Week {badge.weekNumber} · Pass mark {badge.passMark}%
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#34C759]/15 px-2.5 py-1 text-xs font-semibold text-[#248A3D]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {badge.score}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={() => setSelectedExpert(null)}
                className="w-1/3 rounded-full bg-[#F5F5F7] py-3 text-sm font-medium text-[#1D1D1F] transition hover:bg-black/[0.08]"
              >
                Close
              </button>
              {selectedExpert.allowWhatsapp && selectedExpert.whatsappNumber ? (
                <a
                  href={getWhatsAppUrl(
                    selectedExpert,
                    selectedExpert.badges[0]?.courseCode
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-2/3 items-center justify-center gap-2 rounded-full bg-[#34C759] py-3 text-sm font-semibold text-white transition hover:bg-[#2EB850]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Message on WhatsApp
                </a>
              ) : (
                <button
                  onClick={() =>
                    handleAskInCommunity(
                      selectedExpert,
                      selectedExpert.badges[0]?.courseCode
                    )
                  }
                  className="w-2/3 rounded-full bg-[#0071E3] py-3 text-sm font-semibold text-white transition hover:bg-[#0077ED]"
                >
                  Ask in Community
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};