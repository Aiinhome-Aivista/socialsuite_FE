import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Plug,
  Send,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  RefreshCw,
  Share2,
} from "lucide-react";
import toast from "react-hot-toast";
import { adminApi } from "../../lib/api";
import AdminLoader from "./AdminLoader";

export default function AdminOverview() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const res = await adminApi.overview();
      setData(res);
    } catch (err: any) {
      toast.error(err.message || "Failed to load overview data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const stats = data?.stats || {};
  const platforms = data?.platform_distribution || {};
  const recentPosts = data?.recent_posts || [];
  const recentUsers = (data?.recent_users || []).filter((u: any) => !u.is_superadmin);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Title & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">System Overview</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Real-time status of registered users, connected channels, and posting activity.
          </p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-neutral-50 active:scale-95 text-neutral-700 text-xs font-semibold border border-neutral-200 shadow-sm transition-all disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin text-indigo-600" : "text-neutral-500"} />
          Refresh Stats
        </button>
      </div>

      {/* Content or Loader */}
      {loading && !data ? (
        <div className="bg-white border border-neutral-200/90 rounded-2xl shadow-xs">
          <AdminLoader
            message="Loading platform statistics..."
            subtext="Fetching live user counts, social channels, and publication records from database"
          />
        </div>
      ) : (
        <>
          {/* 4 Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Users */}
        <div className="p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Total Users</span>
            <div className="h-9 w-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
              <Users size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-neutral-900 tracking-tight">
              {loading ? "..." : stats.total_users ?? 0}
            </span>
            <span className="text-xs text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
              {stats.active_users ?? 0} active
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs">
            <Link to="/admin/users" className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1">
              View all users <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>

        {/* Connected Social Accounts */}
        <div className="p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Connected Accounts</span>
            <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center">
              <Plug size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-neutral-900 tracking-tight">
              {loading ? "..." : stats.total_social_accounts ?? 0}
            </span>
            <span className="text-xs text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
              {stats.active_social_accounts ?? 0} active
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs">
            <Link to="/admin/social-accounts" className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1">
              View accounts <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>

        {/* Published Posts */}
        <div className="p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Published Posts</span>
            <div className="h-9 w-9 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-neutral-900 tracking-tight">
              {loading ? "..." : stats.published_posts ?? 0}
            </span>
            <span className="text-xs text-neutral-500 font-medium">
              out of {stats.total_posts ?? 0} total
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs">
            <Link to="/admin/posts" className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1">
              Post monitor <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>

        {/* Failed / Queue Alerts */}
        <div className="p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Queue & Alerts</span>
            <div className="h-9 w-9 rounded-xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center">
              <Clock size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-3">
            <div>
              <span className="text-2xl font-bold text-amber-600">
                {loading ? "..." : stats.scheduled_posts ?? 0}
              </span>
              <span className="text-xs text-neutral-400 block font-medium">Scheduled</span>
            </div>
            <div className="border-l border-neutral-200 pl-3">
              <span className={`text-2xl font-bold ${stats.failed_posts > 0 ? "text-red-600" : "text-neutral-400"}`}>
                {loading ? "..." : stats.failed_posts ?? 0}
              </span>
              <span className="text-xs text-neutral-400 block font-medium">Failed</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs">
            <Link to="/admin/posts?status=failed" className="text-amber-600 hover:text-amber-700 font-semibold flex items-center gap-1">
              Check failures <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>

      {/* Social Platforms Distribution */}
      <div className="p-6 rounded-2xl bg-white border border-neutral-200/90 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-4 flex items-center gap-2">
          <Share2 size={16} className="text-indigo-600" /> Connected Channels Breakdown
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { key: "facebook", label: "Facebook", bg: "bg-blue-50/70 border-blue-200 text-blue-700" },
            { key: "instagram", label: "Instagram", bg: "bg-pink-50/70 border-pink-200 text-pink-700" },
            { key: "linkedin", label: "LinkedIn", bg: "bg-sky-50/70 border-sky-200 text-sky-700" },
            { key: "x", label: "X (Twitter)", bg: "bg-neutral-100/80 border-neutral-200 text-neutral-800" },
            { key: "youtube", label: "YouTube", bg: "bg-red-50/70 border-red-200 text-red-700" },
            { key: "pinterest", label: "Pinterest", bg: "bg-rose-50/70 border-rose-200 text-rose-700" },
          ].map((item) => (
            <div
              key={item.key}
              className={`p-4 rounded-xl border ${item.bg} flex flex-col justify-between`}
            >
              <span className="text-xs font-semibold">{item.label}</span>
              <span className="text-2xl font-extrabold text-neutral-900 mt-2">
                {platforms[item.key] ?? 0}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Two columns: Recent Posts & Recent Users */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Posts */}
        <div className="p-6 rounded-2xl bg-white border border-neutral-200/90 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-neutral-900">Recent Publications</h3>
            <Link to="/admin/posts" className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold">
              View all →
            </Link>
          </div>
          {recentPosts.length === 0 ? (
            <div className="text-center py-8 text-neutral-400 text-sm">
              No recent posts yet.
            </div>
          ) : (
            <div className="space-y-3">
              {recentPosts.map((post: any) => (
                <div
                  key={post.id}
                  className="p-3.5 rounded-xl bg-neutral-50/80 border border-neutral-200/80 flex items-start justify-between gap-3"
                >
                  <div className="overflow-hidden flex-1">
                    <p className="text-xs font-semibold text-neutral-800 line-clamp-2">
                      {post.body || "<No text body>"}
                    </p>
                    <div className="flex items-center gap-2 mt-2 text-[11px] text-neutral-500 font-medium">
                      <span>By: {post.author_email}</span>
                      <span>•</span>
                      <span>{post.targets?.length || 0} targets</span>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                      post.status === "published"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : post.status === "scheduled"
                        ? "bg-amber-50 text-amber-700 border-amber-200"
                        : post.status === "failed"
                        ? "bg-red-50 text-red-700 border-red-200"
                        : "bg-neutral-100 text-neutral-700 border-neutral-200"
                    }`}
                  >
                    {post.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Registered Users */}
        <div className="p-6 rounded-2xl bg-white border border-neutral-200/90 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-neutral-900">New Registered Users</h3>
            <Link to="/admin/users" className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold">
              View all →
            </Link>
          </div>
          {recentUsers.length === 0 ? (
            <div className="text-center py-8 text-neutral-400 text-sm">
              No users registered yet.
            </div>
          ) : (
            <div className="space-y-3">
              {recentUsers.map((user: any) => (
                <div
                  key={user.id}
                  className="p-3.5 rounded-xl bg-neutral-50/80 border border-neutral-200/80 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                      {user.full_name ? user.full_name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-neutral-900 flex items-center gap-2">
                        {user.full_name || "User"}
                        {user.is_superadmin && (
                          <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.2 rounded border border-indigo-200">
                            Admin
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-neutral-500">{user.email}</div>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      user.is_active
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    }`}
                  >
                    {user.is_active ? "Active" : "Blocked"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
}
