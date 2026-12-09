import { z } from "zod";

export const resumeAnalysisSchema = z.object({
  overallScore: z.number().int().min(0).max(100),

  summary: z.string(),

  sections: z.object({
    professionalSummary: z.string(),
    workExperience: z.string(),
    education: z.string(),
    skills: z.string(),
    projects: z.string(),
  }),

  strengths: z.array(
    z.object({
      title: z.string(),
      explanation: z.string(),
    }),
  ),

  weaknesses: z.array(
    z.object({
      title: z.string(),
      explanation: z.string(),
      recommendation: z.string(),
    }),
  ),

  skills: z.object({
    technical: z.array(z.string()),
    soft: z.array(z.string()),
  }),

  recommendations: z.array(
    z.object({
      priority: z.enum(["high", "medium", "low"]),
      title: z.string(),
      explanation: z.string(),
      example: z.string(),
    }),
  ),
});

export type ResumeAnalysis = z.infer<typeof resumeAnalysisSchema>;
