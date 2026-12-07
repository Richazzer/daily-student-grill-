import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Award, MessageSquare, Plus, Search, Send, X } from "lucide-react";
import { MOCK_COMMUNITY_POSTS } from "../data/mockCommunity";
import {
  createCommunityPost,
  createCommunityReply,
  fetchCommunityPosts,
} from "../services/api";
import type { CommunityPost } from "../types/community";
import type { SubjectCategory } from "../types/exam";

const CATEGORIES: SubjectCategory[] = [
  "All",
  "Computer Science",
  "Mathematics",
  "Economics",
  "Accounting",
];

export const CommunityPage = () => {
  const [searchParams] = useSearchParams();
  const [posts, setPosts] = useState<CommunityPost[]>(MOCK_COMMUNITY_POSTS);
  const [selectedCategory, setSelectedCategory] =
    useState<SubjectCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const [isComposing, setIsComposing] = useState(false);
  const [newCourse, setNewCourse] = useState("CS 204");
  const [newSubject, setNewSubject] =
    useState<Exclude<SubjectCategory, "All">>("Computer Science");
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");

  useEffect(() => {
    let isMounted = true;
    fetchCommunityPosts()
      .then((data) => {
        if (isMounted && Array.isArray(data) && data.length > 0) {
          setPosts(data);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const courseParam = searchParams.get("course");
    const mentionParam = searchParams.get("mention");

    if (courseParam || mentionParam) {
      if (courseParam) setNewCourse(courseParam);
      if (mentionParam) {
        setNewTitle(`Question for @${mentionParam}`);
        setNewBody(`Hi @${mentionParam}, could you help explain...`);
        setIsComposing(true);
      } else if (courseParam) {
        setSearchQuery(courseParam);
      }
    }
  }, [searchParams]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesCategory =
        selectedCategory === "All" || post.subject === selectedCategory;
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.body.toLowerCase().includes(query) ||
        post.courseCode.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [posts, selectedCategory, searchQuery]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;

    const payload = {
      courseCode: newCourse.trim() || "GENERAL",
      subject: newSubject,
      title: newTitle.trim(),
      body: newBody.trim(),
    };

    try {
      const created = await createCommunityPost(payload);
      setPosts((prev) => [created, ...prev]);
    } catch {
      const localPost: CommunityPost = {
        id: `post-${Date.now()}`,
        authorName: "You (Student)",
        university: "UDSM",
        ...payload,
        createdAt: "Just now",
        replies: [],
      };
      setPosts((prev) => [localPost, ...prev]);
    }

    setNewTitle("");
    setNewBody("");
    setIsComposing(false);
  };

  const handleAddReply = async (postId: string) => {
    const text = (replyDrafts[postId] || "").trim();
    if (!text) return;

    try {
      const createdReply = await createCommunityReply(postId, text);
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? { ...post, replies: [...post.replies, createdReply] }
            : post
        )
      );
    } catch {
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                replies: [
                  ...post.replies,
                  {
                    id: `rep-${Date.now()}`,
                    authorName: "You (Student)",
                    university: "UDSM",
                    isVerifiedExpert: false,
                    content: text,
                    createdAt: "Just now",
                  },
                ],
              }
            : post
        )
      );
    }

    setReplyDrafts((prev) => ({ ...prev, [postId]: "" }));
  };

  return (
    <main className="mx-auto max-w-4xl px-4 pb-24 pt-10 sm:px-6">
      <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.05] px-3 py-1 text-xs font-semibold text-[#6E6E73]">
            <MessageSquare className="h-3.5 w-3.5" />
            Peer Q&amp;A
          </span>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
            Community
          </h1>
          <p className="mt-1.5 text-base text-[#6E6E73]">
            Ask questions on any past paper or topic. Verified subject experts
            carry a blue badge.
          </p>
        </div>

        <button
          onClick={() => setIsComposing(true)}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#0071E3] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0077ED]"
        >
          <Plus className="h-4 w-4" />
          Ask Question
        </button>
      </section>

      <section className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                selectedCategory === category
                  ? "bg-[#1D1D1F] text-white"
                  : "border border-black/[0.06] bg-white text-[#6E6E73] hover:text-[#1D1D1F]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86868B]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions..."
            className="w-full rounded-2xl border border-black/[0.08] bg-white py-2 pl-10 pr-4 text-sm outline-none focus:border-[#0071E3]"
          />
        </div>
      </section>

      <section className="space-y-5">
        {filteredPosts.map((post) => (
          <article
            key={post.id}
            className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)]"
          >
            <div className="flex items-center justify-between text-xs text-[#86868B]">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#F5F5F7] px-2.5 py-1 font-semibold text-[#1D1D1F]">
                  {post.courseCode}
                </span>
                <span className="font-medium text-[#1D1D1F]">
                  {post.authorName}
                </span>
                <span>· {post.university}</span>
              </div>
              <span>{post.createdAt}</span>
            </div>

            <h2 className="mt-3 text-lg font-semibold text-[#1D1D1F]">
              {post.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#6E6E73]">
              {post.body}
            </p>

            {post.replies.length > 0 && (
              <div className="mt-5 space-y-3 border-t border-black/[0.05] pt-4">
                {post.replies.map((reply) => (
                  <div
                    key={reply.id}
                    className="rounded-2xl bg-[#F5F5F7] p-4 text-sm"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#1D1D1F]">
                        {reply.authorName}
                      </span>
                      {reply.isVerifiedExpert && reply.expertBadgeLabel && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0071E3]/10 px-2.5 py-0.5 text-xs font-semibold text-[#0071E3]">
                          <Award className="h-3 w-3" />
                          {reply.expertBadgeLabel}
                        </span>
                      )}
                      <span className="ml-auto text-xs text-[#86868B]">
                        {reply.createdAt}
                      </span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-[#1D1D1F]">
                      {reply.content}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 flex items-center gap-2">
              <input
                type="text"
                value={replyDrafts[post.id] || ""}
                onChange={(e) =>
                  setReplyDrafts((prev) => ({
                    ...prev,
                    [post.id]: e.target.value,
                  }))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddReply(post.id);
                }}
                placeholder="Write a helpful reply..."
                className="flex-1 rounded-full border border-black/[0.08] bg-[#F5F5F7] px-4 py-2 text-sm outline-none focus:border-[#0071E3] focus:bg-white"
              />
              <button
                onClick={() => handleAddReply(post.id)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1D1D1F] text-white transition hover:bg-black/85"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </article>
        ))}
      </section>

      {isComposing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-4 backdrop-blur-sm sm:items-center">
          <form
            onSubmit={handleCreatePost}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#1D1D1F]">
                Ask the Community
              </h3>
              <button
                type="button"
                onClick={() => setIsComposing(false)}
                className="rounded-full bg-[#F5F5F7] p-1.5 text-[#6E6E73]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#6E6E73]">
                  Subject
                </label>
                <select
                  value={newSubject}
                  onChange={(e) =>
                    setNewSubject(
                      e.target.value as Exclude<SubjectCategory, "All">
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3 py-2 text-sm outline-none"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Economics">Economics</option>
                  <option value="Accounting">Accounting</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-[#6E6E73]">
                  Course Code
                </label>
                <input
                  type="text"
                  value={newCourse}
                  onChange={(e) => setNewCourse(e.target.value)}
                  placeholder="e.g. CS 204"
                  className="mt-1 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3 py-2 text-sm outline-none"
                />
              </div>
            </div>

            <div className="mt-3">
              <label className="text-xs font-medium text-[#6E6E73]">
                Question Title
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="What are you stuck on?"
                className="mt-1 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3 py-2 text-sm outline-none focus:border-[#0071E3] focus:bg-white"
              />
            </div>

            <div className="mt-3">
              <label className="text-xs font-medium text-[#6E6E73]">
                Details
              </label>
              <textarea
                rows={4}
                required
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                placeholder="Explain the topic or paste the question..."
                className="mt-1 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3 py-2 text-sm outline-none focus:border-[#0071E3] focus:bg-white"
              />
            </div>

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setIsComposing(false)}
                className="w-1/3 rounded-full bg-[#F5F5F7] py-2.5 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-2/3 rounded-full bg-[#0071E3] py-2.5 text-sm font-semibold text-white hover:bg-[#0077ED]"
              >
                Post Question
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
};