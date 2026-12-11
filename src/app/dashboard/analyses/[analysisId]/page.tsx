import { ResumeAnalysisDetailClient } from "@/components/dashboard/resume-analysis-detail";

interface PageProps {
  params: Promise<{
    analysisId: string;
  }>;

  searchParams: Promise<{
    resumeId?: string;
  }>;
}

export default async function AnalysisDetailPage({ params, searchParams }: PageProps) {
  const { analysisId } = await params;
  const { resumeId } = await searchParams;

  if (!resumeId) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm text-red-700">Missing resume information. Please return to the analysis history.</p>
      </div>
    );
  }

  return <ResumeAnalysisDetailClient analysisId={analysisId} resumeId={resumeId} />;
}
