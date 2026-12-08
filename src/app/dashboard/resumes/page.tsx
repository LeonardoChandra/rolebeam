import { ResumeClient } from "@/components/dashboard/resume-client";

export default function ResumesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Resumes</h1>

        <p className="mt-1 text-sm text-gray-500">Upload and manage your professional resumes.</p>
      </div>

      <ResumeClient />
    </div>
  );
}
