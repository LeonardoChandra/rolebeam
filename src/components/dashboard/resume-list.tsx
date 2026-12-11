"use client";

import { FileText, Trash2 } from "lucide-react";

import type { Resume } from "@/types/resume";

interface ResumeListProps {
  resumes: Resume[];
  analyzingResumeId: string | null;
  onAnalyze: (resumeId: string) => void;
  onViewHistory: (resumeId: string) => void;
  onDelete: (resume: Resume) => void;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ResumeList({ resumes, analyzingResumeId, onAnalyze, onViewHistory, onDelete }: ResumeListProps) {
  if (resumes.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
        <FileText className="mx-auto h-10 w-10 text-gray-400" />

        <h3 className="mt-4 text-sm font-semibold text-gray-900">No resumes uploaded yet</h3>

        <p className="mt-1 text-sm text-gray-500">Upload your first resume to get started.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-200 px-5 py-4">
        <h2 className="font-bold text-gray-900">Your resumes</h2>

        <p className="mt-1 text-sm text-gray-500">
          {resumes.length} resume{resumes.length === 1 ? "" : "s"} uploaded
        </p>
      </div>

      <div className="divide-y divide-gray-100">
        {resumes.map((resume) => (
          <div key={resume.id} className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-gray-50">
            <div className="flex min-w-0 items-center gap-3">
              <div className="rounded-lg bg-red-50 p-3">
                <FileText className="h-6 w-6 text-red-600" />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900">{resume.name}</p>

                <p className="mt-1 truncate text-xs text-gray-500">{resume.originalName}</p>

                <p className="mt-1 text-xs text-gray-400">
                  {formatFileSize(resume.sizeBytes)} · {new Date(resume.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="min-w-0">
              <button
                type="button"
                onClick={() => onAnalyze(resume.id)}
                disabled={analyzingResumeId !== null}
                className="rounded-lg bg-blue-600 mx-4 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {analyzingResumeId === resume.id ? "Analyzing..." : "Analyze with AI"}
              </button>

              <button type="button" onClick={() => onViewHistory(resume.id)} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                Analysis History
              </button>

              <button type="button" onClick={() => onDelete(resume)} aria-label={`Delete ${resume.name}`} title="Delete resume" className="shrink-0 rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
