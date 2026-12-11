"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays, FileText, Loader2, Trash2 } from "lucide-react";

import type { ResumeAnalysisHistoryItem } from "@/types/resume-analysis";

interface ResumeAnalysisHistoryProps {
  resumeId: string;
}

interface HistoryResponse {
  data: ResumeAnalysisHistoryItem[];
  resume: {
    id: string;
    name: string;
  };
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function ResumeAnalysisHistory({ resumeId }: ResumeAnalysisHistoryProps) {
  const router = useRouter();

  const [analyses, setAnalyses] = useState<ResumeAnalysisHistoryItem[]>([]);

  const [resumeName, setResumeName] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/resumes/${resumeId}/analyses`, { cache: "no-store" });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to load analysis history.");
      }

      const data = result as HistoryResponse;

      setAnalyses(data.data);
      setResumeName(data.resume.name);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [resumeId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadHistory();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadHistory]);

  function toggleSelection(analysisId: string) {
    setSelectedIds((current) => {
      if (current.includes(analysisId)) {
        return current.filter((id) => id !== analysisId);
      }

      if (current.length >= 2) {
        return current;
      }

      return [...current, analysisId];
    });
  }

  function handleCompare() {
    if (selectedIds.length !== 2) return;

    const params = new URLSearchParams({
      resumeId,
      first: selectedIds[0],
      second: selectedIds[1],
    });

    router.push(`/dashboard/analyses/compare?${params.toString()}`);
  }

  async function handleDelete(analysisId: string) {
    const confirmed = window.confirm("Are you sure you want to delete this analysis?");

    if (!confirmed) return;

    try {
      setDeletingId(analysisId);

      const response = await fetch(`/api/resumes/${resumeId}/analyses/${analysisId}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to delete analysis.");
      }

      setAnalyses((current) => current.filter((item) => item.id !== analysisId));

      // Remove deleted analysis from selection.
      setSelectedIds((current) => current.filter((id) => id !== analysisId));
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Failed to delete analysis.");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-gray-200 bg-white p-12">
        <Loader2 className="h-5 w-5 animate-spin text-gray-500" />
        <span className="ml-2 text-sm text-gray-500">Loading analysis history...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm text-red-700">{error}</p>

        <button type="button" onClick={() => void loadHistory()} className="mt-3 text-sm font-medium text-red-700 underline">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link href="/dashboard/resumes" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900">
        <ArrowLeft className="h-4 w-4" />
        Back to Resumes
      </Link>

      <div>
        <h2 className="text-lg font-semibold text-gray-900">{resumeName}</h2>

        <p className="mt-1 text-sm text-gray-500">
          {analyses.length} analysis
          {analyses.length === 1 ? "" : "es"} found
        </p>
      </div>

      {analyses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <FileText className="mx-auto h-10 w-10 text-gray-400" />

          <h3 className="mt-4 font-semibold text-gray-900">No analysis yet</h3>

          <p className="mt-2 text-sm text-gray-500">Analyze this resume to see your results here.</p>

          <Link href="/dashboard/resumes" className="mt-5 inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            Go to Resumes
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Compare Analyses */}
          {analyses.length >= 2 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4">
              <div>
                <p className="font-medium text-gray-900">Compare analyses</p>

                <p className="text-sm text-gray-500">Select two analyses to compare their results.</p>
              </div>

              <button type="button" onClick={handleCompare} disabled={selectedIds.length !== 2} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
                Compare ({selectedIds.length}/2)
              </button>
            </div>
          )}

          {/* Analysis History List */}
          {analyses.map((analysis) => (
            <div key={analysis.id} className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-3">
                  <FileText className="h-5 w-5 text-blue-600" />
                </div>

                <div className="min-w-0">
                  <p className="font-medium text-gray-900">Resume Analysis</p>

                  <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {formatDate(analysis.createdAt)}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">Model: {analysis.model}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                {/* Resume Score */}
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">
                    {analysis.overallScore ?? "—"}
                    {analysis.overallScore !== null && <span className="text-sm font-normal text-gray-500">/100</span>}
                  </p>

                  <p className="text-xs text-gray-500">Resume score</p>
                </div>

                {/* Selection Checkbox */}
                <input
                  type="checkbox"
                  checked={selectedIds.includes(analysis.id)}
                  onChange={() => toggleSelection(analysis.id)}
                  aria-label={`Select analysis from ${formatDate(analysis.createdAt)}`}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />

                {/* View Analysis */}
                <Link href={`/dashboard/analyses/${analysis.id}?resumeId=${resumeId}`} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                  View
                </Link>

                {/* Delete Analysis */}
                <button
                  type="button"
                  onClick={() => void handleDelete(analysis.id)}
                  disabled={deletingId === analysis.id}
                  aria-label="Delete analysis"
                  className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                  {deletingId === analysis.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
