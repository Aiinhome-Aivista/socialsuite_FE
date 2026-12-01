import { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate, useLocation, Navigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Send,
  Plug,
  LogOut,
  ExternalLink,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  CreditCard,
  Cpu,
  KeyRound,
  Eye,
  EyeOff,
  X,
  Lock,
} from "lucide-react";
import toast from "react-hot-toast";
import { getAdminToken, clearAdminToken, adminApi } from "../../lib/api";
import AdminLoader from "./AdminLoader";

const navItems = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/posts", label: "Posts & Queue", icon: Send },
  { to: "/admin/social-accounts", label: "Social Accounts", icon: Plug },
  { to: "/admin/platform-credentials", label: "OAuth Credentials", icon: KeyRound },
  { to: "/admin/subscriptions", label: "Subscriptions", icon: CreditCard },
  { to: "/admin/llm", label: "LLM Config", icon: Cpu },
];

type ConnectionStatus = "checking" | "connected" | "db_disconnected" | "disconnected";

const CONNECTION_BADGE: Record<
  ConnectionStatus,
  { container: string; dot: string; label: string }
> = {
  checking: {
    container: "text-neutral-600 bg-neutral-100 border-neutral-200",
    dot: "bg-neutral-400 animate-pulse",
    label: "Checking Connection...",
  },
  connected: {
    container: "text-emerald-700 bg-emerald-50 border-emerald-200",
    dot: "bg-emerald-500 animate-pulse",
    label: "Database & API Connected",
  },
  db_disconnected: {
    container: "text-amber-700 bg-amber-50 border-amber-200",
    dot: "bg-amber-500 animate-pulse",
    label: "API Connected • DB Disconnected",
  },
  disconnected: {
    container: "text-red-700 bg-red-50 border-red-200",
    dot: "bg-red-500",
    label: "API & Database Disconnected",
  },
};

export default function AdminLayout() {
  const token = getAdminToken();
  const navigate = useNavigate();
  const location = useLocation();
  const [adminUser, setAdminUser] = useState<any>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("checking");
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem("admin_sidebar_collapsed") === "true";
  });

  // Change password modal state
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState("");

  useEffect(() => {
    if (!token) return;
    adminApi
      .me()
      .then((user) => setAdminUser(user))
      .catch(() => {
        clearAdminToken();
        navigate("/admin/login");
      });
  }, [token, navigate]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    const checkHealth = async () => {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        if (!cancelled) setConnectionStatus("disconnected");
        return;
      }
      const res = await adminApi.health();
      if (cancelled) return;
      if (res.api && res.database) {
        setConnectionStatus("connected");
      } else if (res.api && !res.database) {
        setConnectionStatus("db_disconnected");
      } else {
        setConnectionStatus("disconnected");
      }
    };

    checkHealth();
    const intervalId = window.setInterval(checkHealth, 30000);
    const handleOffline = () => {
      if (!cancelled) setConnectionStatus("disconnected");
    };
    window.addEventListener("online", checkHealth);
    window.addEventListener("offline", handleOffline);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.removeEventListener("online", checkHealth);
      window.removeEventListener("offline", handleOffline);
    };
  }, [token]);

  function openChangePasswordModal() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrentPw(false);
    setShowNewPw(false);
    setPwError("");
    setPwModalOpen(true);
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError("");
    if (!currentPassword) {
      setPwError("Please enter your current password.");
      return;
    }
    if (newPassword.length < 6) {
      setPwError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("New password and confirm password do not match.");
      return;
    }

    setPwSaving(true);
    try {
      const res = await adminApi.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      toast.success(res.message || "Admin password updated successfully.");
      setPwModalOpen(false);
    } catch (err: any) {
      const msg = err?.message || "Failed to update password.";
      setPwError(msg);
      toast.error(msg);
    } finally {
      setPwSaving(false);
    }
  }

  function toggleSidebar() {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("admin_sidebar_collapsed", String(next));
      return next;
    });
  }

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!adminUser) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-neutral-50">
        <AdminLoader
          message="Authenticating Administrator..."
          subtext="Verifying admin credentials and security permissions"
        />
      </div>
    );
  }

  const getPageTitle = () => {
    if (location.pathname === "/admin") return "Platform Overview";
    if (location.pathname.startsWith("/admin/users")) return "User Management";
    if (location.pathname.startsWith("/admin/posts")) return "Posts & Queue Monitor";
    if (location.pathname.startsWith("/admin/social-accounts")) return "Connected Social Accounts";
    if (location.pathname.startsWith("/admin/platform-credentials")) return "Social & OAuth Platform Credentials";
    if (location.pathname.startsWith("/admin/subscriptions")) return "Subscriptions & Monetization";
    if (location.pathname.startsWith("/admin/llm")) return "LLM & AI Engine Connection";
    return "Admin Console";
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-neutral-50 font-sans text-neutral-900">
      {/* Sidebar */}
      <aside
        className={`flex flex-col border-r border-neutral-200 bg-white shrink-0 shadow-sm z-20 transition-all duration-300 ease-in-out ${collapsed ? "w-20 p-3" : "w-64 p-4"
          }`}
      >
        {/* Brand Header (Clean, no redundant toggle icon) */}
        <div className={`mb-6 flex items-center ${collapsed ? "justify-center" : "px-2"}`}>
          <Link to="/admin" className="flex items-center gap-3 overflow-hidden" title="Social Suite Admin">
            <img src="/favicon.png" alt="SocialSuite" className="h-9 w-9 rounded-xl shadow-lg shadow-indigo-500/30 object-cover" />
            {!collapsed && (
              <div className="overflow-hidden">
                <span className="text-base font-bold text-neutral-900 tracking-tight block truncate">
                  Social Suite
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">
                  Admin Panel
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation Category Label */}
        {!collapsed && (
          <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
            Management
          </div>
        )}

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto custom-scrollbar">
          {navItems.map(({ to, label, icon: Icon, exact }) => {
            const isActive = exact
              ? location.pathname === to
              : location.pathname.startsWith(to);

            return (
              <NavLink
                key={to}
                to={to}
                title={collapsed ? label : undefined}
                className={`group flex items-center rounded-xl transition-all duration-200 ${collapsed
                  ? "justify-center p-3"
                  : "justify-between px-3.5 py-2.5"
                  } ${isActive
                    ? "bg-indigo-50 text-indigo-700 shadow-sm font-semibold"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                  }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    size={20}
                    className={`shrink-0 transition-colors ${isActive ? "text-indigo-600" : "text-neutral-400 group-hover:text-neutral-600"
                      }`}
                  />
                  {!collapsed && <span className="text-sm font-medium">{label}</span>}
                </div>
                {!collapsed && isActive && (
                  <ChevronRight size={15} className="text-indigo-500 opacity-80" />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom controls */}
        <div className="mt-4 pt-4 border-t border-neutral-100 space-y-2">
          {/* Quick link to main app */}
          <a
            href="/dashboard"
            target="_blank"
            rel="noreferrer"
            title="Open Main App (Client View)"
            className={`flex items-center rounded-xl text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 transition-colors ${collapsed ? "justify-center p-2.5" : "justify-between px-3 py-2 text-xs font-semibold"
              }`}
          >
            <span className="flex items-center gap-2">
              <ExternalLink size={16} className="text-neutral-400 shrink-0" />
              {!collapsed && <span>Open Main App</span>}
            </span>
            {!collapsed && (
              <span className="text-[10px] text-neutral-500 bg-neutral-100 px-1.5 py-0.5 rounded border border-neutral-200">
                Client
              </span>
            )}
          </a>

          {/* Admin User Card */}
          <div
            className={`rounded-xl bg-neutral-50 border border-neutral-200 flex items-center ${
              collapsed ? "justify-center p-2" : "justify-between p-2.5"
            }`}
          >
            <div className="flex items-center gap-2.5 overflow-hidden" title={adminUser?.email || "Administrator"}>
              <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm shadow-indigo-200">
                {(adminUser?.full_name || "A").charAt(0).toUpperCase()}
              </div>
              {!collapsed && (
                <div className="overflow-hidden">
                  <div className="text-xs font-bold text-neutral-900 truncate">
                    {adminUser?.full_name || "Administrator"}
                  </div>
                  <div className="text-[11px] text-neutral-500 truncate">
                    {adminUser?.email || "admin@socialsuite.com"}
                  </div>
                </div>
              )}
            </div>

            {!collapsed && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={openChangePasswordModal}
                  title="Change Password"
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                >
                  <KeyRound size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAdminToken();
                    navigate("/admin/login");
                  }}
                  title="Sign Out"
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Collapsed Action Buttons */}
          {collapsed && (
            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                onClick={openChangePasswordModal}
                title="Change Password"
                className="p-2 rounded-xl text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
              >
                <KeyRound size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAdminToken();
                  navigate("/admin/login");
                }}
                title="Sign Out"
                className="p-2 rounded-xl text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut size={17} />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden bg-neutral-50">
        {/* Top Header - Single Professional Toggle */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-neutral-200 bg-white/80 backdrop-blur-md px-6 sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-3">
            {/* The ONE professional toggle button */}
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-xl text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 border border-neutral-200/80 transition-all shadow-xs active:scale-95"
              title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>

            <div className="h-4 w-[1px] bg-neutral-200 mx-1" />

            <h2 className="text-base font-bold text-neutral-900 tracking-tight">
              {getPageTitle()}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div
              className={`flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full border transition-colors ${CONNECTION_BADGE[connectionStatus].container}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${CONNECTION_BADGE[connectionStatus].dot}`}></span>
              {CONNECTION_BADGE[connectionStatus].label}
            </div>
          </div>
        </header>

        {/* Scrollable View */}
        <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <Outlet />
        </main>
      </div>

      {/* Change Admin Password Modal */}
      {pwModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/50 backdrop-blur-xs p-4"
          onClick={() => !pwSaving && setPwModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white border border-neutral-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 bg-neutral-50/70">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shadow-indigo-200">
                  <Lock size={17} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-neutral-900">Change Admin Password</h3>
                  <p className="text-[11px] text-neutral-500">
                    {adminUser?.email || "admin@socialsuite.com"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPwModalOpen(false)}
                disabled={pwSaving}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="p-6 space-y-4">
              {pwError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {pwError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPw ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    autoFocus
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-neutral-200 text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                  >
                    {showCurrentPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNewPw ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-neutral-200 text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                  >
                    {showNewPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type={showNewPw ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPwModalOpen(false)}
                  disabled={pwSaving}
                  className="px-4 py-2 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-600 hover:bg-neutral-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pwSaving}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
                >
                  {pwSaving ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
