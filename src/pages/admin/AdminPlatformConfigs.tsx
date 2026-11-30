import { useState, useEffect } from "react";
import {
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Eye,
  EyeOff,
  Power,
  RotateCw,
  ExternalLink,
  Save,
  DownloadCloud,
  HelpCircle,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import { adminApi } from "../../lib/api";
import AdminLoader from "./AdminLoader";

interface PlatformMeta {
  id: string;
  name: string;
  tagline: string;
  category: "social" | "auth" | "analytics";
  devConsoleUrl: string;
  devConsoleName: string;
  color: string;
  accent: string;
  defaultRedirectUri: string;
  needsSecret: boolean;
}

const PLATFORMS: PlatformMeta[] = [
  {
    id: "facebook",
    name: "Facebook (Meta)",
    tagline: "Manage Facebook Pages, auto-publish posts, and track insights",
    category: "social",
    devConsoleUrl: "https://developers.facebook.com/apps",
    devConsoleName: "Meta for Developers",
    color: "from-blue-600 to-indigo-700",
    accent: "border-blue-500 bg-blue-50/50 text-blue-700",
    defaultRedirectUri: "https://api.socialsuite.app/api/v1/connectors/facebook/callback",
    needsSecret: true,
  },
  {
    id: "instagram",
    name: "Instagram Professional",
    tagline: "Publish Photos, Reels & Stories via Meta Graph API",
    category: "social",
    devConsoleUrl: "https://developers.facebook.com/apps",
    devConsoleName: "Meta for Developers",
    color: "from-pink-600 via-rose-600 to-purple-600",
    accent: "border-pink-500 bg-pink-50/50 text-pink-700",
    defaultRedirectUri: "https://api.socialsuite.app/api/v1/connectors/instagram/callback",
    needsSecret: true,
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    tagline: "Publish to personal profiles & company pages with OpenID",
    category: "social",
    devConsoleUrl: "https://www.linkedin.com/developers/apps",
    devConsoleName: "LinkedIn Developer Portal",
    color: "from-blue-700 to-sky-700",
    accent: "border-sky-500 bg-sky-50/50 text-sky-700",
    defaultRedirectUri: "https://api.socialsuite.app/api/v1/connectors/linkedin/callback",
    needsSecret: true,
  },
  {
    id: "x",
    name: "X (Twitter)",
    tagline: "Post Tweets and threads using OAuth 2.0 with PKCE verification",
    category: "social",
    devConsoleUrl: "https://developer.x.com/en/portal/dashboard",
    devConsoleName: "X Developer Portal",
    color: "from-neutral-900 to-neutral-700",
    accent: "border-neutral-700 bg-neutral-100 text-neutral-800",
    defaultRedirectUri: "https://api.socialsuite.app/api/v1/connectors/x/callback",
    needsSecret: true,
  },
  {
    id: "youtube",
    name: "YouTube",
    tagline: "Upload videos and Shorts directly using Google OAuth2",
    category: "social",
    devConsoleUrl: "https://console.cloud.google.com/apis/credentials",
    devConsoleName: "Google Cloud Console",
    color: "from-red-600 to-rose-700",
    accent: "border-red-500 bg-red-50/50 text-red-700",
    defaultRedirectUri: "https://api.socialsuite.app/api/v1/connectors/youtube/callback",
    needsSecret: true,
  },
  {
    id: "pinterest",
    name: "Pinterest",
    tagline: "Create boards, pin images and publish video pins",
    category: "social",
    devConsoleUrl: "https://developers.pinterest.com/apps/",
    devConsoleName: "Pinterest Developers",
    color: "from-red-700 to-rose-800",
    accent: "border-rose-500 bg-rose-50/50 text-rose-700",
    defaultRedirectUri: "https://api.socialsuite.app/api/v1/connectors/pinterest/callback",
    needsSecret: true,
  },
  {
    id: "google_auth",
    name: "Google Sign-In (User Auth)",
    tagline: "Allow users to register and log in using 'Continue with Google'",
    category: "auth",
    devConsoleUrl: "https://console.cloud.google.com/apis/credentials",
    devConsoleName: "Google Cloud Credentials",
    color: "from-emerald-600 to-teal-700",
    accent: "border-emerald-500 bg-emerald-50/50 text-emerald-700",
    defaultRedirectUri: "",
    needsSecret: false,
  },
];

export default function AdminPlatformConfigs() {
  const [loading, setLoading] = useState(true);
  const [configs, setConfigs] = useState<Record<string, any>>({});
  const [selectedId, setSelectedId] = useState<string>("facebook");
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Form state
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [redirectUri, setRedirectUri] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [pinterestEnv, setPinterestEnv] = useState<"sandbox" | "production">("sandbox");
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    fetchConfigs();
  }, []);

  async function fetchConfigs() {
    setLoading(true);
    try {
      const data = await adminApi.getPlatformConfigs();
      const map: Record<string, any> = {};
      data.forEach((item: any) => {
        map[item.platform] = item;
      });
      setConfigs(map);
      populateForm(selectedId, map[selectedId]);
    } catch (err: any) {
      toast.error(err.message || "Failed to load platform credentials");
    } finally {
      setLoading(false);
    }
  }

  function populateForm(platformId: string, cfg?: any) {
    const current = cfg || configs[platformId];
    if (current) {
      setClientId(current.client_id || "");
      setClientSecret(""); // Keep blank unless updating
      setRedirectUri(current.redirect_uri || "");
      setIsActive(current.is_active !== false);
      if (current.extra?.environment) {
        setPinterestEnv(current.extra.environment);
      }
    } else {
      const meta = PLATFORMS.find((p) => p.id === platformId);
      setClientId("");
      setClientSecret("");
      setRedirectUri(meta?.defaultRedirectUri || "");
      setIsActive(true);
      setPinterestEnv("sandbox");
    }
  }

  function handleSelectPlatform(platId: string) {
    setSelectedId(platId);
    setShowSecret(false);
    populateForm(platId, configs[platId]);
  }

  function copyToClipboard(text: string, fieldName: string) {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    toast.success(`Copied ${fieldName} to clipboard!`);
    setTimeout(() => setCopiedField(null), 2500);
  }

  async function handleSave() {
    const meta = currentMeta;
    if (!meta) return;

    if (!clientId.trim()) {
      toast.error("Client ID / App ID is required");
      return;
    }

    setSaving(true);
    try {
      const payload: any = {
        client_id: clientId.trim(),
        redirect_uri: redirectUri.trim(),
        is_active: isActive,
        extra: meta.id === "pinterest" ? { environment: pinterestEnv } : {},
      };
      if (clientSecret.trim()) {
        payload.client_secret = clientSecret.trim();
      }

      await adminApi.updatePlatformConfig(meta.id, payload);
      toast.success(`${meta.name} credentials saved successfully!`);
      await fetchConfigs();
    } catch (err: any) {
      toast.error(err.message || "Failed to update configuration");
    } finally {
      setSaving(false);
    }
  }

  async function handleTest() {
    if (!selectedId) return;
    setTesting(true);
    try {
      const res = await adminApi.testPlatformConfig(selectedId);
      if (res.success) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    } catch (err: any) {
      toast.error(err.message || "Test check failed");
    } finally {
      setTesting(false);
    }
  }

  async function handleSeedFromEnv() {
    if (
      !confirm(
        "Do you want to import all OAuth & Google Client credentials from your existing .env into the database? Existing database rows will be preserved."
      )
    ) {
      return;
    }
    setSeeding(true);
    try {
      const res = await adminApi.seedPlatformConfigs();
      toast.success(res.message || "Successfully imported credentials from .env!");
      await fetchConfigs();
    } catch (err: any) {
      toast.error(err.message || "Migration failed");
    } finally {
      setSeeding(false);
    }
  }

  const currentMeta = PLATFORMS.find((p) => p.id === selectedId) || PLATFORMS[0];
  const currentConfig = configs[selectedId];

  if (loading) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <AdminLoader
          message="Loading Platform OAuth Credentials..."
          subtext="Querying database-stored credentials and encryption states"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Banner / Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-neutral-900 via-indigo-950 to-neutral-900 p-7 text-white shadow-xl border border-neutral-800">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300 border border-indigo-400/30">
              <KeyRound size={13} />
              Database-Driven Credentials
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Social Platforms & OAuth Management</h1>
            <p className="text-neutral-300 text-sm max-w-2xl leading-relaxed">
              Manage client IDs, app secrets, and callback redirect URIs for Facebook, Instagram, LinkedIn, X,
              YouTube, Pinterest, and Google Sign-In. All secrets are stored securely with{" "}
              <span className="text-indigo-300 font-medium">Fernet 256-bit AES encryption</span> directly in your
              MySQL database.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={handleSeedFromEnv}
              disabled={seeding}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2.5 text-xs font-medium text-white transition-all border border-white/10 shadow-sm"
              title="Import all credentials from .env into DB"
            >
              {seeding ? (
                <RotateCw className="animate-spin" size={14} />
              ) : (
                <DownloadCloud size={14} className="text-indigo-300" />
              )}
              Sync from .env
            </button>
            <button
              onClick={fetchConfigs}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-medium text-white transition-all shadow-md shadow-indigo-900/40"
            >
              <RotateCw size={13} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Platform Selector (Left) + Form Details (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Platform List */}
        <div className="lg:col-span-4 space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-neutral-500 px-1">
            Available Platforms ({PLATFORMS.length})
          </div>

          <div className="space-y-2">
            {PLATFORMS.map((plat) => {
              const cfg = configs[plat.id];
              const isConfigured = Boolean(cfg?.client_id && (cfg?.has_secret || !plat.needsSecret));
              const isSelected = selectedId === plat.id;

              return (
                <button
                  key={plat.id}
                  onClick={() => handleSelectPlatform(plat.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 flex items-center justify-between group ${
                    isSelected
                      ? "bg-white border-indigo-600 shadow-md ring-2 ring-indigo-500/10"
                      : "bg-white border-neutral-200/80 hover:border-neutral-300 hover:bg-neutral-50/80"
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-white shrink-0 bg-gradient-to-br ${plat.color} shadow-sm`}
                    >
                      {plat.name.charAt(0)}
                    </div>
                    <div className="overflow-hidden">
                      <div className="text-sm font-semibold text-neutral-900 truncate flex items-center gap-1.5">
                        {plat.name}
                        {cfg?.is_active === false && (
                          <span className="text-[10px] font-normal px-1.5 py-0.2 rounded bg-neutral-200 text-neutral-600">
                            Off
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-neutral-500 truncate">
                        {isConfigured ? (
                          <span className="text-emerald-600 font-medium flex items-center gap-1">
                            <CheckCircle2 size={11} /> Configured
                          </span>
                        ) : (
                          <span className="text-amber-600 font-medium flex items-center gap-1">
                            <AlertCircle size={11} /> Missing Keys
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-xs px-2 py-0.5 rounded-md font-medium shrink-0 ${
                      isSelected ? "bg-indigo-50 text-indigo-700" : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {plat.category}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Platform Configuration Form */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">
            {/* Form Header */}
            <div className="p-6 border-b border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold text-white shadow-md bg-gradient-to-br ${currentMeta.color}`}
                >
                  {currentMeta.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-neutral-900">{currentMeta.name}</h2>
                    {currentConfig?.source === "database" ? (
                      <span className="text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md px-2 py-0.5">
                        Saved in DB
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200 rounded-md px-2 py-0.5">
                        Fallback from .env
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500">{currentMeta.tagline}</p>
                </div>
              </div>

              {/* Developer Console Link */}
              <a
                href={currentMeta.devConsoleUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100/80 px-3 py-1.5 rounded-lg border border-indigo-200/60 transition-colors shrink-0"
              >
                <span>{currentMeta.devConsoleName}</span>
                <ExternalLink size={12} />
              </a>
            </div>

            {/* Form Body */}
            <div className="p-6 space-y-5">
              {/* Active Toggle Banner */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-neutral-50 border border-neutral-200">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      isActive ? "bg-emerald-100 text-emerald-700" : "bg-neutral-200 text-neutral-600"
                    }`}
                  >
                    <Power size={16} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-neutral-900">
                      Platform Status: {isActive ? "Enabled" : "Disabled"}
                    </div>
                    <div className="text-xs text-neutral-500">
                      {isActive
                        ? "Users can connect accounts and publish to this platform."
                        : "OAuth connections for this platform are temporarily turned off."}
                    </div>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-neutral-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              {/* Client ID / App ID */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-700 flex items-center justify-between">
                  <span>{currentMeta.id === "google_auth" ? "Google Client ID" : "Client ID / App ID"}</span>
                  {clientId && (
                    <button
                      type="button"
                      onClick={() => copyToClipboard(clientId, "Client ID")}
                      className="text-neutral-400 hover:text-neutral-700 text-[11px] inline-flex items-center gap-1 font-normal"
                    >
                      {copiedField === "Client ID" ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                      Copy
                    </button>
                  )}
                </label>
                <input
                  type="text"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  placeholder={`e.g. 1234567890-${currentMeta.id}.apps.googleusercontent.com`}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-neutral-900 bg-white"
                />
              </div>

              {/* Client Secret (if required) */}
              {currentMeta.needsSecret && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-neutral-700 flex items-center gap-1.5">
                      <span>Client Secret / App Secret</span>
                      {currentConfig?.has_secret && (
                        <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-normal flex items-center gap-1">
                          <ShieldCheck size={10} /> Encrypted at rest
                        </span>
                      )}
                    </label>
                    {currentConfig?.client_secret_masked && (
                      <span className="text-[11px] text-neutral-400 font-mono">
                        Current: {currentConfig.client_secret_masked}
                      </span>
                    )}
                  </div>

                  <div className="relative">
                    <input
                      type={showSecret ? "text" : "password"}
                      value={clientSecret}
                      onChange={(e) => setClientSecret(e.target.value)}
                      placeholder={
                        currentConfig?.has_secret
                          ? "Leave blank to keep existing encrypted secret, or enter new to replace"
                          : "Enter platform client secret..."
                      }
                      className="w-full text-sm px-3.5 py-2.5 pr-10 rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-neutral-900 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                    >
                      {showSecret ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-normal">
                    This value is never sent to the browser in plain text and is encrypted using Fernet before saving in MySQL.
                  </p>
                </div>
              )}

              {/* Redirect URI / Callback URL */}
              {currentMeta.defaultRedirectUri && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-neutral-700">
                      Redirect URI (OAuth Callback URL)
                    </label>
                    {redirectUri && (
                      <button
                        type="button"
                        onClick={() => copyToClipboard(redirectUri, "Callback URL")}
                        className="text-neutral-500 hover:text-indigo-600 text-[11px] inline-flex items-center gap-1 font-medium bg-neutral-100 hover:bg-indigo-50 px-2 py-0.5 rounded transition-colors"
                      >
                        {copiedField === "Callback URL" ? (
                          <Check size={11} className="text-emerald-600" />
                        ) : (
                          <Copy size={11} />
                        )}
                        Copy Callback URL
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={redirectUri}
                    onChange={(e) => setRedirectUri(e.target.value)}
                    placeholder="https://yourdomain.com/api/v1/connectors/..."
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-neutral-800 bg-white"
                  />
                  <p className="text-[11px] text-neutral-400">
                    Important: Copy this exact URL into your {currentMeta.name} Developer App settings under "Valid OAuth
                    Redirect URIs".
                  </p>
                </div>
              )}

              {/* Platform specific extras (Pinterest Environment) */}
              {currentMeta.id === "pinterest" && (
                <div className="space-y-1.5 p-3.5 rounded-xl bg-neutral-50 border border-neutral-200">
                  <label className="text-xs font-semibold text-neutral-700 block">
                    Pinterest API Environment
                  </label>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
                      <input
                        type="radio"
                        name="pinterest_env"
                        value="sandbox"
                        checked={pinterestEnv === "sandbox"}
                        onChange={() => setPinterestEnv("sandbox")}
                        className="text-indigo-600"
                      />
                      Sandbox (api-sandbox.pinterest.com)
                    </label>
                    <label className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
                      <input
                        type="radio"
                        name="pinterest_env"
                        value="production"
                        checked={pinterestEnv === "production"}
                        onChange={() => setPinterestEnv("production")}
                        className="text-indigo-600"
                      />
                      Production (api.pinterest.com)
                    </label>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-4 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleTest}
                  disabled={testing || !clientId}
                  className="inline-flex items-center gap-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-700 transition-colors disabled:opacity-50"
                >
                  {testing ? <RotateCw className="animate-spin" size={13} /> : <ShieldCheck size={14} />}
                  Validate Configuration
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-200 transition-all disabled:opacity-50"
                >
                  {saving ? <RotateCw className="animate-spin" size={13} /> : <Save size={14} />}
                  Save {currentMeta.name} Credentials
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
