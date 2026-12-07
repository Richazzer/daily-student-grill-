import type { SubjectCategory } from "./exam";

export interface ExpertiseBadge {
  id: string;
  courseCode: string;
  subject: Exclude<SubjectCategory, "All">;
  score: number;
  passMark: number;
  weekNumber: number;
}

export interface ExpertProfile {
  id: string;
  fullName: string;
  university: string;
  program: string;
  yearOfStudy: number;
  bio: string;
  whatsappNumber: string; // e.g. "255712345678"
  allowWhatsapp: boolean;
  isAvailable: boolean;
  badges: ExpertiseBadge[];
}