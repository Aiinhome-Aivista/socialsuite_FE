import { useState, useEffect, useMemo } from "react";
import {
  CreditCard,
  Check,
  Clock,
  Settings,
  Users,
  Search,
  RotateCw,
  Calendar,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Share2,
  FileText,
  Info,
  Crown,
  Layers,
} from "lucide-react";
import toast from "react-hot-toast";
import { adminApi } from "../../lib/api";
import AdminLoader from "./AdminLoader";

type DurationFilter = "all" | "free" | "monthly" | "yearly";
type ActiveTab = "subscribers" | "plans";

interface NormalizedSubscription {
  planKey: string;
  planLabel: string;
  cycle: "free" | "monthly" | "yearly";
  durationLabel: string;
  validityLabel: string;
  priceLabel: string;
}

const PAGE_SIZE = 10;

function formatTenure(createdAt?: string | null): string {
  if (!createdAt) return "N/A";
  const created = new Date(createdAt);
  if (Number.isNaN(created.getTime())) return "N/A";

  const diffMs = Math.max(0, Date.now() - created.getTime());
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days < 1) return "Joined today";
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} active`;

  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} active`;

  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  if (remMonths === 0) return `${years} year${years === 1 ? "" : "s"} active`;
  return `${years}y ${remMonths}m active`;
}

function getSubscriptionInfo(user: any): NormalizedSubscription {
  const rawPlan = String(user?.plan || "free").toLowerCase();
  const rawCycle = String(user?.billing_cycle || "").toLowerCase();
  const months = Number(user?.duration_months || 0);
  const years = Number(user?.duration_years || 0);
  const expiresAt = user?.subscription_expires_at || user?.expires_at;

  const isFree =
    rawPlan === "free" ||
    rawPlan === "starter" ||
    (!rawCycle && months === 0 && years === 0);

  if (isFree) {
    return {
      planKey: "free",
      planLabel: "Starter / Free",
      cycle: "free",
      durationLabel: "Free Plan",
      validityLabel: "No expiry",
      priceLabel: "$0",
    };
  }

  const isYearly = rawCycle === "yearly" || rawCycle === "annual" || years > 0 || months >= 12;
  if (isYearly) {
    const yrCount = years > 0 ? years : Math.max(1, Math.round(months / 12));
    return {
      planKey: rawPlan,
      planLabel: rawPlan === "agency" ? "Agency Suite" : rawPlan === "pro" || rawPlan === "creator" ? "Creator Pro" : rawPlan,
      cycle: "yearly",
      durationLabel: `${yrCount} Year${yrCount > 1 ? "s" : ""}`,
      validityLabel: expiresAt ? `Expires ${new Date(expiresAt).toLocaleDateString()}` : "Annual billing",
      priceLabel: rawPlan === "agency" ? "$790/yr" : "$190/yr",
    };
  }

  const moCount = months > 0 ? months : 1;
  return {
    planKey: rawPlan,
    planLabel: rawPlan === "agency" ? "Agency Suite" : rawPlan === "pro" || rawPlan === "creator" ? "Creator Pro" : rawPlan,
    cycle: "monthly",
    durationLabel: `${moCount} Month${moCount > 1 ? "s" : ""}`,
    validityLabel: expiresAt ? `Expires ${new Date(expiresAt).toLocaleDateString()}` : "Monthly billing",
    priceLabel: rawPlan === "agency" ? "$79/mo" : "$19/mo",
  };
}

export default function AdminSubscriptions() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("subscribers");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [users, setUsers] = useState<any[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [durationFilter, setDurationFilter] = useState<DurationFilter>("all");
  const [page, setPage] = useState(1);

  async function loadSubscribers() {
    setLoading(true);
    try {
      const data = await adminApi.listUsers({ limit: 200, skip: 0 });
      const items = (data.items || []).filter((u: any) => !u.is_superadmin);
      setUsers(items);
      setTotalUsers(data.total ?? items.length);
    } catch (err: any) {
      toast.error(err.message || "Failed to load subscriber details");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSubscribers();
  }, []);

  const enrichedUsers = useMemo(() => {
    return users.map((u) => ({
      ...u,
      sub: getSubscriptionInfo(u),
    }));
  }, [users]);

  const counts = useMemo(() => {
    let free = 0;
    let monthly = 0;
    let yearly = 0;
    for (const u of enrichedUsers) {
      if (u.sub.cycle === "free") free += 1;
      else if (u.sub.cycle === "monthly") monthly += 1;
      else if (u.sub.cycle === "yearly") yearly += 1;
    }
    return {
      total: totalUsers || enrichedUsers.length,
      free,
      monthly,
      yearly,
    };
  }, [enrichedUsers, totalUsers]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedUsers.filter((u) => {
      if (durationFilter !== "all" && u.sub.cycle !== durationFilter) {
        return false;
      }
      if (!q) return true;
      return (
        String(u.full_name || "").toLowerCase().includes(q) ||
        String(u.email || "").toLowerCase().includes(q) ||
        u.sub.planLabel.toLowerCase().includes(q) ||
        u.sub.durationLabel.toLowerCase().includes(q)
      );
    });
  }, [enrichedUsers, search, durationFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = filteredUsers.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const startItem = filteredUsers.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(safePage * PAGE_SIZE, filteredUsers.length);

  const plans = [
    {
      name: "Starter / Free",
      price: "$0",
      description: "Default plan for all newly registered users and creators.",
      badge: "Current Default",
      accentBar: "from-emerald-500 to-teal-600",
      features: [
        "Up to 3 Connected Social Channels",
        "20 Scheduled Posts per month",
        "Standard Analytics Dashboard",
        "50 AI Caption Generation Credits",
        "1 Workspace Member",
      ],
      active: true,
    },
    {
      name: "Creator Pro",
      price: billingCycle === "monthly" ? "$19" : "$190",
      description: "For active influencers and growing brand creators.",
      badge: "Popular Tier",
      popular: true,
      accentBar: "from-indigo-600 to-purple-600",
      features: [
        "Up to 10 Connected Social Channels",
        "Unlimited Scheduled & Queued Posts",
        "Advanced Analytics & Export",
        "500 AI Caption & Hashtag Credits",
        "3 Workspace Team Seats",
        "Priority Publishing Queue",
      ],
    },
    {
      name: "Agency Suite",
      price: billingCycle === "monthly" ? "$79" : "$790",
      description: "For social marketing agencies managing client brands.",
      badge: "Enterprise Tier",
      accentBar: "from-slate-800 to-indigo-900",
      features: [
        "Up to 30 Connected Social Channels",
        "Multi-client Approval Workflows",
        "White-label PDF Reports",
        "2,500 AI Credits + Chroma Vector DB",
        "10 Workspace Team Seats",
        "24/7 Dedicated Support",
      ],
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Hero Banner (Matching OAuth Credentials aesthetic) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-neutral-900 via-indigo-950 to-neutral-900 p-7 text-white shadow-xl border border-neutral-800">
        <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300 border border-indigo-400/30">
              <Crown size={13} />
              Subscription & Billing Overview
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Subscriptions & Monetization</h1>
            <p className="text-neutral-300 text-sm max-w-2xl leading-relaxed">
              Monitor user subscription tiers, billing durations (Free, Monthly, Yearly), and account activity.
              Default active plan is currently{" "}
              <span className="text-emerald-300 font-semibold">Starter / Free</span> across all workspaces.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={loadSubscribers}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-95 px-4 py-2.5 text-xs font-semibold text-white transition-all shadow-md shadow-indigo-900/40 disabled:opacity-60"
            >
              <RotateCw size={13} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Total Accounts
            </span>
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-sm shadow-indigo-500/20">
              <Users size={16} />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-neutral-900 tracking-tight">
            {loading ? "..." : counts.total}
          </div>
          <div className="mt-1.5 text-xs font-medium text-neutral-500">Registered user workspaces</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Free Tier
            </span>
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm shadow-emerald-500/20">
              <Sparkles size={16} />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-neutral-900 tracking-tight">
            {loading ? "..." : counts.free}
          </div>
          <div className="mt-1.5 text-xs font-medium text-emerald-700">Active on Starter / Free</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Monthly Plans
            </span>
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-sm shadow-sky-500/20">
              <Calendar size={16} />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-neutral-900 tracking-tight">
            {loading ? "..." : counts.monthly}
          </div>
          <div className="mt-1.5 text-xs font-medium text-neutral-500">Month-based subscriptions</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Yearly Plans
            </span>
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-purple-600 to-violet-700 text-white flex items-center justify-center shadow-sm shadow-purple-500/20">
              <CreditCard size={16} />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-neutral-900 tracking-tight">
            {loading ? "..." : counts.yearly}
          </div>
          <div className="mt-1.5 text-xs font-medium text-neutral-500">Annual billing subscriptions</div>
        </div>
      </div>

      {/* Main View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-white border border-neutral-200 shadow-xs w-fit">
          <button
            onClick={() => setActiveTab("subscribers")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "subscribers"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50"
            }`}
          >
            <Users size={14} />
            Subscribers & Durations ({counts.total})
          </button>
          <button
            onClick={() => setActiveTab("plans")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "plans"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50"
            }`}
          >
            <Layers size={14} />
            Plan Tiers & Gateways
          </button>
        </div>
      </div>

      {activeTab === "subscribers" ? (
        <div className="space-y-4">
          {/* Status Note */}
          <div className="px-4 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-50 via-white to-emerald-50/60 border border-indigo-200/70 flex items-start gap-3 text-xs text-neutral-700 shadow-2xs">
            <div className="h-6 w-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Info size={13} />
            </div>
            <div className="leading-relaxed pt-0.5">
              <span className="font-bold text-neutral-900">Live Subscriber Status:</span> Paid payment gateways are currently inactive, so all registered users are on the{" "}
              <span className="font-semibold text-emerald-700">Starter / Free</span> plan. Duration, active tenure, and workspace usage below reflect live database records.
            </div>
          </div>

          {/* Search & Duration Filter Bar */}
          <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by user name, email, or plan..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: `All (${enrichedUsers.length})`, activeClass: "bg-neutral-900 text-white border-neutral-900" },
                  { id: "free", label: `Free (${counts.free})`, activeClass: "bg-emerald-600 text-white border-emerald-600" },
                  { id: "monthly", label: `Monthly (${counts.monthly})`, activeClass: "bg-sky-600 text-white border-sky-600" },
                  { id: "yearly", label: `Yearly (${counts.yearly})`, activeClass: "bg-purple-600 text-white border-purple-600" },
                ] as { id: DurationFilter; label: string; activeClass: string }[]
              ).map((pill) => (
                <button
                  key={pill.id}
                  onClick={() => {
                    setDurationFilter(pill.id);
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    durationFilter === pill.id
                      ? `${pill.activeClass} shadow-xs`
                      : "bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50 hover:text-neutral-900"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Subscribers Table */}
          <div className="bg-white border border-neutral-200/90 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50/90 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    <th className="py-3.5 px-6">Subscriber</th>
                    <th className="py-3.5 px-6">Plan Tier</th>
                    <th className="py-3.5 px-6">Billing / Duration</th>
                    <th className="py-3.5 px-6">Subscribed Since</th>
                    <th className="py-3.5 px-6">Usage</th>
                    <th className="py-3.5 px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-sm">
                  {loading ? (
                    <tr>
                      <td colSpan={6}>
                        <AdminLoader
                          message="Loading subscriber details..."
                          subtext="Fetching user accounts and subscription statuses"
                        />
                      </td>
                    </tr>
                  ) : paginatedUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center text-xs text-neutral-400 font-medium">
                        No subscribers found for the selected filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-indigo-50/30 transition-colors">
                        {/* Subscriber */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                              {u.full_name
                                ? u.full_name.charAt(0).toUpperCase()
                                : String(u.email || "U").charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-bold text-neutral-900 text-sm">
                                {u.full_name || "Unnamed User"}
                              </div>
                              <div className="text-xs text-neutral-500">{u.email}</div>
                            </div>
                          </div>
                        </td>

                        {/* Plan */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${
                                u.sub.cycle === "free"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : u.sub.cycle === "yearly"
                                  ? "bg-purple-50 text-purple-700 border-purple-200"
                                  : "bg-sky-50 text-sky-700 border-sky-200"
                              }`}
                            >
                              {u.sub.planLabel}
                            </span>
                            <span className="text-xs font-semibold text-neutral-500">
                              {u.sub.priceLabel}
                            </span>
                          </div>
                        </td>

                        {/* Duration / Cycle */}
                        <td className="py-4 px-6">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                              u.sub.cycle === "free"
                                ? "bg-neutral-100 text-neutral-800"
                                : u.sub.cycle === "yearly"
                                ? "bg-purple-100/70 text-purple-800"
                                : "bg-sky-100/70 text-sky-800"
                            }`}
                          >
                            {u.sub.durationLabel}
                          </span>
                          <div className="text-[11px] text-neutral-500 mt-1">{u.sub.validityLabel}</div>
                        </td>

                        {/* Subscribed Since / Tenure */}
                        <td className="py-4 px-6">
                          <div className="text-xs font-semibold text-neutral-900">
                            {u.created_at ? new Date(u.created_at).toLocaleDateString() : "N/A"}
                          </div>
                          <div className="text-[11px] font-medium text-indigo-600 mt-0.5">
                            {formatTenure(u.created_at)}
                          </div>
                        </td>

                        {/* Usage */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2 text-xs font-semibold">
                            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-neutral-100 text-neutral-700">
                              <Share2 size={12} className="text-indigo-600" />
                              {u.accounts_count ?? 0}
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-neutral-100 text-neutral-700">
                              <FileText size={12} className="text-indigo-600" />
                              {u.posts_count ?? 0}
                            </span>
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
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                u.is_active ? "bg-emerald-500" : "bg-red-500"
                              }`}
                            />
                            {u.is_active ? "Active" : "Blocked"}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination Footer */}
          {filteredUsers.length > 0 && (
            <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs font-medium text-neutral-500">
                Showing <span className="font-bold text-neutral-900">{startItem}</span> to{" "}
                <span className="font-bold text-neutral-900">{endItem}</span> of{" "}
                <span className="font-bold text-neutral-900">{filteredUsers.length}</span> accounts
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-semibold disabled:opacity-40 disabled:pointer-events-none"
                >
                  <ChevronLeft size={14} /> Previous
                </button>
                <span className="text-xs font-semibold text-neutral-700 px-2">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-semibold disabled:opacity-40 disabled:pointer-events-none"
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Information Banner */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-50/90 via-purple-50/50 to-white border border-indigo-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-200">
                <CreditCard size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-neutral-900">
                  Subscription Engine & Payment Gateways
                </h3>
                <p className="text-xs text-neutral-600 mt-0.5 leading-relaxed max-w-2xl">
                  All newly registered users start on the Starter / Free plan. When Stripe or Razorpay merchant keys are connected, paid monthly and annual subscriptions will enforce tier limits automatically.
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200 whitespace-nowrap">
              <Clock size={13} />
              Gateways Inactive
            </span>
          </div>

          {/* Billing Switcher */}
          <div className="flex justify-center">
            <div className="inline-flex items-center p-1 rounded-xl bg-white border border-neutral-200 shadow-xs">
              <button
                onClick={() => setBillingCycle("monthly")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  billingCycle === "monthly"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                Monthly Billing
              </button>
              <button
                onClick={() => setBillingCycle("yearly")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  billingCycle === "yearly"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                Annual Billing (2 Months Free)
              </button>
            </div>
          </div>

          {/* Plans Tier Preview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan, idx) => (
              <div
                key={idx}
                className={`relative overflow-hidden p-6 rounded-3xl bg-white border transition-all flex flex-col justify-between space-y-6 ${
                  plan.popular
                    ? "border-indigo-500 shadow-lg ring-2 ring-indigo-500/15"
                    : "border-neutral-200 shadow-sm hover:shadow-md"
                }`}
              >
                <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${plan.accentBar}`} />

                <div className="pt-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-base font-bold text-neutral-900">{plan.name}</span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                        plan.active
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : plan.popular
                          ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                          : "bg-neutral-100 text-neutral-700 border-neutral-200"
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-1 my-3">
                    <span className="text-3xl font-extrabold text-neutral-900">{plan.price}</span>
                    <span className="text-xs text-neutral-400 font-medium">
                      /{billingCycle === "monthly" ? "mo" : "yr"}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-500 leading-relaxed mb-5">{plan.description}</p>

                  <div className="space-y-2.5 border-t border-neutral-100 pt-5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block mb-2">
                      Included Features:
                    </span>
                    {plan.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2.5 text-xs text-neutral-700 font-medium">
                        <Check size={14} className="text-indigo-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <button
                    disabled
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all border ${
                      plan.active
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700 cursor-default"
                        : plan.popular
                        ? "bg-indigo-600/10 border-indigo-200 text-indigo-700 cursor-not-allowed"
                        : "bg-neutral-100 border-neutral-200 text-neutral-600 cursor-not-allowed"
                    }`}
                  >
                    {plan.active ? "Current Active Setup" : "Coming Soon in v2"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Planned Gateway Integrations */}
          <div className="p-6 rounded-2xl bg-white border border-neutral-200/90 shadow-sm">
            <h3 className="text-sm font-bold text-neutral-900 mb-2 flex items-center gap-2">
              <Settings size={16} className="text-indigo-600" />
              Planned Gateway Integrations
            </h3>
            <p className="text-xs text-neutral-500 mb-4">
              When payment gateways are enabled, configure merchant keys and automated invoice webhooks here:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-neutral-900">Stripe Billing Portal</div>
                  <div className="text-[11px] text-neutral-500">
                    Subscriptions, credit cards, Apple Pay & Google Pay
                  </div>
                </div>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  Pending Keys
                </span>
              </div>

              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-neutral-900">Automated Webhook Sync</div>
                  <div className="text-[11px] text-neutral-500">
                    Auto upgrade/downgrade user accounts on invoice payment
                  </div>
                </div>
                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
                  In Roadmap
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
