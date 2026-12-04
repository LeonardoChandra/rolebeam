import { z } from "zod";

export const applicationStatusSchema = z.enum(["SAVED", "APPLIED", "ASSESSMENT", "INTERVIEW", "OFFER", "REJECTED", "WITHDRAWN"]);

export const createApplicationSchema = z.object({
  company: z.string().trim().min(1).max(150),
  role: z.string().trim().min(1).max(150),
  location: z.string().trim().max(150).optional().nullable(),
  jobUrl: z.string().url().max(2048).optional().nullable(),
  jobDescription: z.string().max(20000).optional().nullable(),
  status: applicationStatusSchema.optional(),
  appliedAt: z.coerce.date().optional().nullable(),
  notes: z.string().max(5000).optional().nullable(),
});

export const updateApplicationSchema = createApplicationSchema.partial().refine((data) => Object.keys(data).length > 0, { message: "At least one field must be provided." });
