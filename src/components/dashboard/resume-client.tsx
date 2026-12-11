"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

import { ResumeUpload } from "./resume-upload";
import { ResumeList } from "./resume-list";

import type { Resume, ResumeResponse } from "@/types/resume";

import type { ResumeAnalysis } from "@/lib/ai/resume-analysis-schema";
import { ResumeAnalysisView } from "./resume-analysis";

export function ResumeClient() {
  const router = useRouter();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [analyzingResumeId, setAnalyzingResumeId] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const loadResumes = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
      setError("");
    }

    try {
      const response = await fetch("/api/resumes");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to retrieve resumes.");
      }

      const payload = result as ResumeResponse;
      setResumes(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadResumes(false);
    }, 0);

    return () => clearTimeout(timer);
  }, [loadResumes]);

  async function handleUpload(file: File, name: string) {
    const formData = new FormData();

    formData.append("file", file);
    formData.append("name", name);

    const response = await fetch("/api/resumes", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to upload resume.");
    }

    await loadResumes();
  }

  async function handleAnalyze(resumeId: string) {
    setAnalyzingResumeId(resumeId);
    setAnalysis(null);
    setAnalysisError(null);

    try {
      const response = await fetch(`/api/resumes/${resumeId}/analyze`, {
        method: "POST",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to analyze resume.");
      }

      setAnalysis(result.data);
    } catch (error) {
      setAnalysisError(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setAnalyzingResumeId(null);
    }
  }

  async function handleDelete(resume: Resume) {
    const confirmed = window.confirm(`Are you sure you want to delete "${resume.name}"?`);

    if (!confirmed) {
      return;
    }

    setError("");

    try {
      const response = await fetch(`/api/resumes/${resume.id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete resume.");
      }

      await loadResumes();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete resume.");
    }
  }

  return (
    <div className="space-y-8">
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-900">Upload your resume</h2>

          <p className="mt-1 text-sm text-gray-500">Add your CV to prepare it for future AI-powered analysis.</p>
        </div>

        <ResumeUpload onUpload={handleUpload} />
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Resume library</h2>

            <p className="mt-1 text-sm text-gray-500">Manage the resumes associated with your account.</p>
          </div>

          <button type="button" onClick={() => void loadResumes()} disabled={loading} title="Refresh resumes" className="rounded-lg border border-gray-300 p-2.5 text-gray-600 hover:bg-white disabled:opacity-50">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <RefreshCw className="mx-auto h-6 w-6 animate-spin text-blue-600" />
            <p className="mt-3 text-sm text-gray-500">Loading your resumes...</p>
          </div>
        ) : (
          <ResumeList
            resumes={resumes}
            onDelete={handleDelete}
            onAnalyze={handleAnalyze}
            analyzingResumeId={analyzingResumeId}
            onViewHistory={(resumeId) => {
              router.push(`/dashboard/resumes/${resumeId}/analyses`);
            }}
          />
        )}

        {analysisError && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{analysisError}</p>}

        {analysis && (
          <div className="mt-8">
            <ResumeAnalysisView analysis={analysis} />
          </div>
        )}
      </section>
    </div>
  );
}
