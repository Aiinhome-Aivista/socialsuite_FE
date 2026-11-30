import { useEffect, useMemo, useRef, useState } from "react";
import {
  X,
  Users,
  Eye,
  Heart,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  Image as ImageIcon,
  Link2,
  Loader2,
  FileText,
  MousePointerClick,
  LineChart as LineChartIcon,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface PostItem {
  id: number;
  target_id: number;
  body: string;
  has_media: boolean;
  has_link: boolean;
  link?: string | null;
  published_at?: string | null;
  followers: number;
  impressions: number;
  likes: number;
  comments?: number;
  shares?: number;
  metrics_source?: string;
}

interface ComparisonData {
  latest_post_id?: number | null;
  previous_post_id?: number | null;
  likes_delta: number;
  impressions_delta: number;
  followers_delta: number;
  likes_pct?: number | null;
  impressions_pct?: number | null;
  trend: "up" | "down" | "flat" | "baseline";
}

interface BreakdownData {
  account: {
    account_id: number;
    platform: string;
    display_name: string;
    avatar_url?: string;
    followers: number;
    likes: number;
    impressions: number;
  };
  posts: PostItem[];
  suggestions: {
    overview: string;
    comparison: ComparisonData | null;
    recommendations: {
      followers: string;
      impressions: string;
      likes: string;
      traffic: string;
    };
    next_post_checklist: string[];
    generated_by?: string;
  };
}

interface Props {
  open: boolean;
  account: any | null;
  data: BreakdownData | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
}

function stripEmojis(text: string): string {
  if (!text) return "";
  return text
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[\uFE0E\uFE0F\u200D]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function PostCaption({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const textRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el || expanded) return;
    setCanExpand(el.scrollHeight > el.clientHeight + 1);
  }, [text, expanded]);

  if (!text) {
    return (
      <p className="text-sm text-gray-400 italic mb-3">No caption text</p>
    );
  }

  return (
    <div className="mb-3">
      <p
        ref={textRef}
        className={`text-sm text-gray-800 whitespace-pre-line ${
          expanded ? "" : "line-clamp-4"
        }`}
      >
        {text}
      </p>
      {(canExpand || expanded) && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          {expanded ? "See less" : "See more"}
        </button>
      )}
    </div>
  );
}

function DeltaPill({ label, delta, pct }: { label: string; delta: number; pct?: number | null }) {
  const isUp = delta > 0;
  const isDown = delta < 0;
  const Icon = isUp ? TrendingUp : isDown ? TrendingDown : Minus;
  const color = isUp
    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
    : isDown
    ? "bg-rose-50 text-rose-700 border-rose-200"
    : "bg-gray-50 text-gray-600 border-gray-200";

  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${color}`}>
      <Icon className="w-3.5 h-3.5" />
      <span>{label}:</span>
      <span>{delta >= 0 ? `+${delta.toLocaleString()}` : delta.toLocaleString()}</span>
      {pct !== null && pct !== undefined && (
        <span className="opacity-75">({pct >= 0 ? `+${pct}%` : `${pct}%`})</span>
      )}
    </div>
  );
}

export default function AccountBreakdownDrawer({
  open,
  account,
  data,
  loading,
  error,
  onClose,
  onRetry,
}: Props) {
  const [range, setRange] = useState<"7d" | "all">("7d");
  const [visibleSeries, setVisibleSeries] = useState({
    views: true,
    likes: true,
    followers: true,
  });

  useEffect(() => {
    if (!open) return;
    setRange("7d");
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const allPosts = data?.posts || [];

  const filteredPosts = useMemo(() => {
    if (range === "all") return allPosts;
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return allPosts.filter((p) => {
      if (!p.published_at) return false;
      const ts = new Date(p.published_at).getTime();
      return !Number.isNaN(ts) && ts >= cutoff;
    });
  }, [allPosts, range]);

  const chartData = useMemo(() => {
    return [...filteredPosts]
      .reverse()
      .map((p, idx) => ({
        name: p.published_at
          ? new Date(p.published_at).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })
          : `Post ${idx + 1}`,
        views: p.impressions || 0,
        likes: p.likes || 0,
        followers: p.followers || 0,
      }));
  }, [filteredPosts]);

  if (!open || !account) return null;

  const acc = data?.account || account;
  const suggestions = data?.suggestions;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Right-side Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`${acc.display_name} breakdown`}
        className="relative z-10 w-full max-w-2xl bg-white h-full shadow-2xl border-l border-indigo-100 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-indigo-50/60 via-white to-blue-50/40 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-gray-900">{stripEmojis(acc.display_name)}</h2>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 capitalize">
                {acc.platform}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Post-level performance &amp; next-post optimization overview
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Account Summary Bar */}
        <div className="grid grid-cols-3 gap-3 px-6 py-4 bg-gray-50/70 border-b border-gray-100">
          <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <Users className="w-3.5 h-3.5 text-blue-600" />
              Followers
            </div>
            <div className="text-lg font-bold text-gray-900 mt-1">
              {(acc.followers || 0).toLocaleString()}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <Eye className="w-3.5 h-3.5 text-amber-600" />
              Views / Impressions
            </div>
            <div className="text-lg font-bold text-gray-900 mt-1">
              {(acc.impressions || 0).toLocaleString()}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <Heart className="w-3.5 h-3.5 text-pink-600" />
              Likes
            </div>
            <div className="text-lg font-bold text-gray-900 mt-1">
              {(acc.likes || 0).toLocaleString()}
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {loading && (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              <p className="text-sm font-medium">Analyzing posts and generating suggestions...</p>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700 flex items-center justify-between gap-4">
              <span>{error}</span>
              <button
                onClick={onRetry}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && data && (
            <>
              {/* Range Filter Bar */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Post Window
                </span>
                <div className="inline-flex rounded-xl bg-gray-100 p-1">
                  <button
                    type="button"
                    onClick={() => setRange("7d")}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      range === "7d"
                        ? "bg-white text-indigo-700 shadow-xs"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    Last 7 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => setRange("all")}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      range === "all"
                        ? "bg-white text-indigo-700 shadow-xs"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    All Posts ({allPosts.length})
                  </button>
                </div>
              </div>

              {/* Line Chart: Views, Likes & Followers per Post */}
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                      <LineChartIcon className="w-4 h-4 text-indigo-600" />
                      Performance Trend
                    </h3>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Views, post likes &amp; followers ({range === "7d" ? "Last 7 days" : "All time"})
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { key: "views" as const, label: "Views", color: "#d97706", dot: "bg-amber-500" },
                      { key: "likes" as const, label: "Likes", color: "#db2777", dot: "bg-pink-600" },
                      { key: "followers" as const, label: "Followers", color: "#2563eb", dot: "bg-blue-600" },
                    ].map((s) => {
                      const active = visibleSeries[s.key];
                      return (
                        <button
                          key={s.key}
                          type="button"
                          onClick={() =>
                            setVisibleSeries((prev) => ({ ...prev, [s.key]: !prev[s.key] }))
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                            active
                              ? "bg-white border-gray-200 text-gray-700 shadow-2xs"
                              : "bg-gray-50 border-transparent text-gray-400 opacity-60"
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {chartData.length === 0 ? (
                  <div className="h-44 flex flex-col items-center justify-center text-center text-xs text-gray-400 gap-2">
                    <p>No posts found in the last 7 days.</p>
                    {allPosts.length > 0 && range === "7d" && (
                      <button
                        type="button"
                        onClick={() => setRange("all")}
                        className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100"
                      >
                        Show all {allPosts.length} posts
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
                          <defs>
                            <linearGradient id="gradViews" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.22} />
                              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="gradLikes" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#ec4899" stopOpacity={0.22} />
                              <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="gradFollowers" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.22} />
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            padding={{ left: 20, right: 20 }}
                            tick={{ fontSize: 11, fill: "#94a3b8" }}
                            dy={6}
                          />
                          <YAxis
                            yAxisId="left"
                            axisLine={false}
                            tickLine={false}
                            allowDecimals={false}
                            tick={{ fontSize: 11, fill: "#94a3b8" }}
                            width={36}
                          />
                          <YAxis
                            yAxisId="right"
                            orientation="right"
                            axisLine={false}
                            tickLine={false}
                            allowDecimals={false}
                            tick={{ fontSize: 11, fill: "#94a3b8" }}
                            width={36}
                          />
                          <Tooltip
                            content={({ active, payload, label }) => {
                              if (!active || !payload?.length) return null;
                              return (
                                <div className="rounded-xl bg-gray-900/95 text-white px-3.5 py-2.5 shadow-lg border border-gray-800 text-xs space-y-1">
                                  <div className="font-semibold text-gray-200 pb-1 border-b border-gray-700/70">
                                    {label}
                                  </div>
                                  {payload.map((entry: any) => (
                                    <div key={entry.dataKey} className="flex items-center justify-between gap-4">
                                      <span className="flex items-center gap-1.5 text-gray-300">
                                        <span
                                          className="w-2 h-2 rounded-full"
                                          style={{ backgroundColor: entry.color }}
                                        />
                                        {entry.name}
                                      </span>
                                      <span className="font-bold text-white">
                                        {Number(entry.value || 0).toLocaleString()}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              );
                            }}
                          />
                          {visibleSeries.views && (
                            <Area
                              yAxisId="left"
                              type="monotone"
                              dataKey="views"
                              name="Views / Impressions"
                              stroke="#d97706"
                              strokeWidth={2.5}
                              fill="url(#gradViews)"
                              dot={{ r: 3.5, fill: "#ffffff", stroke: "#d97706", strokeWidth: 2 }}
                              activeDot={{ r: 5.5, fill: "#d97706", stroke: "#ffffff", strokeWidth: 2 }}
                            />
                          )}
                          {visibleSeries.likes && (
                            <Area
                              yAxisId="right"
                              type="monotone"
                              dataKey="likes"
                              name="Post Likes"
                              stroke="#db2777"
                              strokeWidth={2.5}
                              fill="url(#gradLikes)"
                              dot={{ r: 3.5, fill: "#ffffff", stroke: "#db2777", strokeWidth: 2 }}
                              activeDot={{ r: 5.5, fill: "#db2777", stroke: "#ffffff", strokeWidth: 2 }}
                            />
                          )}
                          {visibleSeries.followers && (
                            <Area
                              yAxisId="right"
                              type="monotone"
                              dataKey="followers"
                              name="Followers"
                              stroke="#2563eb"
                              strokeWidth={2.5}
                              fill="url(#gradFollowers)"
                              dot={{ r: 3.5, fill: "#ffffff", stroke: "#2563eb", strokeWidth: 2 }}
                              activeDot={{ r: 5.5, fill: "#2563eb", stroke: "#ffffff", strokeWidth: 2 }}
                            />
                          )}
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    {chartData.every((d) => d.views === 0 && d.likes === 0) && (
                      <p className="mt-2 text-[11px] text-gray-400 text-center">
                        Per-post views and likes will appear as live post metrics are synced.
                      </p>
                    )}
                  </>
                )}
              </section>

              {/* Suggestion Overview */}
              {suggestions && (
                <section className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/70 via-white to-blue-50/50 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      Suggestion Overview (vs. Previous Post)
                    </h3>
                    {suggestions.comparison && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-indigo-100 text-indigo-700">
                        Latest vs Previous
                      </span>
                    )}
                  </div>

                  {suggestions.comparison && (
                    <div className="flex flex-wrap gap-2">
                      <DeltaPill
                        label="Followers"
                        delta={suggestions.comparison.followers_delta}
                      />
                      <DeltaPill
                        label="Impressions"
                        delta={suggestions.comparison.impressions_delta}
                        pct={suggestions.comparison.impressions_pct}
                      />
                      <DeltaPill
                        label="Likes"
                        delta={suggestions.comparison.likes_delta}
                        pct={suggestions.comparison.likes_pct}
                      />
                    </div>
                  )}

                  <p className="text-sm text-gray-700 leading-relaxed">
                    {stripEmojis(suggestions.overview)}
                  </p>

                  {/* 4-pillar improvement grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="bg-white/90 rounded-xl p-3.5 border border-gray-100">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700 mb-1">
                        <Users className="w-3.5 h-3.5" />
                        Improve Followers
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {stripEmojis(suggestions.recommendations.followers)}
                      </p>
                    </div>
                    <div className="bg-white/90 rounded-xl p-3.5 border border-gray-100">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 mb-1">
                        <Eye className="w-3.5 h-3.5" />
                        Improve Impressions
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {stripEmojis(suggestions.recommendations.impressions)}
                      </p>
                    </div>
                    <div className="bg-white/90 rounded-xl p-3.5 border border-gray-100">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-pink-700 mb-1">
                        <Heart className="w-3.5 h-3.5" />
                        Improve Likes
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {stripEmojis(suggestions.recommendations.likes)}
                      </p>
                    </div>
                    <div className="bg-white/90 rounded-xl p-3.5 border border-gray-100">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 mb-1">
                        <MousePointerClick className="w-3.5 h-3.5" />
                        Improve Traffic
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {stripEmojis(suggestions.recommendations.traffic)}
                      </p>
                    </div>
                  </div>

                  {suggestions.next_post_checklist?.length > 0 && (
                    <div className="pt-1">
                      <div className="text-xs font-bold text-gray-700 mb-2">
                        Action Checklist for Upcoming Post
                      </div>
                      <ul className="space-y-1.5">
                        {suggestions.next_post_checklist.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs text-gray-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                            <span>{stripEmojis(item)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              )}

              {/* Posts Breakdown */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-500" />
                    Posts Posted ({filteredPosts.length})
                  </h3>
                </div>

                {filteredPosts.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-gray-500 text-sm">
                    {range === "7d" && allPosts.length > 0
                      ? "No posts published in the last 7 days."
                      : "No published posts recorded for this account yet."}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredPosts.map((p, index) => {
                      const cleanBody = stripEmojis(p.body);
                      return (
                        <div
                          key={p.target_id || p.id}
                          className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs hover:border-indigo-200 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2">
                              {index === 0 && (
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                                  Latest Post
                                </span>
                              )}
                              {index === 1 && (
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-700">
                                  Previous Post
                                </span>
                              )}
                              <span className="text-xs text-gray-400">
                                {p.published_at
                                  ? new Date(p.published_at).toLocaleDateString(undefined, {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    })
                                  : "Published"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-400">
                              {p.has_media && (
                                <span title="Includes media">
                                  <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                                </span>
                              )}
                              {p.has_link && (
                                <a
                                  href={p.link || "#"}
                                  target="_blank"
                                  rel="noreferrer"
                                  title="Includes link"
                                  className="hover:text-indigo-600"
                                >
                                  <Link2 className="w-3.5 h-3.5 text-emerald-500" />
                                </a>
                              )}
                            </div>
                          </div>

                          <PostCaption text={cleanBody} />

                          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-50 text-xs">
                            <div className="flex items-center gap-1.5 text-gray-600">
                              <Users className="w-3.5 h-3.5 text-blue-500" />
                              <span className="text-gray-400">Followers:</span>
                              <span className="font-semibold text-gray-900">
                                {(p.followers || 0).toLocaleString()}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-gray-600">
                              <Eye className="w-3.5 h-3.5 text-amber-500" />
                              <span className="text-gray-400">Views:</span>
                              <span className="font-semibold text-gray-900">
                                {(p.impressions || 0).toLocaleString()}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-gray-600">
                              <Heart className="w-3.5 h-3.5 text-pink-500" />
                              <span className="text-gray-400">Likes:</span>
                              <span className="font-semibold text-gray-900">
                                {(p.likes || 0).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-gray-100 bg-gray-50/60 flex items-center justify-between text-xs text-gray-500">
          <span>Click outside or press Esc to close</span>
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700 font-semibold hover:bg-gray-100"
          >
            Close
          </button>
        </div>
      </aside>
    </div>
  );
}
