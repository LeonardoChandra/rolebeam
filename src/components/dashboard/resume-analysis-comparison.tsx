"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

import { resumeAnalysisSchema } from "@/lib/ai/resume-analysis-schema";
import type { ResumeAnalysisDetail } from "@/types/resume-analysis";

interface Props {
  resumeId: string;
  firstId: string;
  secondId: string;
}

export function ResumeAnalysisComparison({ resumeId, firstId, secondId }: Props) {
  const [first, setFirst] = useState<ResumeAnalysisDetail | null>(null);

  const [second, setSecond] = useState<ResumeAnalysisDetail | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadComparison() {
      try {
        setLoading(true);
        setError(null);

        const [firstResponse, secondResponse] = await Promise.all([fetch(`/api/resumes/${resumeId}/analyses/${firstId}`, { cache: "no-store" }), fetch(`/api/resumes/${resumeId}/analyses/${secondId}`, { cache: "no-store" })]);

        const [firstResult, secondResult] = await Promise.all([firstResponse.json(), secondResponse.json()]);

        if (!firstResponse.ok || !secondResponse.ok) {
          throw new Error("Unable to retrieve both analyses. Please check your selection.");
        }

        const firstParsed = resumeAnalysisSchema.safeParse(firstResult.data.result);

        const secondParsed = resumeAnalysisSchema.safeParse(secondResult.data.result);

        if (!firstParsed.success || !secondParsed.success) {
          throw new Error("One of the saved analyses has an invalid format.");
        }

        const firstData: ResumeAnalysisDetail = {
          ...firstResult.data,
          result: firstParsed.data,
        };

        const secondData: ResumeAnalysisDetail = {
          ...secondResult.data,
          result: secondParsed.data,
        };

        if (!cancelled) {
          setFirst(firstData);
          setSecond(secondData);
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

    void loadComparison();

    return () => {
      cancelled = true;
    };
  }, [resumeId, firstId, secondId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-gray-200 bg-white p-12">
        <Loader2 className="h-5 w-5 animate-spin text-gray-500" />
        <span className="ml-2 text-sm text-gray-500">Loading comparison...</span>
      </div>
    );
  }

  if (error || !first || !second) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm text-red-700">{error || "Unable to compare these analyses."}</p>
      </div>
    );
  }

  const scoreDifference = second.result.overallScore - first.result.overallScore;

  const scoreLabel = scoreDifference > 0 ? `+${scoreDifference}` : `${scoreDifference}`;

  const sectionLabels = [
    { key: "professionalSummary", label: "Professional Summary" },
    { key: "workExperience", label: "Work Experience" },
    { key: "education", label: "Education" },
    { key: "skills", label: "Skills" },
    { key: "projects", label: "Projects" },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/dashboard/resumes/${resumeId}/analyses`} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900">
          <ArrowLeft className="h-4 w-4" />
          Back to Analysis History
        </Link>

        <h1 className="mt-5 text-2xl font-bold text-gray-900">Compare Analyses</h1>

        <p className="mt-1 text-sm text-gray-500">Review the differences between two saved analyses.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Earlier selected analysis</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{first.result.overallScore}/100</p>
          <p className="mt-1 text-xs text-gray-500">{new Date(first.createdAt).toLocaleDateString()}</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Score difference</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{scoreLabel}</p>
          <p className="mt-1 text-xs text-gray-500">Based on the selected order</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Later selected analysis</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{second.result.overallScore}/100</p>
          <p className="mt-1 text-xs text-gray-500">{new Date(second.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="grid grid-cols-2 border-b border-gray-200">
          <div className="p-4">
            <p className="font-semibold text-gray-900">First selected</p>
            <p className="mt-1 text-xs text-gray-500">{new Date(first.createdAt).toLocaleDateString()}</p>
          </div>

          <div className="border-l border-gray-200 p-4">
            <p className="font-semibold text-gray-900">Second selected</p>
            <p className="mt-1 text-xs text-gray-500">{new Date(second.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        {sectionLabels.map((section) => (
          <div key={section.key} className="grid grid-cols-2 border-b border-gray-200 last:border-b-0">
            <div className="p-4">
              <h3 className="mb-2 text-sm font-semibold text-gray-900">{section.label}</h3>

              <p className="text-sm leading-6 text-gray-600">{first.result.sections[section.key]}</p>
            </div>

            <div className="border-l border-gray-200 p-4">
              <h3 className="mb-2 text-sm font-semibold text-gray-900">{section.label}</h3>

              <p className="text-sm leading-6 text-gray-600">{second.result.sections[section.key]}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href={`/dashboard/analyses/${first.id}?resumeId=${resumeId}`} className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-center text-sm font-medium text-gray-700 hover:bg-gray-50">
          Open First Analysis
        </Link>

        <Link href={`/dashboard/analyses/${second.id}?resumeId=${resumeId}`} className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-center text-sm font-medium text-gray-700 hover:bg-gray-50">
          Open Second Analysis
        </Link>
      </div>
    </div>
  );
}
