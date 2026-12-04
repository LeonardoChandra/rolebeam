import { auth, signOut } from "@/auth";
import Link from "next/link";
import { Suspense } from "react";

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50" />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const session = await auth();

  const userName = session?.user?.name || "User";
  const userEmail = session?.user?.email || "";

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-gray-200 bg-white p-6 md:flex">
        {/* Logo */}
        <Link href="/dashboard" className="mb-10 text-2xl font-bold tracking-tight text-blue-600">
          RoleBeam
        </Link>

        {/* Navigation */}
        <nav className="flex-1 space-y-2">
          <Link href="/dashboard" className="flex items-center rounded-lg bg-blue-50 px-4 py-3 text-sm font-medium text-blue-600">
            <span className="mr-3">▦</span>
            Dashboard
          </Link>

          <div className="flex items-center rounded-lg px-4 py-3 text-sm text-gray-400">
            <span className="mr-3">▤</span>
            Applications
          </div>

          <div className="flex items-center rounded-lg px-4 py-3 text-sm text-gray-400">
            <span className="mr-3">✧</span>
            AI Resume
          </div>

          <div className="flex items-center rounded-lg px-4 py-3 text-sm text-gray-400">
            <span className="mr-3">⚙</span>
            Settings
          </div>
        </nav>

        {/* User Information */}
        <div className="border-t border-gray-200 pt-5">
          <p className="truncate text-sm font-semibold text-gray-900">{userName}</p>

          <p className="truncate text-xs text-gray-500">{userEmail}</p>

          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <button type="submit" className="mt-4 w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 transition hover:bg-red-50">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">
        {/* Top Header */}
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-5 md:px-10">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Dashboard</h1>

            <p className="text-sm text-gray-500">Your job search overview</p>
          </div>

          <div className="text-right">
            <p className="text-sm font-medium text-gray-900">{userName}</p>

            <p className="text-xs text-gray-500">{userEmail}</p>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-6 md:p-10">
          {/* Welcome */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Welcome back, {userName}!</h2>

            <p className="mt-2 text-sm text-gray-500">Here&apos;s an overview of your job search progress.</p>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total Applications" value="0" description="All applications" />

            <StatCard title="In Progress" value="0" description="Applications being reviewed" />

            <StatCard title="Interviews" value="0" description="Upcoming or completed" />

            <StatCard title="Offers" value="0" description="Job offers received" />
          </div>

          {/* Recent Applications */}
          <div className="mt-8 rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
              <div>
                <h3 className="font-semibold text-gray-900">Recent Applications</h3>

                <p className="mt-1 text-xs text-gray-500">Keep track of your latest job applications.</p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-2xl text-blue-600">▤</div>

              <h4 className="font-semibold text-gray-900">No applications yet</h4>

              <p className="mt-2 max-w-sm text-sm text-gray-500">Start tracking your job applications to keep your job search organized.</p>

              <button disabled className="mt-6 cursor-not-allowed rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white opacity-50">
                Add your first application
              </button>
            </div>
          </div>

          {/* AI Resume Section */}
          <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50 p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-semibold text-gray-900">Improve your resume with AI</h3>

                <p className="mt-2 text-sm text-gray-600">Get ready to tailor your resume to your next job opportunity.</p>
              </div>

              <button disabled className="cursor-not-allowed self-start rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white opacity-50">
                Coming soon
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, description }: { title: string; value: string; description: string }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6">
      <p className="text-sm font-medium text-gray-500">{title}</p>

      <p className="mt-3 text-3xl font-bold text-gray-900">{value}</p>

      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </div>
  );
}
