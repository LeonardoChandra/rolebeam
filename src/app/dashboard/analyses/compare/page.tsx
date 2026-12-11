import { ResumeAnalysisComparison } from "@/components/dashboard/resume-analysis-comparison";

interface PageProps {
  searchParams: Promise<{
    resumeId?: string;
    first?: string;
    second?: string;
  }>;
}

export default async function CompareAnalysisPage({ searchParams }: PageProps) {
  const { resumeId, first, second } = await searchParams;

  if (!resumeId || !first || !second || first === second) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm text-red-700">Invalid analysis comparison request.</p>
      </div>
    );
  }

  return <ResumeAnalysisComparison resumeId={resumeId} firstId={first} secondId={second} />;
}
