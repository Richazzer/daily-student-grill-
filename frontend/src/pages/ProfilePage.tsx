import { useState } from "react";
import { Award, CheckCircle2, Lock, MessageCircle, Save } from "lucide-react";

export const ProfilePage = () => {
  const [fullName, setFullName] = useState("Juma Bakari");
  const [university, setUniversity] = useState("UDSM");
  const [program, setProgram] = useState("BSc. Computer Science");
  const [bio, setBio] = useState(
    "Second-year CS student focusing on algorithms and databases. Happy to discuss tough past paper questions."
  );
  const [whatsappNumber, setWhatsappNumber] = useState("255712345678");
  const [allowWhatsapp, setAllowWhatsapp] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  const privateHistory = [
    { id: "h1", course: "MT 102", title: "Calculus & Linear Algebra", score: 84, passed: true, week: 6 },
    { id: "h2", course: "CS 204", title: "Data Structures", score: 58, passed: false, week: 5 },
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-10 sm:px-6">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.05] px-3 py-1 text-xs font-semibold text-[#6E6E73]">
          <Lock className="h-3.5 w-3.5" />
          Private Dashboard
        </span>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
          Your Profile
        </h1>
        <p className="mt-1 text-sm text-[#6E6E73]">
          Low scores stay strictly private here. Only passed Expert badges
          become public if you enable WhatsApp or Community help.
        </p>
      </div>

      {/* Earned Badges */}
      <section className="mb-6 rounded-3xl border border-black/[0.06] bg-white p-6">
        <h2 className="text-sm font-semibold text-[#1D1D1F]">
          Your Earned Expert Badges
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3]/10 px-3.5 py-1.5 text-xs font-semibold text-[#0071E3]">
            <Award className="h-3.5 w-3.5" />
            MT 102 · 84% (Week 6)
          </span>
        </div>
      </section>

      {/* Bio & WhatsApp Settings */}
      <form
        onSubmit={handleSave}
        className="mb-6 rounded-3xl border border-black/[0.06] bg-white p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#1D1D1F]">
            Student Details &amp; Bio
          </h2>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#248A3D]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Saved
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-[#6E6E73]">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2 text-sm outline-none focus:border-[#0071E3] focus:bg-white"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#6E6E73]">
              University
            </label>
            <input
              type="text"
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              className="mt-1 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2 text-sm outline-none focus:border-[#0071E3] focus:bg-white"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#6E6E73]">
              Program
            </label>
            <input
              type="text"
              value={program}
              onChange={(e) => setProgram(e.target.value)}
              className="mt-1 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2 text-sm outline-none focus:border-[#0071E3] focus:bg-white"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#6E6E73]">
              WhatsApp Number (255...)
            </label>
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className="mt-1 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2 text-sm outline-none focus:border-[#0071E3] focus:bg-white"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="text-xs font-medium text-[#6E6E73]">
            Bio (Shown on Experts page when you unlock a badge)
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="mt-1 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2 text-sm outline-none focus:border-[#0071E3] focus:bg-white"
          />
        </div>

        {/* WhatsApp Toggle */}
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#F5F5F7] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="h-4 w-4 text-[#34C759]" />
            <div>
              <p className="text-sm font-medium text-[#1D1D1F]">
                Allow WhatsApp Help Requests
              </p>
              <p className="text-xs text-[#6E6E73]">
                Show a WhatsApp button on your Expert card
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAllowWhatsapp((v) => !v)}
            className={`relative h-7 w-12 rounded-full transition ${
              allowWhatsapp ? "bg-[#34C759]" : "bg-black/20"
            }`}
          >
            <span
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition ${
                allowWhatsapp ? "left-[22px]" : "left-0.5"
              }`}
            />
          </button>
        </div>

        <button
          type="submit"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0071E3] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0077ED]"
        >
          <Save className="h-4 w-4" />
          Save Changes
        </button>
      </form>

      {/* Private Exam History */}
      <section className="rounded-3xl border border-black/[0.06] bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#1D1D1F]">
            Private Exam History
          </h2>
          <span className="text-xs text-[#86868B]">Only visible to you</span>
        </div>

        <div className="mt-4 space-y-2.5">
          {privateHistory.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-2xl bg-[#F5F5F7] px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-[#1D1D1F]">
                  {item.course} · {item.title}
                </p>
                <p className="text-xs text-[#6E6E73]">Week {item.week}</p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  item.passed
                    ? "bg-[#34C759]/15 text-[#248A3D]"
                    : "bg-black/[0.06] text-[#6E6E73]"
                }`}
              >
                {item.score}%
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};