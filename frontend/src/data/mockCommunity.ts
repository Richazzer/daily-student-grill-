import type { CommunityPost } from "../types/community";

export const MOCK_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: "post-1",
    authorName: "Baraka Joseph",
    university: "UDSM",
    courseCode: "CS 204",
    subject: "Computer Science",
    title: "Why is binary search O(log n) instead of O(n)?",
    body: "I keep confusing recursion depth with total iterations in binary search. Can someone explain simply?",
    createdAt: "2h ago",
    replies: [
      {
        id: "rep-1",
        authorName: "Amina Hassan",
        university: "UDSM",
        isVerifiedExpert: true,
        expertBadgeLabel: "Expert · CS 204 (94%)",
        content:
          "Because every step cuts the remaining array in half! If you have 1,024 items, it takes at most 10 cuts (2^10 = 1024), not 1,024 steps.",
        createdAt: "1h ago",
      },
    ],
  },
  {
    id: "post-2",
    authorName: "Salma Ally",
    university: "IFM",
    courseCode: "EC 201",
    subject: "Economics",
    title: "Difference between shifting IS vs moving along the IS curve?",
    body: "In CAT past papers from Naps, I always lose marks on whether interest rate shifts IS or moves along it.",
    createdAt: "5h ago",
    replies: [
      {
        id: "rep-2",
        authorName: "Neema John",
        university: "IFM",
        isVerifiedExpert: true,
        expertBadgeLabel: "Expert · EC 201 (86%)",
        content:
          "Interest rate is already on the vertical axis! So a change in interest rate moves ALONG the curve. Fiscal policy (G or T) SHIFTS the whole curve.",
        createdAt: "4h ago",
      },
    ],
  },
];