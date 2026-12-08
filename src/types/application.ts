export type ApplicationStatus = "SAVED" | "APPLIED" | "ASSESSMENT" | "INTERVIEW" | "OFFER" | "REJECTED" | "WITHDRAWN";

export interface Application {
  id: string;
  company: string;
  role: string;
  location: string | null;
  jobUrl: string | null;
  jobDescription: string | null;
  status: ApplicationStatus;
  appliedAt: string | null;
  notes: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationSummary {
  total: number;
  applied: number;
  interviews: number;
  offers: number;
  rejected: number;
}

export interface ApplicationResponse {
  data: Application[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: ApplicationSummary;
}
