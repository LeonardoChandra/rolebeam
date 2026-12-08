import { BriefcaseBusiness, Send, Users, Trophy, XCircle } from "lucide-react";

import type { ApplicationSummary } from "@/types/application";

interface DashboardStatsProps {
  summary: ApplicationSummary;
}

export function DashboardStats({ summary }: DashboardStatsProps) {
  const stats = [
    {
      label: "Total Applications",
      value: summary.total,
      icon: BriefcaseBusiness,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Applied",
      value: summary.applied,
      icon: Send,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Interviews",
      value: summary.interviews,
      icon: Users,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Offers",
      value: summary.offers,
      icon: Trophy,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Rejected",
      value: summary.rejected,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>

              <div className={`rounded-lg p-2 ${stat.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>

            <p className="mt-4 text-3xl font-bold tracking-tight text-gray-900">{stat.value}</p>
          </div>
        );
      })}
    </div>
  );
}
