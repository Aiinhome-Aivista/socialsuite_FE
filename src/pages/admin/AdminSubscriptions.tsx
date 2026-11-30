import { useState } from "react";
import {
  CreditCard,
  Sparkles,
  Check,
  Clock,
  Layers,
  ShieldCheck,
  Zap,
  ArrowRight,
  TrendingUp,
  Receipt,
  Settings,
} from "lucide-react";

export default function AdminSubscriptions() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const plans = [
    {
      name: "Starter / Free",
      price: "$0",
      description: "Default plan for all newly registered users and creators.",
      badge: "Current Default",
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
      badge: "Upcoming Tier",
      popular: true,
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
      badge: "Upcoming Tier",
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
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">
            Subscriptions & Monetization
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Manage user subscription plans, feature limits, and payment gateway infrastructure.
          </p>
        </div>

        {/* Future Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold shadow-2xs">
          <Clock size={14} className="text-indigo-600 animate-pulse" />
          Planned for Next Release (Roadmap)
        </div>
      </div>

      {/* Information Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-50/90 via-purple-50/50 to-white border border-indigo-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-200">
            <CreditCard size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-neutral-900">
              Subscription Engine & Payment Gateways in Development
            </h3>
            <p className="text-xs text-neutral-600 mt-0.5 leading-relaxed max-w-2xl">
              Currently all registered users have full unrestricted access to social connections and scheduling.
              Once this module is active, you will be able to connect Stripe / Razorpay, enforce post quotas, and collect recurring SaaS subscription payments directly from this control panel.
            </p>
          </div>
        </div>

        <button
          disabled
          className="px-4 py-2 rounded-xl bg-indigo-600/20 text-indigo-800 text-xs font-bold border border-indigo-300 cursor-not-allowed whitespace-nowrap"
        >
          Gateways Inactive
        </button>
      </div>

      {/* Billing Switcher */}
      <div className="flex justify-center">
        <div className="inline-flex items-center p-1 rounded-xl bg-white border border-neutral-200 shadow-xs">
          <button
            onClick={() => setBillingCycle("monthly")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              billingCycle === "monthly"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            Monthly Billing
          </button>
          <button
            onClick={() => setBillingCycle("yearly")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              billingCycle === "yearly"
                ? "bg-indigo-600 text-white shadow-xs"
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
            className={`p-6 rounded-3xl bg-white border transition-all flex flex-col justify-between space-y-6 ${
              plan.popular
                ? "border-indigo-400 shadow-md ring-2 ring-indigo-500/10"
                : "border-neutral-200 shadow-xs"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-neutral-900">{plan.name}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    plan.active
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-indigo-50 text-indigo-700 border-indigo-200"
                  }`}
                >
                  {plan.badge}
                </span>
              </div>

              <div className="flex items-baseline gap-1 my-3">
                <span className="text-3xl font-extrabold text-neutral-900">{plan.price}</span>
                <span className="text-xs text-neutral-400 font-medium">/{billingCycle === "monthly" ? "mo" : "yr"}</span>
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
                    ? "bg-neutral-100 border-neutral-200 text-neutral-700 cursor-default"
                    : "bg-indigo-50 border-indigo-200 text-indigo-700 cursor-not-allowed opacity-80"
                }`}
              >
                {plan.active ? "Current Active Setup" : "Coming Soon in v2"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Feature & Settings Mockup Table */}
      <div className="p-6 rounded-2xl bg-white border border-neutral-200/90 shadow-xs">
        <h3 className="text-sm font-bold text-neutral-900 mb-2 flex items-center gap-2">
          <Settings size={16} className="text-indigo-600" />
          Planned Gateway Integrations
        </h3>
        <p className="text-xs text-neutral-500 mb-4">
          When this feature is rolled out, you will connect your merchant keys below:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-neutral-900">Stripe Billing Portal</div>
              <div className="text-[11px] text-neutral-500">Subscriptions, credit cards, Apple Pay & Google Pay</div>
            </div>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              Pending Keys
            </span>
          </div>

          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-neutral-900">Automated Webhook Sync</div>
              <div className="text-[11px] text-neutral-500">Auto upgrade/downgrade user accounts on invoice payment</div>
            </div>
            <span className="text-[10px] font-bold text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
              In Roadmap
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
