import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Send,
  Search,
  RefreshCw,
  RotateCw,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  Share2,
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  User,
  Calendar,
  Filter,
} from "lucide-react";
import toast from "react-hot-toast";
import { adminApi } from "../../lib/api";
import AdminLoader from "./AdminLoader";

const STATUS_FILTERS = [
  { key: "all", label: "All Posts" },
  { key: "published", label: "Published" },
  { key: "scheduled", label: "Scheduled" },
  { key: "failed", label: "Failed" },
  { key: "draft", label: "Draft" },
];

const PAGE_SIZE = 5;

export default function AdminPosts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get("status") || "all";
  const initialUserId = searchParams.get("user_id") ? Number(searchParams.get("user_id")) : undefined;

  const [posts, setPosts] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [selectedUserId, setSelectedUserId] = useState<number | undefined>(initialUserId);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Expanded text tracking
  const [expandedTextIds, setExpandedTextIds] = useState<Record<number, boolean>>({});

  // Action states
  const [retryingTargetId, setRetryingTargetId] = useState<number | null>(null);
  const [retryingPostId, setRetryingPostId] = useState<number | null>(null);
  const [deleteModalPost, setDeleteModalPost] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  // Load user directory for the dropdown filter (excluding superadmins)
  useEffect(() => {
    adminApi
      .listUsers({ limit: 100 })
      .then((res) => {
        const filtered = (res.items || []).filter((u: any) => !u.is_superadmin);
        setUsersList(filtered);
      })
      .catch(() => {});
  }, []);

  // Sync if URL search params change
  useEffect(() => {
    const urlUserId = searchParams.get("user_id") ? Number(searchParams.get("user_id")) : undefined;
    if (urlUserId !== selectedUserId) {
      setSelectedUserId(urlUserId);
      setPage(1);
    }
  }, [searchParams]);

  async function loadPosts(
    currentPage = page,
    status = statusFilter,
    userId = selectedUserId,
    query = search
  ) {
    setLoading(true);
    try {
      const skip = (currentPage - 1) * PAGE_SIZE;
      const res = await adminApi.listPosts({
        status,
        user_id: userId,
        search: query,
        limit: PAGE_SIZE,
        skip,
      });
      setPosts(res.items || []);
      setTotal(res.total || 0);
    } catch (err: any) {
      toast.error(err.message || "Failed to load posts");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts(page, statusFilter, selectedUserId, search);
  }, [page, statusFilter, selectedUserId]);

  function handleFilterChange(newStatus: string) {
    setStatusFilter(newStatus);
    setPage(1);
    updateParams(newStatus, selectedUserId);
  }

  function handleUserChange(userId?: number) {
    setSelectedUserId(userId);
    setPage(1);
    updateParams(statusFilter, userId);
  }

  function updateParams(status: string, userId?: number) {
    const next: Record<string, string> = {};
    if (status !== "all") next.status = status;
    if (userId) next.user_id = String(userId);
    setSearchParams(next);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    loadPosts(1, statusFilter, selectedUserId, search);
  }

  function toggleTextExpand(id: number) {
    setExpandedTextIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function handleRetryTarget(targetId: number) {
    setRetryingTargetId(targetId);
    try {
      const res = await adminApi.retryTarget(targetId);
      if (res.status === "published") {
        toast.success("Platform delivered successfully!");
      } else {
        toast.error(`Publishing failed: ${res.error || "Unknown error"}`);
      }
      loadPosts(page, statusFilter, selectedUserId, search);
    } catch (err: any) {
      toast.error(err.message || "Retry attempt failed");
    } finally {
      setRetryingTargetId(null);
    }
  }

  async function handleRetryPost(postId: number) {
    setRetryingPostId(postId);
    try {
      await adminApi.retryPost(postId);
      toast.success("Post retry completed.");
      loadPosts(page, statusFilter, selectedUserId, search);
    } catch (err: any) {
      toast.error(err.message || "Retry attempt failed");
    } finally {
      setRetryingPostId(null);
    }
  }

  async function handleDeletePost() {
    if (!deleteModalPost) return;
    setDeleting(true);
    try {
      await adminApi.deletePost(deleteModalPost.id);
      toast.success("Post removed successfully.");
      setDeleteModalPost(null);
      if (posts.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        loadPosts(page, statusFilter, selectedUserId, search);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete post");
    } finally {
      setDeleting(false);
    }
  }

  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;
  const startItem = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(page * PAGE_SIZE, total);

  const selectedUserObj = usersList.find((u) => u.id === selectedUserId);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Posts & Publishing Queue</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Real-time feed of multi-channel social posts, delivery results, and scheduling queue.
          </p>
        </div>

        <button
          onClick={() => loadPosts(page, statusFilter, selectedUserId, search)}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-neutral-700 text-xs font-semibold shadow-xs transition-colors"
        >
          <RefreshCw size={14} className={loading ? "animate-spin text-indigo-600" : "text-neutral-500"} />
          Refresh
        </button>
      </div>

      {/* Filter Tabs & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Status Pills */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white border border-neutral-200 shrink-0 overflow-x-auto shadow-xs">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => handleFilterChange(f.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  statusFilter === f.key
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* User Filter Dropdown */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white border border-neutral-200 rounded-xl shadow-xs">
            <User size={15} className="text-indigo-600 shrink-0" />
            <select
              value={selectedUserId ? String(selectedUserId) : ""}
              onChange={(e) => handleUserChange(e.target.value ? Number(e.target.value) : undefined)}
              className="bg-transparent text-neutral-800 text-xs font-semibold focus:outline-none max-w-[200px] truncate cursor-pointer"
            >
              <option value="">All Users</option>
              {usersList.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.full_name ? `${u.full_name} (${u.email})` : u.email}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={15} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search post text..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 text-xs font-medium focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/10 shadow-xs transition-all"
          />
        </form>
      </div>

      {/* Active User Filter Alert Banner */}
      {selectedUserId && (
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-indigo-50/80 border border-indigo-200 text-indigo-900 text-xs shadow-xs animate-fade-in">
          <div className="flex items-center gap-2.5">
            <div className="h-6 w-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-[11px]">
              <User size={14} />
            </div>
            <span>
              Showing posts filtered for author:{" "}
              <strong className="font-bold text-neutral-900">
                {selectedUserObj?.full_name ? `${selectedUserObj.full_name} (${selectedUserObj.email})` : selectedUserObj?.email || `User #${selectedUserId}`}
              </strong>
            </span>
          </div>
          <button
            onClick={() => handleUserChange(undefined)}
            className="inline-flex items-center gap-1 font-bold text-indigo-700 hover:text-indigo-900 bg-white px-2.5 py-1 rounded-lg border border-indigo-200 shadow-xs transition-colors"
          >
            <X size={13} /> Clear Filter
          </button>
        </div>
      )}

      {/* Posts List or Loader */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white border border-neutral-200/90 rounded-2xl shadow-xs">
            <AdminLoader
              message="Fetching posts from database..."
              subtext="Loading post history, delivery channels, and scheduled queue"
            />
          </div>
        ) : posts.length === 0 ? (
          <div className="p-16 text-center text-neutral-400 bg-white border border-neutral-200 rounded-2xl shadow-xs">
            No posts found for the selected criteria.
          </div>
        ) : (
          posts.map((post, index) => {
            const isTextExpanded = !!expandedTextIds[post.id];
            const isTextLong = (post.body || "").length > 220;
            const itemNumber = (page - 1) * PAGE_SIZE + index + 1;

            return (
              <div
                key={post.id}
                className="p-5 rounded-2xl bg-white border border-neutral-200/90 hover:border-neutral-300 transition-all shadow-xs space-y-4"
              >
                {/* Post Top Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-100 pb-3.5">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                      {post.author_name ? post.author_name.charAt(0).toUpperCase() : post.author_email.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-neutral-900">
                          {post.author_name || post.author_email}
                        </span>
                        <span className="text-[11px] font-semibold text-neutral-400 bg-neutral-100 px-1.5 py-0.2 rounded border border-neutral-200">
                          #{itemNumber}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-neutral-500">
                        <span>{post.author_email}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Calendar size={12} className="text-neutral-400" />
                          {post.created_at ? new Date(post.created_at).toLocaleString() : "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {post.scheduled_at && (
                      <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200 flex items-center gap-1.5">
                        <Clock size={12} className="text-amber-600" />
                        Scheduled: {new Date(post.scheduled_at).toLocaleString()}
                      </span>
                    )}

                    <span
                      className={`text-xs uppercase font-bold px-3 py-1 rounded-full border flex items-center gap-1.5 ${
                        post.status === "published"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : post.status === "scheduled"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : post.status === "failed"
                          ? "bg-red-50 text-red-700 border-red-200"
                          : "bg-neutral-100 text-neutral-700 border-neutral-200"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          post.status === "published"
                            ? "bg-emerald-500 animate-pulse"
                            : post.status === "failed"
                            ? "bg-red-500"
                            : "bg-amber-500"
                        }`}
                      />
                      {post.status}
                    </span>

                    {post.status === "failed" && (
                      <button
                        onClick={() => handleRetryPost(post.id)}
                        disabled={retryingPostId === post.id}
                        className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold flex items-center gap-1 shadow-xs transition-colors"
                        title="Retry all failed channels"
                      >
                        <RotateCw size={12} className={retryingPostId === post.id ? "animate-spin" : ""} />
                        Retry All
                      </button>
                    )}

                    <button
                      onClick={() => setDeleteModalPost(post)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete post"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Post Content Box */}
                <div className="bg-neutral-50/80 rounded-xl p-4 border border-neutral-200/70 space-y-2">
                  <div className="text-sm text-neutral-800 leading-relaxed font-normal">
                    {post.body ? (
                      <div className="relative">
                        <p className={!isTextExpanded && isTextLong ? "line-clamp-3" : "whitespace-pre-line"}>
                          {post.body}
                        </p>
                        {isTextLong && (
                          <button
                            onClick={() => toggleTextExpand(post.id)}
                            className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-bold mt-2"
                          >
                            {isTextExpanded ? (
                              <>Show Less <ChevronUp size={14} /></>
                            ) : (
                              <>Read Full Post <ChevronDown size={14} /></>
                            )}
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="text-neutral-400 italic">No text content provided</span>
                    )}
                  </div>

                  {/* Media Chips */}
                  {post.media && post.media.length > 0 && (
                    <div className="pt-2 flex items-center gap-2 flex-wrap">
                      {post.media.map((m: any, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1.5 text-xs text-neutral-600 bg-white px-2.5 py-1 rounded-lg border border-neutral-200 font-medium shadow-xs"
                        >
                          <ImageIcon size={13} className="text-indigo-600" />
                          <span>Attachment {idx + 1}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Target Platforms & Delivery */}
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2.5 flex items-center gap-1.5">
                    <Share2 size={13} className="text-indigo-600" /> Delivery Channels & Results:
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {post.targets?.map((target: any) => (
                      <div
                        key={target.id}
                        className="p-3 rounded-xl bg-white border border-neutral-200/90 shadow-xs flex flex-col justify-between"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 overflow-hidden">
                            <span className="text-xs font-bold capitalize text-neutral-900">
                              {target.platform}
                            </span>
                            {target.account_display_name && (
                              <span className="text-[11px] text-neutral-500 font-medium truncate">
                                ({target.account_display_name})
                              </span>
                            )}
                          </div>

                          <span
                            className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border shrink-0 ${
                              target.status === "published"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : target.status === "failed"
                                ? "bg-red-50 text-red-700 border-red-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {target.status}
                          </span>
                        </div>

                        {/* Error snippet if failed */}
                        {target.error && (
                          <div className="mt-2 p-2 rounded-lg bg-red-50 border border-red-200 text-[11px] text-red-700 font-mono break-words leading-tight">
                            {target.error}
                          </div>
                        )}

                        {/* Retry Target Button */}
                        {target.status === "failed" && (
                          <div className="mt-2.5 text-right">
                            <button
                              onClick={() => handleRetryTarget(target.id)}
                              disabled={retryingTargetId === target.id}
                              className="inline-flex items-center gap-1 text-[11px] text-indigo-600 hover:text-indigo-800 font-bold"
                            >
                              <RotateCw size={11} className={retryingTargetId === target.id ? "animate-spin" : ""} />
                              Retry Platform
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Bar */}
      {total > 0 && (
        <div className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs font-medium text-neutral-500">
            Showing <span className="font-bold text-neutral-900">{startItem}</span> to{" "}
            <span className="font-bold text-neutral-900">{endItem}</span> of{" "}
            <span className="font-bold text-neutral-900">{total}</span> total posts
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

      {/* Delete Confirmation Modal */}
      {deleteModalPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-neutral-200 rounded-3xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-4 text-red-600">
              <AlertCircle size={22} />
              <h3 className="text-base font-bold text-neutral-900">Delete Post</h3>
            </div>

            <p className="text-xs text-neutral-600 mb-4 leading-relaxed">
              Are you sure you want to remove post ID <strong className="text-neutral-900">#{deleteModalPost.id}</strong>?
              This will remove all target tracking records from the queue.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalPost(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:bg-neutral-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeletePost}
                disabled={deleting}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white shadow-xs transition-colors disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete Post"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
