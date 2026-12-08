"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Search, RefreshCw } from "lucide-react";

import { DashboardStats } from "./dashboard-stats";
import { ApplicationTable } from "./application-table";
import { ApplicationModal } from "./application-modal";

import type { Application, ApplicationResponse, ApplicationStatus, ApplicationSummary } from "@/types/application";

const emptySummary: ApplicationSummary = {
  total: 0,
  applied: 0,
  interviews: 0,
  offers: 0,
  rejected: 0,
};

const statuses: ApplicationStatus[] = ["SAVED", "APPLIED", "ASSESSMENT", "INTERVIEW", "OFFER", "REJECTED", "WITHDRAWN"];

export function DashboardClient() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [summary, setSummary] = useState(emptySummary);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState<Application | null>(null);

  const loadApplications = useCallback(
    async (showLoading = true) => {
      if (showLoading) {
        setLoading(true);
        setError("");
      }

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "10",
        });

        if (search) {
          params.set("search", search);
        }

        if (statusFilter) {
          params.set("status", statusFilter);
        }

        const response = await fetch(`/api/applications?${params.toString()}`);

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load applications.");
        }

        const payload = result as ApplicationResponse;

        setApplications(payload.data);
        setSummary(payload.summary);
        setTotal(payload.pagination.total);
        setTotalPages(payload.pagination.totalPages);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    },
    [page, search, statusFilter],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadApplications(false);
    }, 0);

    return () => clearTimeout(timer);
  }, [loadApplications]);

  function openCreateModal() {
    setEditingApplication(null);
    setModalOpen(true);
  }

  function openEditModal(application: Application) {
    setEditingApplication(application);
    setModalOpen(true);
  }

  async function handleSave(data: Record<string, unknown>) {
    const isEditing = Boolean(editingApplication);

    const url = isEditing ? `/api/applications/${editingApplication!.id}` : "/api/applications";

    const response = await fetch(url, {
      method: isEditing ? "PATCH" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to save application.");
    }

    setModalOpen(false);
    setEditingApplication(null);

    if (page !== 1) {
      setPage(1);
    } else {
      await loadApplications();
    }
  }

  async function handleDelete(application: Application) {
    const confirmed = window.confirm(`Are you sure you want to delete your application to ${application.company}?`);

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/applications/${application.id}`, { method: "DELETE" });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete application.");
      }

      // If the current page becomes empty after deletion,
      // go back one page when possible.
      if (applications.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadApplications();
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete application.");
    }
  }

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  function handleStatusChange(value: string) {
    setPage(1);
    setStatusFilter(value);
  }

  return (
    <div className="space-y-8">
      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-900">Your job search</h2>
          <p className="mt-1 text-sm text-gray-500">A summary of your recruitment progress.</p>
        </div>

        <DashboardStats summary={summary} />
      </section>

      {/* Applications */}
      <section>
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Job applications</h2>
            <p className="mt-1 text-sm text-gray-500">Manage and track your opportunities.</p>
          </div>

          <button type="button" onClick={openCreateModal} className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
            <Plus className="h-4 w-4" />
            Add application
          </button>
        </div>

        {/* Search and filters */}
        <div className="mb-4 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row">
          <form onSubmit={handleSearch} className="flex flex-1 gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search company or position..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3 text-sm text-black placeholder:text-gray-400 caret-black outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <button type="submit" className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
              Search
            </button>
          </form>

          <select value={statusFilter} onChange={(event) => handleStatusChange(event.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500">
            <option value="">All statuses</option>

            {statuses.map((status) => (
              <option key={status} value={status}>
                {status.replace("_", " ")}
              </option>
            ))}
          </select>

          <button type="button" onClick={() => void loadApplications()} title="Refresh applications" className="inline-flex items-center justify-center rounded-lg border border-gray-300 p-2.5 text-gray-600 hover:bg-gray-50">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {/* Results count */}
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            {total} application{total === 1 ? "" : "s"} found
          </p>

          {statusFilter && (
            <button type="button" onClick={() => handleStatusChange("")} className="text-sm font-medium text-blue-600 hover:underline">
              Clear filter
            </button>
          )}
        </div>

        {/* Error state */}
        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button type="button" onClick={() => void loadApplications()} className="ml-2 font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <RefreshCw className="mx-auto h-6 w-6 animate-spin text-blue-600" />
            <p className="mt-3 text-sm text-gray-500">Loading your applications...</p>
          </div>
        ) : (
          <ApplicationTable applications={applications} onEdit={openEditModal} onDelete={handleDelete} />
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="mt-5 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Create / edit modal */}
      <ApplicationModal
        open={modalOpen}
        application={editingApplication}
        onClose={() => {
          setModalOpen(false);
          setEditingApplication(null);
        }}
        onSubmit={handleSave}
      />
    </div>
  );
}
