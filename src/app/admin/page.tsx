"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";
import { formatBytes } from "@/lib/validation";

interface RegistrationRecord {
  _id: string;
  registrationId: string;
  institutionName: string;
  phone: string;
  whatsappNo: string;
  feeAmount: number;
  status: "pending" | "verified" | "rejected";
  createdAt: string;
  paymentScreenshot: {
    url: string;
    originalSizeBytes: number;
    compressedSizeBytes: number;
  };
}

interface Stats {
  total: number;
  pending: number;
  verified: number;
  rejected: number;
  totalSavedBytes: number;
}

export default function AdminDashboardPage() {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const fetchRegistrations = async (adminPass: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/registrations", {
        headers: {
          "x-admin-password": adminPass,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to authenticate.");
      }
      setRegistrations(data.registrations || []);
      setStats(data.stats || null);
      setAuthenticated(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void fetchRegistrations(password);
  };

  const handleUpdateStatus = async (
    registrationId: string,
    status: "pending" | "verified" | "rejected"
  ) => {
    setUpdatingId(registrationId);
    try {
      const res = await fetch("/api/registrations", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": password,
        },
        body: JSON.stringify({ registrationId, status }),
      });
      if (!res.ok) {
        const payload = await res.json();
        throw new Error(payload?.error || "Update failed");
      }
      await fetchRegistrations(password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = registrations.filter((item) => {
    const matchesStatus =
      statusFilter === "all" || item.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.institutionName.toLowerCase().includes(q) ||
      item.registrationId.toLowerCase().includes(q) ||
      item.phone.includes(q) ||
      item.whatsappNo.includes(q);
    return matchesStatus && matchesSearch;
  });

  const exportCsv = () => {
    const headers = [
      "Registration ID",
      "Institution Name",
      "Phone",
      "WhatsApp No",
      "Status",
      "Screenshot URL",
      "Submitted At",
    ];
    const rows = filtered.map((r) => [
      r.registrationId,
      `"${r.institutionName.replace(/"/g, '""')}"`,
      r.phone,
      r.whatsappNo,
      r.status,
      r.paymentScreenshot?.url || "",
      new Date(r.createdAt).toISOString(),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nusa-nasheed-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1A0B05] px-4">
        <div className="w-full max-w-sm rounded-xl border border-[#4A2515] bg-[#261108] p-7">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D6BFA9] hover:text-[#FAF5EC]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Registration
          </Link>

          <h1 className="mt-4 text-xl font-bold text-[#F6E595]">
            Organizer Portal
          </h1>
          <p className="mt-1 text-xs text-[#B89D86]">
            Noorul Ulama 2026-27 · Arabic Nasheed Competition
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-red-500/35 bg-red-950/60 px-3 py-2 text-xs text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="adminPassword"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#D6BFA9]"
              >
                Admin Password
              </label>
              <input
                id="adminPassword"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-lg border border-[#4A2515] bg-[#1A0B05] px-3.5 py-2.5 text-sm text-[#FAF5EC] placeholder:text-[#8E735E] focus:border-[#D95B16] focus:outline-none focus:ring-1 focus:ring-[#D95B16]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D95B16] py-2.5 text-sm font-semibold text-white transition hover:bg-[#C24F11] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1A0B05] px-4 py-8 text-[#FAF5EC] sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#3D1E10] pb-5">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D6BFA9] hover:text-[#FAF5EC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Registration Page
            </Link>
            <h1 className="mt-1.5 text-2xl font-bold text-[#F6E595]">
              Registrations &amp; Payment Verification
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchRegistrations(password)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#4A2515] bg-[#261108] px-3 py-2 text-xs font-medium text-[#FAF5EC] hover:bg-[#31160B]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#D95B16] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#C24F11]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        {stats && (
          <div className="mt-6 grid grid-cols-2 divide-y divide-[#3D1E10] rounded-xl border border-[#4A2515] bg-[#261108] sm:grid-cols-5 sm:divide-x sm:divide-y-0">
            <div className="p-4">
              <p className="text-xs text-[#B89D86]">Total Entries</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-[#FAF5EC]">
                {stats.total}
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs text-[#B89D86]">Pending</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-[#F6E595]">
                {stats.pending}
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs text-[#B89D86]">Verified</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-400">
                {stats.verified}
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs text-[#B89D86]">Rejected</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-red-400">
                {stats.rejected}
              </p>
            </div>
            <div className="col-span-2 p-4 sm:col-span-1">
              <p className="text-xs text-[#B89D86]">Storage Saved</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-[#FAF5EC]">
                {formatBytes(stats.totalSavedBytes)}
              </p>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E735E]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search institution, ID, phone..."
              className="w-full rounded-lg border border-[#4A2515] bg-[#261108] py-2 pl-9 pr-3.5 text-sm text-[#FAF5EC] placeholder:text-[#8E735E] focus:border-[#D95B16] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {["all", "pending", "verified", "rejected"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                  statusFilter === st
                    ? "bg-[#D95B16] text-white"
                    : "border border-[#4A2515] bg-[#261108] text-[#D6BFA9] hover:bg-[#31160B]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="mt-4 overflow-x-auto rounded-xl border border-[#4A2515] bg-[#261108]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#3D1E10] bg-[#1A0B05] text-xs font-semibold uppercase tracking-wider text-[#B89D86]">
              <tr>
                <th className="px-4 py-3">Reg ID</th>
                <th className="px-4 py-3">Institution</th>
                <th className="px-4 py-3">Phone / WhatsApp</th>
                <th className="px-4 py-3">Screenshot</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3D1E10]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-[#B89D86]"
                  >
                    No registrations match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item._id} className="hover:bg-[#2F150A]">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-[#F6E595]">
                      {item.registrationId}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#FAF5EC]">
                        {item.institutionName}
                      </p>
                      <p className="text-xs text-[#B89D86]">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-[#FAF5EC]">
                      <div>{item.phone}</div>
                      <div className="text-[#D6BFA9]">
                        WA: {item.whatsappNo}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {item.paymentScreenshot?.url && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewUrl(item.paymentScreenshot.url)
                            }
                            className="rounded-md border border-[#4A2515] bg-[#1A0B05] px-2.5 py-1 text-xs font-medium text-[#FAF5EC] hover:bg-[#31160B]"
                          >
                            Preview
                          </button>
                          <a
                            href={item.paymentScreenshot.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#B89D86] hover:text-[#FAF5EC]"
                            title="Open in new tab"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          <span className="text-xs text-[#B89D86]">
                            {formatBytes(
                              item.paymentScreenshot.compressedSizeBytes
                            )}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium capitalize ${
                          item.status === "verified"
                            ? "border border-emerald-500/30 bg-emerald-950/50 text-emerald-300"
                            : item.status === "rejected"
                              ? "border border-red-500/30 bg-red-950/50 text-red-300"
                              : "border border-amber-500/30 bg-amber-950/50 text-[#F6E595]"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={updatingId === item.registrationId}
                          onClick={() =>
                            void handleUpdateStatus(
                              item.registrationId,
                              "verified"
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-950/40 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-900/50 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Verify
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === item.registrationId}
                          onClick={() =>
                            void handleUpdateStatus(
                              item.registrationId,
                              "rejected"
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-950/40 px-2.5 py-1 text-xs font-medium text-red-300 hover:bg-red-900/50 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Screenshot Preview Lightbox */}
      {previewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setPreviewUrl(null)}
        >
          <div
            className="max-h-[90vh] max-w-lg overflow-hidden rounded-xl border border-[#4A2515] bg-[#1A0B05] p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Payment proof"
              className="max-h-[82vh] w-auto rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
