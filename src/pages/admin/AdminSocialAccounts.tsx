import { useState, useEffect } from "react";
import {
  Plug,
  Search,
  RefreshCw,
  Trash2,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  X,
  Share2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import toast from "react-hot-toast";
import { adminApi } from "../../lib/api";
import AdminLoader from "./AdminLoader";

const PLATFORMS = [
  { key: "all", label: "All Platforms" },
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "x", label: "X (Twitter)" },
  { key: "youtube", label: "YouTube" },
  { key: "pinterest", label: "Pinterest" },
];

const STATUSES = [
  { key: "all", label: "All Status" },
  { key: "active", label: "Active" },
  { key: "expired", label: "Expired" },
];

const PAGE_SIZE = 6;

export default function AdminSocialAccounts() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [platformFilter, setPlatformFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [deleteModalAccount, setDeleteModalAccount] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  async function loadAccounts(currentPage = page, plat = platformFilter, stat = statusFilter, query = search) {
    setLoading(true);
    try {
      const skip = (currentPage - 1) * PAGE_SIZE;
      const data = await adminApi.listSocialAccounts({
        platform: plat,
        status: stat,
        search: query,
        limit: PAGE_SIZE,
        skip,
      });
      setAccounts(data.items || []);
      setTotal(data.total || 0);
    } catch (err: any) {
      toast.error(err.message || "Failed to load social accounts");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAccounts(page, platformFilter, statusFilter, search);
  }, [page, platformFilter, statusFilter]);

  function handleFilterChange(plat: string) {
    setPlatformFilter(plat);
    setPage(1);
  }

  function handleStatusChange(stat: string) {
    setStatusFilter(stat);
    setPage(1);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    loadAccounts(1, platformFilter, statusFilter, search);
  }

  async function handleDeleteAccount() {
    if (!deleteModalAccount) return;
    setDeleting(true);
    try {
      await adminApi.deleteSocialAccount(deleteModalAccount.id);
      toast.success("Social channel disconnected and removed.");
      setDeleteModalAccount(null);
      if (accounts.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        loadAccounts(page, platformFilter, statusFilter, search);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to remove social channel");
    } finally {
      setDeleting(false);
    }
  }

  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;
  const startItem = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Connected Social Accounts</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Monitor connected social pages across all users, inspect OAuth token health, and remove expired channels.
          </p>
        </div>

        <button
          onClick={() => loadAccounts(page)}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-neutral-700 text-xs font-semibold shadow-xs transition-colors"
        >
          <RefreshCw size={14} className={loading ? "animate-spin text-indigo-600" : "text-neutral-500"} />
          Refresh
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Platform Pills */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-neutral-200 overflow-x-auto shadow-xs">
            {PLATFORMS.map((p) => (
              <button
                key={p.key}
                onClick={() => handleFilterChange(p.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  platformFilter === p.key
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Status Select */}
          <select
            value={statusFilter}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-neutral-200 text-neutral-700 text-xs font-semibold focus:outline-none focus:border-indigo-600 shadow-xs"
          >
            {STATUSES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={15} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search account name or ID..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 text-xs font-medium focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/10 shadow-xs transition-all"
          />
        </form>
      </div>

      {/* Accounts Grid (6 items per page) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full bg-white border border-neutral-200/90 rounded-2xl shadow-xs">
            <AdminLoader
              message="Fetching connected social accounts from database..."
              subtext="Verifying channel permissions, OAuth tokens, and connection health"
            />
          </div>
        ) : accounts.length === 0 ? (
          <div className="col-span-full p-16 text-center text-neutral-400 bg-white border border-neutral-200 rounded-2xl shadow-xs">
            No connected social accounts found matching the criteria.
          </div>
        ) : (
          accounts.map((acc, idx) => {
            const itemNumber = (page - 1) * PAGE_SIZE + idx + 1;
            return (
              <div
                key={acc.id}
                className="p-5 rounded-2xl bg-white border border-neutral-200/90 hover:border-neutral-300 transition-all flex flex-col justify-between space-y-4 shadow-xs hover:shadow-md"
              >
                <div>
                  {/* Header: Platform Badge, Index & Status */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                        {acc.platform}
                      </span>
                      <span className="text-[10px] font-semibold text-neutral-400 bg-neutral-100 px-1.5 py-0.2 rounded border border-neutral-200">
                        #{itemNumber}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                        acc.status === "active"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-red-50 text-red-700 border-red-200"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${acc.status === "active" ? "bg-emerald-500" : "bg-red-500"}`} />
                      {acc.status}
                    </span>
                  </div>

                  {/* Profile Display */}
                  <div className="flex items-center gap-3">
                    {acc.avatar_url ? (
                      <img
                        src={acc.avatar_url}
                        alt={acc.display_name}
                        className="h-10 w-10 rounded-xl object-cover border border-neutral-200 shrink-0 shadow-xs"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0">
                        {acc.display_name ? acc.display_name.charAt(0).toUpperCase() : acc.platform.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="overflow-hidden">
                      <h4 className="text-sm font-bold text-neutral-900 truncate">
                        {acc.display_name || "Unnamed Channel"}
                      </h4>
                      <p className="text-xs text-neutral-500 font-mono truncate">
                        ID: {acc.external_id}
                      </p>
                    </div>
                  </div>

                  {/* Owner info */}
                  <div className="mt-4 pt-3 border-t border-neutral-100 space-y-1.5 text-xs text-neutral-500">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Owner Account:</span>
                      <span className="text-neutral-900 font-semibold truncate max-w-[160px]">
                        {acc.owner_email}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Token Expires:</span>
                      <span className={acc.token_expires_at ? "text-neutral-700 font-medium" : "text-neutral-400"}>
                        {acc.token_expires_at ? new Date(acc.token_expires_at).toLocaleDateString() : "Long-lived"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Connected On:</span>
                      <span className="text-neutral-600 font-medium">
                        {acc.created_at ? new Date(acc.created_at).toLocaleDateString() : "N/A"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action */}
                <div className="pt-2">
                  <button
                    onClick={() => setDeleteModalAccount(acc)}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-neutral-50 hover:bg-red-50 text-neutral-600 hover:text-red-700 border border-neutral-200 hover:border-red-200 text-xs font-semibold shadow-xs transition-colors"
                  >
                    <Trash2 size={13} />
                    Disconnect & Remove
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Footer */}
      {total > 0 && (
        <div className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs font-medium text-neutral-500">
            Showing <span className="font-bold text-neutral-900">{startItem}</span> to{" "}
            <span className="font-bold text-neutral-900">{endItem}</span> of{" "}
            <span className="font-bold text-neutral-900">{total}</span> total connected accounts
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page <= 1 || loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-semibold shadow-xs disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft size={15} /> Previous
            </button>

            {/* Page number buttons */}
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                if (totalPages > 6 && Math.abs(p - page) > 2 && p !== 1 && p !== totalPages) {
                  if (p === 2 || p === totalPages - 1) {
                    return <span key={p} className="text-neutral-400 text-xs px-1">...</span>;
                  }
                  return null;
                }

                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`h-8 w-8 rounded-xl text-xs font-bold transition-all ${
                      page === p
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page >= totalPages || loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-semibold shadow-xs disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Disconnect Modal */}
      {deleteModalAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-neutral-200 rounded-3xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-4 text-red-600">
              <AlertCircle size={22} />
              <h3 className="text-base font-bold text-neutral-900">Disconnect Channel</h3>
            </div>

            <p className="text-xs text-neutral-600 mb-4 leading-relaxed">
              Are you sure you want to disconnect <strong className="text-neutral-900">{deleteModalAccount.display_name || deleteModalAccount.platform}</strong> (owned by {deleteModalAccount.owner_email})?
              Scheduled posts for this channel will fail unless reconnected.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalAccount(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:bg-neutral-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white shadow-xs transition-colors disabled:opacity-50"
              >
                {deleting ? "Disconnecting..." : "Disconnect Channel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
