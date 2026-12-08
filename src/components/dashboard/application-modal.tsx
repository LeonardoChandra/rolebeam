"use client";

import { X } from "lucide-react";
import { ApplicationForm } from "./application-form";

import type { Application } from "@/types/application";

interface ApplicationModalProps {
  open: boolean;
  application?: Application | null;
  onClose: () => void;
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
}

export function ApplicationModal({ open, application, onClose, onSubmit }: ApplicationModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="application-modal-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 id="application-modal-title" className="text-lg font-bold text-gray-900">
              {application ? "Edit application" : "Add new application"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">Keep your job search organized.</p>
          </div>

          <button type="button" onClick={onClose} aria-label="Close modal" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <ApplicationForm initialData={application} onSubmit={onSubmit} onCancel={onClose} />
        </div>
      </div>
    </div>
  );
}
