"use client";

import type { ResumeAnalysis } from "@/lib/ai/resume-analysis-schema";

interface ResumeAnalysisProps {
  analysis: ResumeAnalysis;
}

export function ResumeAnalysisView({ analysis }: ResumeAnalysisProps) {
  return (
    <div className="space-y-6">
      {/* Overall score */}
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <p className="text-sm font-medium text-gray-500">Overall Resume Score</p>

        <p className="mt-2 text-4xl font-bold text-gray-900">{analysis.overallScore}/100</p>

        <p className="mt-3 text-sm text-gray-600">{analysis.summary}</p>
      </section>

      {/* Section feedback */}
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Section Feedback</h2>

        <div className="mt-4 space-y-4">
          {Object.entries(analysis.sections).map(([section, feedback]) => (
            <div key={section}>
              <h3 className="font-medium capitalize text-gray-900">{section.replace(/([A-Z])/g, " $1")}</h3>

              <p className="mt-1 text-sm text-gray-600">{feedback}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Strengths */}
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Strengths</h2>

        <div className="mt-4 space-y-4">
          {analysis.strengths.map((item, index) => (
            <div key={index}>
              <h3 className="font-medium text-gray-900">{item.title}</h3>
              <p className="mt-1 text-sm text-gray-600">{item.explanation}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Weaknesses */}
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Areas to Improve</h2>

        <div className="mt-4 space-y-4">
          {analysis.weaknesses.map((item, index) => (
            <div key={index}>
              <h3 className="font-medium text-gray-900">{item.title}</h3>
              <p className="mt-1 text-sm text-gray-600">{item.explanation}</p>
              <p className="mt-2 text-sm text-gray-700">
                <span className="font-medium">Suggestion: </span>
                {item.recommendation}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Skills */}
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Identified Skills</h2>

        <div className="mt-4">
          <h3 className="text-sm font-medium text-gray-700">Technical Skills</h3>

          <div className="mt-2 flex flex-wrap gap-2">
            {analysis.skills.technical.map((skill) => (
              <span key={skill} className="rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <h3 className="text-sm font-medium text-gray-700">Soft Skills</h3>

          <div className="mt-2 flex flex-wrap gap-2">
            {analysis.skills.soft.map((skill) => (
              <span key={skill} className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Recommendations */}
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Recommendations</h2>

        <div className="mt-4 space-y-4">
          {analysis.recommendations.map((item, index) => (
            <div key={index}>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-medium text-gray-900">{item.title}</h3>

                <span className="rounded-full bg-gray-100 px-2 py-1 text-xs capitalize text-gray-600">{item.priority} priority</span>
              </div>

              <p className="mt-1 text-sm text-gray-600">{item.explanation}</p>

              <p className="mt-2 text-sm text-gray-700">
                <span className="font-medium">Example: </span>
                {item.example}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
