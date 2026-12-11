"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Loader2 } from "lucide-react";

import { ResumeAnalysisView } from "./resume-analysis";
import { resumeAnalysisSchema } from "@/lib/ai/resume-analysis-schema";
import type { ResumeAnalysisDetail } from "@/types/resume-analysis";

interface ResumeAnalysisDetailProps {
  analysisId: string;
  resumeId: string;
}

export function ResumeAnalysisDetailClient({ analysisId, resumeId }: ResumeAnalysisDetailProps) {
  const [analysis, setAnalysis] = useState<ResumeAnalysisDetail | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadAnalysis() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/resumes/${resumeId}/analyses/${analysisId}`, {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Failed to retrieve analysis.");
        }

        const parsed = resumeAnalysisSchema.safeParse(result.data.result);

        if (!parsed.success) {
          throw new Error("This saved analysis has an invalid format.");
        }

        const validatedAnalysis: ResumeAnalysisDetail = {
          ...result.data,
          result: parsed.data,
        };

        if (!cancelled) {
          setAnalysis(validatedAnalysis);
        }
      } catch (error) {
        if (!cancelled) {
          setError(error instanceof Error ? error.message : "Something went wrong.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadAnalysis();

    return () => {
      cancelled = true;
    };
  }, [analysisId, resumeId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-gray-200 bg-white p-12">
        <Loader2 className="h-5 w-5 animate-spin text-gray-500" />
        <span className="ml-2 text-sm text-gray-500">Loading analysis...</span>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm text-red-700">{error || "Analysis not found."}</p>

        <Link href={`/dashboard/resumes/${resumeId}/analyses`} className="mt-3 inline-block text-sm font-medium text-red-700 underline">
          Back to analysis history
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/dashboard/resumes/${resumeId}/analyses`} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900">
          <ArrowLeft className="h-4 w-4" />
          Back to Analysis History
        </Link>

        <div className="mt-5">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Resume Analysis</h1>

          <p className="mt-2 text-sm text-gray-500">{analysis.resume.name}</p>

          <div className="mt-2 flex flex-wrap gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" />
              {new Date(analysis.createdAt).toLocaleString()}
            </span>

            <span>Model: {analysis.model}</span>
          </div>
        </div>
      </div>

      <ResumeAnalysisView analysis={analysis.result} />
    </div>
  );
}
