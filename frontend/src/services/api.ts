import axios from "axios";
import type { ExamQuestion, SubjectCategory, WeeklyExam } from "../types/exam";
import type { ExpertProfile } from "../types/expert";
import type { CommunityPost, CommunityReply } from "../types/community";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("dg_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- Weekly Exams ---
export const fetchWeeklyExams = async (): Promise<WeeklyExam[]> => {
  const { data } = await apiClient.get<WeeklyExam[]>("/exams/");
  return data;
};

export const fetchExamQuestions = async (
  examId: string
): Promise<ExamQuestion[]> => {
  const { data } = await apiClient.get<ExamQuestion[]>(
    `/exams/${examId}/questions/`
  );
  return data;
};

export interface SubmitExamPayload {
  answers: Record<string, number>;
  terminated: boolean;
  termination_reason?: string;
}

export interface SubmitExamResponse {
  score_percentage: number;
  correct_count: number;
  total_questions: number;
  unlocked_expert_badge: boolean;
  terminated: boolean;
}

export const submitExamAttempt = async (
  examId: string,
  payload: SubmitExamPayload
): Promise<SubmitExamResponse> => {
  const { data } = await apiClient.post<SubmitExamResponse>(
    `/exams/${examId}/submit/`,
    payload
  );
  return data;
};

// --- Subject Experts ---
export const fetchExperts = async (): Promise<ExpertProfile[]> => {
  const { data } = await apiClient.get<ExpertProfile[]>("/experts/");
  return data;
};

// --- Community Q&A ---
export const fetchCommunityPosts = async (): Promise<CommunityPost[]> => {
  const { data } = await apiClient.get<CommunityPost[]>("/community/");
  return data;
};

export const createCommunityPost = async (payload: {
  courseCode: string;
  subject: Exclude<SubjectCategory, "All">;
  title: string;
  body: string;
}): Promise<CommunityPost> => {
  const { data } = await apiClient.post<CommunityPost>("/community/", payload);
  return data;
};

export const createCommunityReply = async (
  postId: string,
  content: string
): Promise<CommunityReply> => {
  const { data } = await apiClient.post<CommunityReply>(
    `/community/${postId}/reply/`,
    { content }
  );
  return data;
};

// --- Profile & Bio ---
export interface UpdateProfilePayload {
  fullName: string;
  university: string;
  program: string;
  bio: string;
  whatsappNumber: string;
  allowWhatsapp: boolean;
}

export const updateStudentProfile = async (
  payload: UpdateProfilePayload
): Promise<UpdateProfilePayload> => {
  const { data } = await apiClient.patch<UpdateProfilePayload>(
    "/profile/",
    payload
  );
  return data;
};

// --- Visitor Tracking ---
export interface VisitPayload {
  path: string;
  event_type: string;
  session_id: string;
  referrer: string;
  screen_width: number;
  screen_height: number;
  timestamp: string;
}

export const sendVisitToBackend = async (payload: VisitPayload): Promise<void> => {
  await apiClient.post("/visits/", payload);
};

// --- Admin Control Center ---
const adminHeaders = () => {
  const token = localStorage.getItem("dg_admin_token") || "";
  return { Authorization: `Bearer ${token}` };
};

export const adminLogin = async (username: string, password: string) => {
  const { data } = await apiClient.post<{ token: string; username: string }>(
    "/admin-panel/login/",
    { username, password }
  );
  return data;
};

export const fetchAdminOverview = async () => {
  const { data } = await apiClient.get("/admin-panel/overview/", {
    headers: adminHeaders(),
  });
  return data;
};

export const adminCreateExam = async (payload: {
  courseCode: string;
  subject: Exclude<SubjectCategory, "All">;
  title: string;
  topicSummary: string;
  weekNumber: number;
  durationMinutes: number;
  passMark: number;
  closesAt: string;
  questions: {
    prompt: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation: string;
  }[];
}) => {
  const { data } = await apiClient.post("/admin-panel/exams/", payload, {
    headers: adminHeaders(),
  });
  return data;
};

export const adminToggleExam = async (examId: string, isActive: boolean) => {
  const { data } = await apiClient.patch(
    `/admin-panel/exams/${examId}/`,
    { isActive },
    { headers: adminHeaders() }
  );
  return data;
};

export const adminDeleteExam = async (examId: string) => {
  await apiClient.delete(`/admin-panel/exams/${examId}/`, {
    headers: adminHeaders(),
  });
};

export const adminCreateExpert = async (payload: {
  examId: string;
  fullName: string;
  university: string;
  program: string;
  yearOfStudy: number;
  bio: string;
  whatsappNumber: string;
  allowWhatsapp: boolean;
  score: number;
}) => {
  const { data } = await apiClient.post("/admin-panel/experts/", payload, {
    headers: adminHeaders(),
  });
  return data;
};

export const adminDeleteExpert = async (expertId: string) => {
  await apiClient.delete(`/admin-panel/experts/${expertId}/`, {
    headers: adminHeaders(),
  });
};