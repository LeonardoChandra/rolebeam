"use client";

import { useRef, useState } from "react";
import { FileUp, FileText, X } from "lucide-react";

interface ResumeUploadProps {
  onUpload: (file: File, name: string) => Promise<void>;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export function ResumeUpload({ onUpload }: ResumeUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];

    setError("");

    if (!selectedFile) {
      return;
    }

    if (selectedFile.type !== "application/pdf" && !selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a PDF file.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("File size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);

    if (!name.trim()) {
      setName(selectedFile.name.replace(/\.pdf$/i, ""));
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!file) {
      setError("Please select a PDF file.");
      return;
    }

    if (!name.trim()) {
      setError("Please enter a resume name.");
      return;
    }

    setLoading(true);

    try {
      await onUpload(file, name.trim());

      setFile(null);
      setName("");

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload resume.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-gray-900">Upload a resume</h2>
        <p className="mt-1 text-sm text-gray-500">Upload a PDF so RoleBeam can extract its text for future analysis.</p>
      </div>

      <label htmlFor="resume-file" className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center transition hover:border-blue-400 hover:bg-blue-50">
        <div className="mb-3 rounded-full bg-blue-100 p-3">
          <FileUp className="h-6 w-6 text-blue-600" />
        </div>

        <span className="text-sm font-semibold text-gray-900">Click to select a PDF</span>

        <span className="mt-1 text-xs text-gray-500">PDF only · Maximum 5 MB</span>

        <input ref={inputRef} id="resume-file" type="file" accept=".pdf,application/pdf" onChange={handleFileChange} className="sr-only" />
      </label>

      {file && (
        <div className="mt-4 flex items-center justify-between rounded-lg border border-gray-200 p-3">
          <div className="flex min-w-0 items-center gap-3">
            <FileText className="h-6 w-6 shrink-0 text-red-600" />

            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-900">{file.name}</p>
              <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Remove selected file"
            onClick={() => {
              setFile(null);
              if (inputRef.current) {
                inputRef.current.value = "";
              }
            }}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-4">
        <label htmlFor="resume-name" className="text-sm font-medium text-gray-700">
          Resume name
        </label>

        <input
          id="resume-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Backend Developer CV"
          maxLength={150}
          required
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-black placeholder:text-gray-400 caret-black outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <button type="submit" disabled={loading || !file} className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
        {loading ? "Uploading and processing..." : "Upload resume"}
      </button>
    </form>
  );
}
