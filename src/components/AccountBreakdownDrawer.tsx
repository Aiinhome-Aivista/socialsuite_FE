import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  X, Users, Eye, Heart, TrendingUp, TrendingDown,
  RefreshCw, ExternalLink, Image as ImageIcon, Calendar, ArrowUpRight, Lightbulb, Send,
  BarChart2, ChevronDown, ChevronUp
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { api } from "../lib/api";

interface AccountSummary {
  account_id: number;
  platform: string;
  display_name: string;
  followers: number;
  likes: number;
  impressions: number;
  posts_count: number;
}

interface AccountBreakdownDrawerProps {
  account: AccountSummary | null;
  orgId: number | null | undefined;
  onClose: () => void;
}

function stripEmojis(text: string): string {
  return text
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function formatChartTime(isoString?: string | null, fallback: string = ""): string {
  if (!isoString) return fallback;
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return fallback;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function DiamondDot({ cx, cy, fill }: { cx?: number; cy?: number; fill: string }) {
  if (cx == null || cy == null) return null;
  const r = 3.5;
  return (
    <polygon
      points={`${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`}
      fill={fill}
      stroke={fill}
      strokeWidth={1}
    />
  );
}

function DeltaBadge({ value, label }: { value: number; label?: string }) {
  if (value === 0) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-600">
        0{label ? ` ${label}` : ""} vs prev
      </span>
    );
  }
  const positive = value > 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
        positive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
      }`}
    >
      {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
      {positive ? "+" : ""}
      {value.toLocaleString()}
      {label ? ` ${label}` : ""} vs prev
    </span>
  );
}

export default function AccountBreakdownDrawer({
  account,
  orgId,
  onClose,
}: AccountBreakdownDrawerProps) {
  const [days, setDays] = useState<number>(0);
  const [chartMetric, setChartMetric] = useState<"all" | "followers" | "impressions" | "likes">("all");
  const [breakdown, setBreakdown] = useState<any>(null);
  const [loadingBreakdown, setLoadingBreakdown] = useState(false);
  const [breakdownError, setBreakdownError] = useState<string | null>(null);

  const [suggestions, setSuggestions] = useState<any>(null);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [expandedPosts, setExpandedPosts] = useState<Record<number, boolean>>({});
  const [expandedTrendPostId, setExpandedTrendPostId] = useState<number | null>(null);
  const [postTrendsCache, setPostTrendsCache] = useState<Record<number, any>>({});
  const [postSuggestionsCache, setPostSuggestionsCache] = useState<Record<number, any>>({});
  const [loadingPostTrends, setLoadingPostTrends] = useState<Record<number, boolean>>({});

  const fetchSuggestions = (accountId: number, currentOrgId: number, windowDays: number) => {
    setLoadingSuggestions(true);
    api
      .accountSuggestions(accountId, currentOrgId, windowDays)
      .then((res) => setSuggestions(res))
      .catch(() => setSuggestions(null))
      .finally(() => setLoadingSuggestions(false));
  };

  useEffect(() => {
    if (!account || !orgId) {
      setBreakdown(null);
      setSuggestions(null);
      return;
    }

    setExpandedPosts({});
    setExpandedTrendPostId(null);
    setPostTrendsCache({});
    setPostSuggestionsCache({});
    setLoadingPostTrends({});
    setLoadingBreakdown(true);
    setBreakdownError(null);
    api
      .accountBreakdown(account.account_id, orgId, days)
      .then((res) => setBreakdown(res))
      .catch((err) => setBreakdownError(err?.message || "Failed to load account breakdown"))
      .finally(() => setLoadingBreakdown(false));

    fetchSuggestions(account.account_id, orgId, days);
  }, [account, orgId, days]);

  useEffect(() => {
    if (!account) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [account, onClose]);

  const togglePostTrends = async (postTargetId: number) => {
    if (expandedTrendPostId === postTargetId) {
      setExpandedTrendPostId(null);
      return;
    }
    setExpandedTrendPostId(postTargetId);

    if (!account || !orgId || postTrendsCache[postTargetId]) return;

    setLoadingPostTrends((prev) => ({ ...prev, [postTargetId]: true }));
    try {
      const [trendRes, sugRes] = await Promise.all([
        api.postTrends(account.account_id, postTargetId, orgId),
        api.postSuggestions(account.account_id, postTargetId, orgId).catch(() => null),
      ]);
      setPostTrendsCache((prev) => ({ ...prev, [postTargetId]: trendRes }));
      if (sugRes) {
        setPostSuggestionsCache((prev) => ({ ...prev, [postTargetId]: sugRes }));
      }
    } catch {
      setPostTrendsCache((prev) => ({ ...prev, [postTargetId]: { error: true } }));
    } finally {
      setLoadingPostTrends((prev) => ({ ...prev, [postTargetId]: false }));
    }
  };

  const posts: any[] = breakdown?.posts || [];
  const chartData = useMemo(() => {
    return [...posts].reverse().map((p, idx) => ({
      label: formatChartTime(p.published_at, `Post ${idx + 1}`),
      followers: p.followers_gained ?? 0,
      totalFollowers: p.followers || 0,
      impressions: p.impressions || 0,
      likes: p.likes || 0,
    }));
  }, [posts]);

  if (!account) return null;

  const accInfo = breakdown?.account || account;
  const comparison = breakdown?.comparison || null;
  const isDrawerLoading = loadingBreakdown || loadingSuggestions;

  const improvementCards = [
    {
      key: "followers",
      title: "Grow Followers",
      icon: Users,
      accent: "text-blue-600 bg-blue-50 border-blue-100",
      text: suggestions?.nextPostImprovements?.followers,
      trend: suggestions?.metricTrends?.followers,
    },
    {
      key: "impressions",
      title: "Boost Impressions",
      icon: Eye,
      accent: "text-amber-600 bg-amber-50 border-amber-100",
      text: suggestions?.nextPostImprovements?.impressions,
      trend: suggestions?.metricTrends?.impressions,
    },
    {
      key: "likes",
      title: "Increase Likes",
      icon: Heart,
      accent: "text-pink-600 bg-pink-50 border-pink-100",
      text: suggestions?.nextPostImprovements?.likes,
      trend: suggestions?.metricTrends?.likes,
    },
    {
      key: "traffic",
      title: "Drive Post & Account Traffic",
      icon: ArrowUpRight,
      accent: "text-emerald-600 bg-emerald-50 border-emerald-100",
      text: suggestions?.nextPostImprovements?.traffic,
      trend: suggestions?.metricTrends?.traffic,
    },
  ];

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end p-0 m-0" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Right-side drawer flush to rightmost viewport edge */}
      <div className="relative z-10 ml-auto w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-indigo-50 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-indigo-50/60 via-white to-white flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-gray-900">{accInfo.display_name}</h2>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 capitalize border border-indigo-100">
                {accInfo.platform}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Post-level performance breakdown &amp; next-post optimization overview
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close drawer"
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Account Totals Strip */}
        <div className="grid grid-cols-4 gap-3 px-6 py-4 bg-gray-50/70 border-b border-gray-100">
          <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
              <Send className="w-3.5 h-3.5 text-indigo-500" />
              Posts
            </div>
            <div className="text-lg font-bold text-gray-900 mt-0.5">
              {isDrawerLoading ? (
                <span className="inline-block h-5 w-10 bg-gray-200 rounded animate-pulse" />
              ) : (
                (accInfo.posts_count || 0).toLocaleString()
              )}
            </div>
          </div>
          <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
              <Users className="w-3.5 h-3.5 text-blue-500" />
              Total Followers
            </div>
            <div className="text-lg font-bold text-gray-900 mt-0.5">
              {isDrawerLoading ? (
                <span className="inline-block h-5 w-10 bg-gray-200 rounded animate-pulse" />
              ) : (
                (accInfo.followers || 0).toLocaleString()
              )}
            </div>
          </div>
          <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
              <Eye className="w-3.5 h-3.5 text-amber-500" />
              Impressions
            </div>
            <div className="text-lg font-bold text-gray-900 mt-0.5">
              {isDrawerLoading ? (
                <span className="inline-block h-5 w-10 bg-gray-200 rounded animate-pulse" />
              ) : (
                (accInfo.impressions || 0).toLocaleString()
              )}
            </div>
          </div>
          <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
              <Heart className="w-3.5 h-3.5 text-pink-500" />
              Likes
            </div>
            <div className="text-lg font-bold text-gray-900 mt-0.5">
              {isDrawerLoading ? (
                <span className="inline-block h-5 w-10 bg-gray-200 rounded animate-pulse" />
              ) : (
                (accInfo.likes || 0).toLocaleString()
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto thin-scrollbar px-6 py-6 space-y-8">
          {isDrawerLoading ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <RefreshCw className="w-9 h-9 text-indigo-600 animate-spin mb-3" />
              <p className="text-sm font-semibold text-gray-800">
                Loading account breakdown, charts &amp; insights...
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Everything will appear automatically once all data is ready.
              </p>
            </div>
          ) : (
            <>
          {/* Section 1 (Top): Line Chart (Time vs Followers, Impressions, Likes) */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  Followers, Impressions &amp; Likes Over Time
                </h3>
                <p className="text-xs text-gray-500">
                  Per-post performance across {days === 7 ? "the last 7 days" : "all days"}
                </p>
              </div>
              <div className="inline-flex rounded-lg bg-gray-100 p-0.5 border border-gray-200/70">
                <button
                  type="button"
                  onClick={() => setDays(0)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    days === 0
                      ? "bg-white text-indigo-700 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  All days
                </button>
                <button
                  type="button"
                  onClick={() => setDays(7)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    days === 7
                      ? "bg-white text-indigo-700 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  Last 7 days
                </button>
              </div>
            </div>

            {loadingBreakdown ? (
              <div className="h-56 bg-gray-50 rounded-xl animate-pulse" />
            ) : chartData.length === 0 ? (
              <div className="h-44 flex items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/50 text-xs text-gray-500">
                No published posts in {days === 7 ? "the last 7 days" : "this account"} to plot yet.
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: "all", label: "All Curves" },
                    { id: "followers", label: "Followers" },
                    { id: "impressions", label: "Impressions" },
                    { id: "likes", label: "Likes" },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setChartMetric(m.id as any)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                        chartMetric === m.id
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                          : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 12, right: 16, left: 10, bottom: 16 }}>
                      <CartesianGrid horizontal={true} vertical={false} stroke="#e5e7eb" strokeWidth={1} />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 10, fill: "#374151" }}
                        tickLine={{ stroke: "#9ca3af" }}
                        axisLine={{ stroke: "#9ca3af" }}
                        label={{ value: "Time", position: "insideBottom", offset: -10, fontSize: 10, fill: "#4b5563" }}
                      />
                      <YAxis
                        yAxisId="left"
                        domain={["auto", "auto"]}
                        tick={{ fontSize: 10, fill: "#374151" }}
                        tickLine={false}
                        axisLine={false}
                        width={46}
                        label={{
                          value:
                            chartMetric === "all"
                              ? "Impressions / Followers / Likes"
                              : chartMetric.charAt(0).toUpperCase() + chartMetric.slice(1),
                          angle: -90,
                          position: "insideLeft",
                          fontSize: 10,
                          fill: "#4b5563",
                          style: { textAnchor: "middle" },
                        }}
                      />
                      {chartMetric === "all" && (
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          domain={["auto", "auto"]}
                          tick={{ fontSize: 10, fill: "#374151" }}
                          tickLine={false}
                          axisLine={false}
                          width={38}
                        />
                      )}
                      <Tooltip
                        contentStyle={{
                          borderRadius: "10px",
                          borderColor: "#e5e7eb",
                          fontSize: "12px",
                        }}
                        formatter={(value: any, name: any, props: any) => {
                          if (name === "Followers Gained") {
                            const total = props?.payload?.totalFollowers ?? 0;
                            const num = Number(value || 0);
                            const signed = num > 0 ? `+${num.toLocaleString()}` : num.toLocaleString();
                            return [`${signed} (Total: ${total.toLocaleString()})`, name];
                          }
                          return [Number(value || 0).toLocaleString(), name];
                        }}
                      />
                      <Legend
                        verticalAlign="top"
                        align="center"
                        wrapperStyle={{
                          fontSize: "12px",
                          fontWeight: 600,
                          paddingBottom: "10px",
                        }}
                      />
                      {(chartMetric === "all" || chartMetric === "impressions") && (
                        <Line
                          yAxisId="left"
                          type="linear"
                          dataKey="impressions"
                          name="Impressions"
                          stroke="#f97316"
                          strokeWidth={1.75}
                          dot={(p: any) => <DiamondDot key={p.index} cx={p.cx} cy={p.cy} fill="#f97316" />}
                          activeDot={{ r: 5, fill: "#f97316", stroke: "#fff", strokeWidth: 1.5 }}
                        />
                      )}
                      {(chartMetric === "all" || chartMetric === "followers") && (
                        <Line
                          yAxisId={chartMetric === "all" ? "right" : "left"}
                          type="linear"
                          dataKey="followers"
                          name="Followers Gained"
                          stroke="#0f3b5f"
                          strokeWidth={1.75}
                          dot={(p: any) => <DiamondDot key={p.index} cx={p.cx} cy={p.cy} fill="#0f3b5f" />}
                          activeDot={{ r: 5, fill: "#0f3b5f", stroke: "#fff", strokeWidth: 1.5 }}
                        />
                      )}
                      {(chartMetric === "all" || chartMetric === "likes") && (
                        <Line
                          yAxisId={chartMetric === "all" ? "right" : "left"}
                          type="linear"
                          dataKey="likes"
                          name="Likes"
                          stroke="#db2777"
                          strokeWidth={1.75}
                          dot={(p: any) => <DiamondDot key={p.index} cx={p.cx} cy={p.cy} fill="#db2777" />}
                          activeDot={{ r: 5, fill: "#db2777", stroke: "#fff", strokeWidth: 1.5 }}
                        />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </section>

          {/* Section 2: Suggestion Overview vs Previous Post */}
          <section className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/40 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-sm">
                  <img src="/favicon.png" alt="Social Suite" className="w-4 h-4 rounded-sm object-cover" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Suggestion Overview (vs. Previous Post)
                  </h3>
                  <p className="text-xs text-gray-500">
                    What to improve in your upcoming post for this account
                  </p>
                </div>
              </div>
              {orgId && (
                <button
                  onClick={() => fetchSuggestions(account.account_id, orgId, days)}
                  disabled={loadingSuggestions}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 bg-white border border-indigo-200 hover:bg-indigo-50 disabled:opacity-50 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingSuggestions ? "animate-spin" : ""}`} />
                  Refresh
                </button>
              )}
            </div>

            {comparison && (
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <DeltaBadge value={comparison.followers_delta} label="followers" />
                <DeltaBadge value={comparison.impressions_delta} label="impressions" />
                <DeltaBadge value={comparison.likes_delta} label="likes" />
              </div>
            )}

            {loadingSuggestions ? (
              <div className="space-y-2.5 py-3">
                <div className="flex items-center gap-2 text-xs font-medium text-indigo-700">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Generating post comparison &amp; growth suggestions...
                </div>
                <div className="h-4 bg-indigo-100/70 rounded animate-pulse w-5/6" />
                <div className="h-4 bg-indigo-100/50 rounded animate-pulse w-4/6" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-24 bg-white/80 rounded-xl border border-indigo-50 animate-pulse" />
                  ))}
                </div>
              </div>
            ) : suggestions ? (
              <div className="space-y-4">
                <p className="text-sm text-gray-700 leading-relaxed bg-white/80 rounded-xl p-3.5 border border-indigo-100/60">
                  {stripEmojis(suggestions.comparisonSummary || "")}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {improvementCards.map((card) => {
                    const Icon = card.icon;
                    return (
                      <div
                        key={card.key}
                        className="bg-white rounded-xl p-3.5 border border-gray-100 shadow-sm flex flex-col gap-1.5"
                      >
                        <div className="flex items-center gap-2">
                          <span className={`p-1.5 rounded-lg border ${card.accent}`}>
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <span className="text-xs font-bold text-gray-900">{card.title}</span>
                        </div>
                        {card.trend && (
                          <p className="text-[11px] font-medium text-gray-500">
                            {stripEmojis(card.trend)}
                          </p>
                        )}
                        <p className="text-xs text-gray-700 leading-relaxed">
                          {stripEmojis(card.text || "")}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {suggestions.upcomingPostIdea && (
                  <div className="bg-amber-50/70 border border-amber-200/70 rounded-xl p-3.5 flex items-start gap-2.5">
                    <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-amber-900">Next Post Idea</div>
                      <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                        {stripEmojis(suggestions.upcomingPostIdea)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-gray-500 py-2">
                Unable to load suggestions right now. Click Refresh to try again.
              </p>
            )}
          </section>

          {/* Section 3: Posts Posted Breakdown */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-gray-900">
                {days === 7 ? `Latest Posts (Last 7 Days: ${posts.length})` : `Posts Posted (${posts.length})`}
              </h3>
              <span className="text-xs text-gray-400">Newest first</span>
            </div>

            {loadingBreakdown ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                  <RefreshCw className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
                  Loading posts &amp; metrics...
                </div>
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : breakdownError ? (
              <div className="p-4 rounded-xl bg-rose-50 text-rose-700 text-sm border border-rose-100">
                {breakdownError}
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-10 px-4 rounded-2xl border border-dashed border-gray-200 bg-gray-50/50">
                <Send className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-600">No published posts yet</p>
                <p className="text-xs text-gray-400 mt-1">
                  Publish a post to this account to track per-post followers, impressions, and likes.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {posts.map((post, idx) => {
                  const prev = posts[idx + 1];
                  const publishedLabel = post.published_at
                    ? new Date(post.published_at).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    : "Published";

                  return (
                    <div
                      key={post.post_target_id}
                      className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm hover:border-indigo-100 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          <span>{publishedLabel}</span>
                          {idx === 0 && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700">
                              Latest Post
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {post.media?.length > 0 && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                              <ImageIcon className="w-3 h-3" />
                              {post.media.length}
                            </span>
                          )}
                          {post.link && (
                            <a
                              href={post.link}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-indigo-600 hover:underline bg-indigo-50 px-2 py-0.5 rounded-md"
                            >
                              <ExternalLink className="w-3 h-3" />
                              Link
                            </a>
                          )}
                        </div>
                      </div>

                      {(() => {
                        const cleanBody = post.body?.trim() ? stripEmojis(post.body) : "";
                        const displayText = cleanBody || "(Media / Link post)";
                        const isLong = cleanBody.length > 160 || cleanBody.includes("\n");
                        const isExpanded = !!expandedPosts[post.post_target_id];

                        return (
                          <div className="mb-3">
                            <p
                              className={`text-sm text-gray-800 whitespace-pre-wrap break-words ${
                                !isExpanded && isLong ? "line-clamp-3" : ""
                              }`}
                            >
                              {displayText}
                            </p>
                            {isLong && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedPosts((prevMap) => ({
                                    ...prevMap,
                                    [post.post_target_id]: !isExpanded,
                                  }))
                                }
                                className="mt-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                              >
                                {isExpanded ? "See less" : "See more"}
                              </button>
                            )}
                          </div>
                        );
                      })()}

                      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-gray-100">
                        <div className="bg-blue-50/50 rounded-xl px-3 py-2">
                          <div className="flex items-center gap-1 text-[11px] font-medium text-blue-700">
                            <Users className="w-3 h-3" />
                            Followers
                          </div>
                          <div className="text-sm font-bold text-gray-900 mt-0.5">
                            {(post.followers || 0).toLocaleString()}
                          </div>
                          {prev && (
                            <div className="mt-1">
                              <DeltaBadge value={(post.followers || 0) - (prev.followers || 0)} />
                            </div>
                          )}
                        </div>

                        <div className="bg-amber-50/50 rounded-xl px-3 py-2">
                          <div className="flex items-center gap-1 text-[11px] font-medium text-amber-700">
                            <Eye className="w-3 h-3" />
                            Impressions
                          </div>
                          <div className="text-sm font-bold text-gray-900 mt-0.5">
                            {(post.impressions || 0).toLocaleString()}
                          </div>
                          {prev && (
                            <div className="mt-1">
                              <DeltaBadge value={(post.impressions || 0) - (prev.impressions || 0)} />
                            </div>
                          )}
                        </div>

                        <div className="bg-pink-50/50 rounded-xl px-3 py-2">
                          <div className="flex items-center gap-1 text-[11px] font-medium text-pink-700">
                            <Heart className="w-3 h-3" />
                            Likes
                          </div>
                          <div className="text-sm font-bold text-gray-900 mt-0.5">
                            {(post.likes || 0).toLocaleString()}
                          </div>
                          {prev && (
                            <div className="mt-1">
                              <DeltaBadge value={(post.likes || 0) - (prev.likes || 0)} />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Per-post Trends & Chart Toggle */}
                      <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => togglePostTrends(post.post_target_id)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                        >
                          <BarChart2 className="w-3.5 h-3.5" />
                          {expandedTrendPostId === post.post_target_id
                            ? "Hide Post Trends & Chart"
                            : "View Post Trends & Chart"}
                          {expandedTrendPostId === post.post_target_id ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {expandedTrendPostId === post.post_target_id && (() => {
                        const isLoadingPost = !!loadingPostTrends[post.post_target_id];
                        const trendData = postTrendsCache[post.post_target_id];
                        const postSug = postSuggestionsCache[post.post_target_id];

                        const historyPoints: any[] = trendData?.history || [];
                        const prevPost = trendData?.previous_post;
                        const postChartPoints =
                          historyPoints.length >= 2
                            ? historyPoints.map((h, hIdx) => ({
                                label: formatChartTime(h.captured_at, `Snap ${hIdx + 1}`),
                                followers: h.followers || 0,
                                impressions: h.impressions || 0,
                                likes: h.likes || 0,
                              }))
                            : prevPost
                            ? [
                                {
                                  label: formatChartTime(prevPost.published_at, `Prev (#${prevPost.post_id})`),
                                  followers: prevPost.followers || 0,
                                  impressions: prevPost.impressions || 0,
                                  likes: prevPost.likes || 0,
                                },
                                {
                                  label: formatChartTime(post.published_at, `This (#${post.post_id})`),
                                  followers: post.followers || 0,
                                  impressions: post.impressions || 0,
                                  likes: post.likes || 0,
                                },
                              ]
                            : historyPoints.map((h, hIdx) => ({
                                label: formatChartTime(h.captured_at, `Snap ${hIdx + 1}`),
                                followers: h.followers || 0,
                                impressions: h.impressions || 0,
                                likes: h.likes || 0,
                              }));

                        return (
                          <div className="mt-3 pt-3 border-t border-indigo-100/70 bg-indigo-50/20 rounded-xl p-3.5 space-y-3">
                            {isLoadingPost ? (
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 text-xs font-medium text-indigo-700">
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  Loading post chart &amp; diagnosis...
                                </div>
                                <div className="h-36 bg-white/80 rounded-xl animate-pulse" />
                                <div className="h-16 bg-white/80 rounded-xl animate-pulse" />
                              </div>
                            ) : trendData?.error ? (
                              <p className="text-xs text-rose-600">
                                Unable to load trends for this post.
                              </p>
                            ) : (
                              <>
                                <div>
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-bold text-gray-900">
                                      Post Performance Chart
                                    </span>
                                    <span className="text-[11px] text-gray-500">
                                      {historyPoints.length >= 2
                                        ? `${historyPoints.length} snapshots over time`
                                        : prevPost
                                        ? "Compared with previous post"
                                        : "Initial snapshot"}
                                    </span>
                                  </div>
                                  <div className="h-48 w-full bg-white rounded-xl p-2 border border-gray-100">
                                    <ResponsiveContainer width="100%" height="100%">
                                      <LineChart
                                        data={postChartPoints}
                                        margin={{ top: 10, right: 14, left: 10, bottom: 16 }}
                                      >
                                        <CartesianGrid horizontal={true} vertical={false} stroke="#e5e7eb" strokeWidth={1} />
                                        <XAxis
                                          dataKey="label"
                                          tick={{ fontSize: 10, fill: "#374151" }}
                                          tickLine={{ stroke: "#9ca3af" }}
                                          axisLine={{ stroke: "#9ca3af" }}
                                          label={{ value: "Time", position: "insideBottom", offset: -10, fontSize: 10, fill: "#4b5563" }}
                                        />
                                        <YAxis
                                          yAxisId="left"
                                          domain={["auto", "auto"]}
                                          tick={{ fontSize: 10, fill: "#374151" }}
                                          tickLine={false}
                                          axisLine={false}
                                          width={46}
                                          label={{ value: "Followers / Impressions / Likes", angle: -90, position: "insideLeft", fontSize: 9, fill: "#4b5563", style: { textAnchor: "middle" } }}
                                        />
                                        <YAxis
                                          yAxisId="right"
                                          orientation="right"
                                          domain={["auto", "auto"]}
                                          tick={{ fontSize: 10, fill: "#374151" }}
                                          tickLine={false}
                                          axisLine={false}
                                          width={34}
                                        />
                                        <Tooltip
                                          contentStyle={{
                                            borderRadius: "10px",
                                            borderColor: "#e5e7eb",
                                            fontSize: "11px",
                                          }}
                                        />
                                        <Legend
                                          verticalAlign="top"
                                          align="center"
                                          wrapperStyle={{ fontSize: "11px", fontWeight: 600, paddingBottom: "8px" }}
                                        />
                                        <Line
                                          yAxisId="left"
                                          type="linear"
                                          dataKey="impressions"
                                          name="Impressions"
                                          stroke="#f97316"
                                          strokeWidth={1.75}
                                          dot={(p: any) => <DiamondDot key={p.index} cx={p.cx} cy={p.cy} fill="#f97316" />}
                                          activeDot={{ r: 5, fill: "#f97316", stroke: "#fff", strokeWidth: 1.5 }}
                                        />
                                        <Line
                                          yAxisId="right"
                                          type="linear"
                                          dataKey="followers"
                                          name="Followers"
                                          stroke="#0f3b5f"
                                          strokeWidth={1.75}
                                          dot={(p: any) => <DiamondDot key={p.index} cx={p.cx} cy={p.cy} fill="#0f3b5f" />}
                                          activeDot={{ r: 5, fill: "#0f3b5f", stroke: "#fff", strokeWidth: 1.5 }}
                                        />
                                        <Line
                                          yAxisId="right"
                                          type="linear"
                                          dataKey="likes"
                                          name="Likes"
                                          stroke="#db2777"
                                          strokeWidth={1.75}
                                          dot={(p: any) => <DiamondDot key={p.index} cx={p.cx} cy={p.cy} fill="#db2777" />}
                                          activeDot={{ r: 5, fill: "#db2777", stroke: "#fff", strokeWidth: 1.5 }}
                                        />
                                      </LineChart>
                                    </ResponsiveContainer>
                                  </div>
                                </div>

                                {postSug && (
                                  <div className="space-y-2.5">
                                    <div className="flex items-center justify-between">
                                      <span className="text-xs font-bold text-gray-900">
                                        Post Diagnosis &amp; Recovery Plan
                                      </span>
                                      {postSug.performanceDirection && (
                                        <span
                                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                                            postSug.performanceDirection === "down"
                                              ? "bg-rose-50 text-rose-700"
                                              : postSug.performanceDirection === "up"
                                              ? "bg-emerald-50 text-emerald-700"
                                              : "bg-gray-100 text-gray-600"
                                          }`}
                                        >
                                          {postSug.performanceDirection === "down"
                                            ? "Dropped vs Prev"
                                            : postSug.performanceDirection === "up"
                                            ? "Improved vs Prev"
                                            : postSug.performanceDirection === "baseline"
                                            ? "Baseline"
                                            : "Steady"}
                                        </span>
                                      )}
                                    </div>

                                    <p className="text-xs text-gray-700 bg-white rounded-lg p-2.5 border border-gray-100 leading-relaxed">
                                      {stripEmojis(postSug.comparisonSummary || "")}
                                    </p>

                                    {Array.isArray(postSug.whyChanged) && postSug.whyChanged.length > 0 && (
                                      <div className="bg-white rounded-lg p-2.5 border border-rose-100/80">
                                        <div className="text-[11px] font-bold text-rose-700 mb-1">
                                          Why Performance Changed (vs. Previous Post)
                                        </div>
                                        <ul className="list-disc pl-4 space-y-1">
                                          {postSug.whyChanged.map((reason: string, rIdx: number) => (
                                            <li key={rIdx} className="text-[11px] text-gray-700 leading-relaxed">
                                              {stripEmojis(reason)}
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}

                                    {Array.isArray(postSug.howToRecoverAndImprove) &&
                                      postSug.howToRecoverAndImprove.length > 0 && (
                                        <div className="bg-white rounded-lg p-2.5 border border-emerald-100/80">
                                          <div className="text-[11px] font-bold text-emerald-700 mb-1">
                                            How to Recover Views &amp; Improve Next Post
                                          </div>
                                          <ul className="list-disc pl-4 space-y-1">
                                            {postSug.howToRecoverAndImprove.map((step: string, sIdx: number) => (
                                              <li key={sIdx} className="text-[11px] text-gray-700 leading-relaxed">
                                                {stripEmojis(step)}
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                      {[
                                        { label: "Followers", text: postSug.nextPostImprovements?.followers },
                                        { label: "Impressions", text: postSug.nextPostImprovements?.impressions },
                                        { label: "Likes", text: postSug.nextPostImprovements?.likes },
                                        { label: "Traffic", text: postSug.nextPostImprovements?.traffic },
                                      ].map((item) => (
                                        <div
                                          key={item.label}
                                          className="bg-white rounded-lg p-2.5 border border-gray-100"
                                        >
                                          <div className="text-[11px] font-bold text-indigo-700">
                                            {item.label}
                                          </div>
                                          <p className="text-[11px] text-gray-600 mt-0.5 leading-relaxed">
                                            {stripEmojis(item.text || "")}
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
