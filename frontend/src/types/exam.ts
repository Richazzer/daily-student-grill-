export type SubjectCategory =
  | "All"
  | "Computer Science"
  | "Mathematics"
  | "Economics"
  | "Accounting";

export interface WeeklyExam {
  id: string;
  courseCode: string;
  subject: Exclude<SubjectCategory, "All">;
  title: string;
  topicSummary: string;
  weekNumber: number;
  durationMinutes: number;
  questionCount: number;
  closesAt: string;
  completed?: boolean;
}