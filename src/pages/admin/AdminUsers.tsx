import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Search,
  CheckCircle,
  Ban,
  KeyRound,
  Trash2,
  RefreshCw,
  AlertCircle,
  X,
  Share2,
  FileText,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Calendar,
  ExternalLink,
} from "lucide-react";
import toast from "react-hot-toast";
import { adminApi } from "../../lib/api";
import AdminLoader from "./AdminLoader";

const PAGE_SIZE = 10;

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Modal states
  const [resetModalUser, setResetModalUser] = useState<any>(null);
  const [newPassword, setNewPassword] = useState("");
  const [deleteModalUser, setDeleteModalUser] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState(false);

  async function loadUsers(currentPage = page, query = search) {
    setLoading(true);
    try {
      const skip = (currentPage - 1) * PAGE_SIZE;
      const data = await adminApi.listUsers({
        search: query,
        limit: PAGE_SIZE,
        skip,
      });
      const filteredItems = (data.items || []).filter((u: any) => !u.is_superadmin);
      setUsers(filteredItems);
      setTotal(data.total || 0);
    } catch (err: any) {
      toast.error(err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers(page, search);
  }, [page]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    loadUsers(1, search);
  }

  async function toggleStatus(user: any) {
    const nextStatus = !user.is_active;
    try {
      await adminApi.toggleUserStatus(user.id, nextStatus);
      toast.success(`User ${nextStatus ? "activated" : "blocked"} successfully.`);
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, is_active: nextStatus } : u))
      );
    } catch (err: any) {
      toast.error(err.message || "Could not update user status");
    }
  }

  async function handleResetPassword() {
    if (!resetModalUser || !newPassword || newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    setActionLoading(true);
    try {
      await adminApi.resetUserPassword(resetModalUser.id, newPassword);
      toast.success(`Password reset for ${resetModalUser.email}`);
      setResetModalUser(null);
      setNewPassword("");
    } catch (err: any) {
      toast.error(err.message || "Failed to reset password");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDeleteUser() {
    if (!deleteModalUser) return;
    setActionLoading(true);
    try {
      await adminApi.deleteUser(deleteModalUser.id);
      toast.success("User deleted successfully.");
      setDeleteModalUser(null);
      if (users.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        loadUsers(page, search);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete user");
    } finally {
      setActionLoading(false);
    }
  }

  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;
  const startItem = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">User Management</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Directory of all registered accounts, role administration, security & login controls.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="pl-10 pr-4 py-2 bg-white border border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 text-xs font-medium focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/10 w-64 shadow-xs transition-all"
            />
          </form>

          <button
            onClick={() => loadUsers(page)}
            disabled={loading}
            className="p-2 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-neutral-600 shadow-xs transition-colors"
            title="Refresh List"
          >
            <RefreshCw size={16} className={loading ? "animate-spin text-indigo-600" : ""} />
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50/80 text-xs uppercase tracking-wider text-neutral-500 font-bold">
                <th className="py-3.5 px-6">User Profile</th>
                <th className="py-3.5 px-6">Account Status</th>
                <th className="py-3.5 px-6">Connected Channels</th>
                <th className="py-3.5 px-6">Total Posts</th>
                <th className="py-3.5 px-6">Registered On</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8">
                    <AdminLoader
                      message="Fetching registered users from database..."
                      subtext="Loading user accounts, security roles, and activity records"
                    />
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-neutral-400">
                    No users found matching your search.
                  </td>
                </tr>
              ) : (
                users.map((u, idx) => {
                  const itemIndex = (page - 1) * PAGE_SIZE + idx + 1;
                  return (
                    <tr key={u.id} className="hover:bg-neutral-50/60 transition-colors">
                      {/* User profile */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                            {u.full_name ? u.full_name.charAt(0).toUpperCase() : u.email.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-neutral-900 flex items-center gap-2">
                              {u.full_name || "Unnamed User"}
                              <span className="text-[10px] text-neutral-400 font-normal">#{itemIndex}</span>
                              {u.is_superadmin && (
                                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                                  Superadmin
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-neutral-500 font-medium">{u.email}</div>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                            u.is_active
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-red-50 text-red-700 border-red-200"
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${u.is_active ? "bg-emerald-500" : "bg-red-500"}`} />
                          {u.is_active ? "Active" : "Blocked"}
                        </span>
                      </td>

                      {/* Connected Channels */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-1.5 text-xs text-neutral-700 font-medium">
                          <Share2 size={14} className="text-neutral-400" />
                          <span>{u.accounts_count} accounts</span>
                        </div>
                      </td>

                      {/* Posts Created - Click to view user's posts */}
                      <td className="py-4 px-6">
                        <Link
                          to={`/admin/posts?user_id=${u.id}`}
                          title={`View posts created by ${u.email}`}
                          className="inline-flex items-center gap-1.5 text-xs text-indigo-700 hover:text-indigo-900 font-bold bg-indigo-50/80 hover:bg-indigo-100 px-2.5 py-1 rounded-lg border border-indigo-200 shadow-2xs transition-all"
                        >
                          <FileText size={13} className="text-indigo-600" />
                          <span>{u.posts_count} posts</span>
                        </Link>
                      </td>

                      {/* Joined Date */}
                      <td className="py-4 px-6 text-xs text-neutral-500 font-medium">
                        {u.created_at ? new Date(u.created_at).toLocaleDateString() : "N/A"}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Toggle Active/Block */}
                          <button
                            onClick={() => toggleStatus(u)}
                            title={u.is_active ? "Block User" : "Activate User"}
                            className={`p-1.5 rounded-lg border text-xs transition-colors shadow-xs ${
                              u.is_active
                                ? "bg-white border-neutral-200 text-neutral-600 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200"
                                : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            {u.is_active ? <Ban size={15} /> : <CheckCircle size={15} />}
                          </button>

                          {/* Reset Password */}
                          <button
                            onClick={() => {
                              setResetModalUser(u);
                              setNewPassword("");
                            }}
                            title="Reset Password"
                            className="p-1.5 rounded-lg bg-white border border-neutral-200 text-neutral-600 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 shadow-xs transition-colors"
                          >
                            <KeyRound size={15} />
                          </button>

                          {/* Delete User */}
                          {!u.is_superadmin && (
                            <button
                              onClick={() => setDeleteModalUser(u)}
                              title="Delete User"
                              className="p-1.5 rounded-lg bg-white border border-neutral-200 text-neutral-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 shadow-xs transition-colors"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Footer */}
      {total > 0 && (
        <div className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs font-medium text-neutral-500">
            Showing <span className="font-bold text-neutral-900">{startItem}</span> to{" "}
            <span className="font-bold text-neutral-900">{endItem}</span> of{" "}
            <span className="font-bold text-neutral-900">{total}</span> total users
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

      {/* Modal: Reset Password */}
      {resetModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-neutral-200 rounded-3xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-neutral-900 flex items-center gap-2">
                <KeyRound size={18} className="text-indigo-600" />
                Reset User Password
              </h3>
              <button
                onClick={() => setResetModalUser(null)}
                className="text-neutral-400 hover:text-neutral-600"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-neutral-600 mb-4">
              Enter a new password for <span className="text-neutral-900 font-bold">{resetModalUser.email}</span>.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 text-sm font-medium focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/10"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setResetModalUser(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:bg-neutral-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleResetPassword}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors disabled:opacity-50"
                >
                  {actionLoading ? "Updating..." : "Save Password"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Confirm Delete User */}
      {deleteModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-neutral-200 rounded-3xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-4 text-red-600">
              <AlertCircle size={22} />
              <h3 className="text-base font-bold text-neutral-900">Delete User Account</h3>
            </div>

            <p className="text-xs text-neutral-600 mb-4 leading-relaxed">
              Are you sure you want to permanently delete user{" "}
              <strong className="text-neutral-900">{deleteModalUser.email}</strong>? This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalUser(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:bg-neutral-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white shadow-xs transition-colors disabled:opacity-50"
              >
                {actionLoading ? "Deleting..." : "Permanently Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
