interface DashboardHeaderProps {
  title: string;
  description: string;
  userName: string;
}

export function DashboardHeader({ title, description, userName }: DashboardHeaderProps) {
  return (
    <header className="flex flex-col gap-3 border-b border-gray-200 bg-white px-6 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h1>

        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">{userName.charAt(0).toUpperCase()}</div>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900">{userName}</p>
          <p className="text-xs text-gray-500">Personal workspace</p>
        </div>
      </div>
    </header>
  );
}
