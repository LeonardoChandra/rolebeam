"use client";

import { Pencil, Trash2, ExternalLink, MoreHorizontal } from "lucide-react";

import type { Application } from "@/types/application";
import { StatusBadge } from "./status-badge";

interface ApplicationTableProps {
  applications: Application[];
  onEdit: (application: Application) => void;
  onDelete: (application: Application) => void;
}

export function ApplicationTable({ applications, onEdit, onDelete }: ApplicationTableProps) {
  if (applications.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
          <MoreHorizontal className="h-6 w-6 text-gray-500" />
        </div>

        <h3 className="mt-4 text-sm font-semibold text-gray-900">No applications found</h3>

        <p className="mt-1 text-sm text-gray-500">Try changing your filters or add a new job application.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] text-left">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">Company</th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">Position</th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">Location</th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">Applied</th>

              <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {applications.map((application) => (
              <tr key={application.id} className="transition hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700">{application.company.charAt(0).toUpperCase()}</div>

                    <div>
                      <p className="font-semibold text-gray-900">{application.company}</p>

                      {application.jobUrl && (
                        <a href={application.jobUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-blue-600 hover:underline">
                          Job posting
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </td>

                <td className="px-6 py-4 text-sm text-gray-700">{application.role}</td>

                <td className="px-6 py-4 text-sm text-gray-500">{application.location || "—"}</td>

                <td className="px-6 py-4">
                  <StatusBadge status={application.status} />
                </td>

                <td className="px-6 py-4 text-sm text-gray-500">{application.appliedAt ? new Date(application.appliedAt).toLocaleDateString() : "—"}</td>

                <td className="px-6 py-4">
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => onEdit(application)} title="Edit application" className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600">
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button type="button" onClick={() => onDelete(application)} title="Delete application" className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
