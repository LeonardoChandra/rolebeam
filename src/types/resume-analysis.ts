import type { ResumeAnalysis } from "@/lib/ai/resume-analysis-schema";

export interface ResumeAnalysisHistoryItem {
  id: string;
  resumeId: string;
  model: string;
  overallScore: number | null;
  createdAt: string;
}

export interface ResumeAnalysisHistoryResponse {
  data: ResumeAnalysisHistoryItem[];
  resume: {
    id: string;
    name: string;
  };
}

export interface ResumeAnalysisDetail {
  id: string;
  resumeId: string;
  result: ResumeAnalysis;
  model: string;
  createdAt: string;
  resume: {
    name: string;
    originalName: string;
  };
}

export interface ResumeAnalysisDetailResponse {
  data: ResumeAnalysisDetail;
}
