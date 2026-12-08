"use client";

import { useState } from "react";

import type { Application, ApplicationStatus } from "@/types/application";

interface ApplicationFormProps {
  initialData?: Application | null;
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
  onCancel: () => void;
}

const statuses: ApplicationStatus[] = ["SAVED", "APPLIED", "ASSESSMENT", "INTERVIEW", "OFFER", "REJECTED", "WITHDRAWN"];

export function ApplicationForm({ initialData, onSubmit, onCancel }: ApplicationFormProps) {
  const [company, setCompany] = useState(initialData?.company ?? "");
  const [role, setRole] = useState(initialData?.role ?? "");
  const [location, setLocation] = useState(initialData?.location ?? "");
  const [jobUrl, setJobUrl] = useState(initialData?.jobUrl ?? "");
  const [jobDescription, setJobDescription] = useState(initialData?.jobDescription ?? "");
  const [status, setStatus] = useState<ApplicationStatus>(initialData?.status ?? "SAVED");
  const [appliedAt, setAppliedAt] = useState(initialData?.appliedAt ? new Date(initialData.appliedAt).toISOString().slice(0, 10) : "");
  const [notes, setNotes] = useState(initialData?.notes ?? "");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!company.trim() || !role.trim()) {
      setError("Company and position are required.");
      return;
    }

    setLoading(true);

    try {
      await onSubmit({
        company,
        role,
        location: location || null,
        jobUrl: jobUrl || null,
        jobDescription: jobDescription || null,
        status,
        appliedAt: appliedAt ? new Date(`${appliedAt}T12:00:00`).toISOString() : null,
        notes: notes || null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-gray-700">Company *</label>
          <input className={inputClass} value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Google" maxLength={150} required />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700">Job position *</label>
          <input className={inputClass} value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Software Engineer" maxLength={150} required />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-gray-700">Location</label>
          <input className={inputClass} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Singapore" maxLength={150} />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700">Job posting URL</label>
          <input className={inputClass} type="url" value={jobUrl} onChange={(e) => setJobUrl(e.target.value)} placeholder="https://..." maxLength={2048} />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Recruitment status</label>
        <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value as ApplicationStatus)}>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item.replace("_", " ")}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Application date</label>
        <input className={inputClass} type="date" value={appliedAt} onChange={(e) => setAppliedAt(e.target.value)} />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Job description</label>
        <textarea className={inputClass} rows={4} value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the job description here..." maxLength={20000} />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Personal notes</label>
        <textarea className={inputClass} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add notes about this application..." maxLength={5000} />
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
        <button type="button" onClick={onCancel} disabled={loading} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">
          Cancel
        </button>

        <button type="submit" disabled={loading} className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
          {loading ? "Saving..." : initialData ? "Save changes" : "Create application"}
        </button>
      </div>
    </form>
  );
}
