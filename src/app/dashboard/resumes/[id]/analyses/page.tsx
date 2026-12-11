import { ResumeAnalysisHistory } from "@/components/dashboard/resume-analysis-history";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ResumeAnalysisHistoryPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Analysis History</h1>

        <p className="mt-1 text-sm text-gray-500">Review previous AI analyses of this resume.</p>
      </div>

      <ResumeAnalysisHistory resumeId={id} />
    </div>
  );
}
