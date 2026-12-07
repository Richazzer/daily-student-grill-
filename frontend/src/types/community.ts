import type { SubjectCategory } from "./exam";

export interface CommunityReply {
  id: string;
  authorName: string;
  university: string;
  isVerifiedExpert: boolean;
  expertBadgeLabel?: string;
  content: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  university: string;
  courseCode: string;
  subject: Exclude<SubjectCategory, "All">;
  title: string;
  body: string;
  createdAt: string;
  replies: CommunityReply[];
}