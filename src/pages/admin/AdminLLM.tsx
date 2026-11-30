import { useState, useEffect } from "react";
import {
  Cpu,
  Sparkles,
  Key,
  Server,
  CheckCircle2,
  AlertCircle,
  RotateCw,
  Power,
  PowerOff,
  Eye,
  EyeOff,
  Zap,
  Check,
  ShieldCheck,
  Clock,
  ArrowRight,
  Trash2,
  ExternalLink,
  Layers,
} from "lucide-react";
import toast from "react-hot-toast";
import { adminApi } from "../../lib/api";
import AdminLoader from "./AdminLoader";

interface LLMProviderMeta {
  id: string;
  name: string;
  tagline: string;
  category: "cloud" | "local";
  defaultModel: string;
  models: string[];
  keyHint?: string;
  keyUrl?: string;
  color: string;
  accent: string;
}

const PROVIDERS: LLMProviderMeta[] = [
  {
    id: "gemini",
    name: "Google Gemini",
    tagline: "Ultra-fast response with high quality multimodal reasoning",
    category: "cloud",
    defaultModel: "gemini-1.5-flash",
    models: ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-2.0-flash-exp", "gemini-pro"],
    keyHint: "Get free API Key from Google AI Studio",
    keyUrl: "https://aistudio.google.com/app/apikey",
    color: "from-blue-600 to-indigo-600",
    accent: "border-blue-500 bg-blue-50/50 text-blue-700",
  },
  {
    id: "openai",
    name: "OpenAI",
    tagline: "GPT-4o & GPT-4o-mini enterprise industry standard",
    category: "cloud",
    defaultModel: "gpt-4o-mini",
    models: ["gpt-4o-mini", "gpt-4o", "gpt-4-turbo", "gpt-3.5-turbo"],
    keyHint: "Get API Key from OpenAI Platform",
    keyUrl: "https://platform.openai.com/api-keys",
    color: "from-emerald-600 to-teal-700",
    accent: "border-emerald-500 bg-emerald-50/50 text-emerald-700",
  },
  {
    id: "mistral",
    name: "Mistral AI",
    tagline: "High efficiency European open-weight reasoning models",
    category: "cloud",
    defaultModel: "mistral-small-latest",
    models: ["mistral-small-latest", "mistral-large-latest", "codestral-latest", "open-mixtral-8x22b"],
    keyHint: "Get API Key from Mistral Console",
    keyUrl: "https://console.mistral.ai/api-keys/",
    color: "from-amber-600 to-orange-600",
    accent: "border-orange-500 bg-orange-50/50 text-orange-700",
  },
  {
    id: "local",
    name: "Local / Self-Hosted LLM",
    tagline: "Run private inference via Ollama, vLLM, or custom servers",
    category: "local",
    defaultModel: "mistral-small:24b",
    models: ["mistral-small:24b", "llama3.2", "qwen2.5:14b", "deepseek-r1:14b"],
    keyHint: "Connect to your remote Ollama or vLLM endpoint",
    color: "from-indigo-600 to-slate-800",
    accent: "border-indigo-500 bg-indigo-50/50 text-indigo-700",
  },
];

export default function AdminLLM() {
  const [loading, setLoading] = useState(true);
  const [statusData, setStatusData] = useState<any>(null);

  // Selected Provider & Form State
  const [selectedProviderId, setSelectedProviderId] = useState<string>("gemini");
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [model, setModel] = useState("gemini-1.5-flash");
  const [customModel, setCustomModel] = useState(false);
  const [baseUrl, setBaseUrl] = useState("http://122.163.121.176:3041/api/generate");

  // Interaction States
  const [testing, setTesting] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  // Live Test Feedback
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    latency_ms?: number;
    sample_response?: string;
  } | null>(null);

  const selectedProvider = PROVIDERS.find((p) => p.id === selectedProviderId) || PROVIDERS[0];

  async function loadStatus() {
    setLoading(true);
    try {
      const data = await adminApi.getLLMStatus();
      setStatusData(data);

      // If there's an active connection, sync form to it
      if (data?.active_connection) {
        const active = data.active_connection;
        setSelectedProviderId(active.provider);
        setModel(active.model);
        if (active.api_key) setApiKey(active.api_key);
        if (active.base_url) setBaseUrl(active.base_url);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load LLM status");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStatus();
  }, []);

  function handleProviderChange(provId: string) {
    setSelectedProviderId(provId);
    const prov = PROVIDERS.find((p) => p.id === provId);
    if (prov) {
      setModel(prov.defaultModel);
      setCustomModel(false);
      setTestResult(null);

      // If changing to local, set default URL
      if (prov.category === "local" && !baseUrl) {
        setBaseUrl("http://122.163.121.176:3041/api/generate");
      }
    }
  }

  // 1. Live Test Connection
  async function handleTest() {
    if (selectedProvider.category === "cloud" && !apiKey.trim()) {
      toast.error(`Please enter an API Key for ${selectedProvider.name}`);
      return;
    }
    if (selectedProvider.category === "local" && !baseUrl.trim()) {
      toast.error("Please enter a Base URL for your Local LLM");
      return;
    }

    setTesting(true);
    setTestResult(null);

    try {
      const res = await adminApi.testLLMConnection({
        provider: selectedProvider.id,
        model,
        api_key: apiKey.trim(),
        base_url: selectedProvider.category === "local" ? baseUrl.trim() : undefined,
      });

      setTestResult({
        success: true,
        message: res.message || `Live connection verified in ${res.latency_ms}ms`,
        latency_ms: res.latency_ms,
        sample_response: res.sample_response,
      });
      toast.success(res.message || "Live LLM response received successfully!");
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || "Failed to establish LLM connection.",
      });
      toast.error(err.message || "LLM Test failed");
    } finally {
      setTesting(false);
    }
  }

  // 2. Connect & Activate in DB for Full App
  async function handleConnect() {
    if (selectedProvider.category === "cloud" && !apiKey.trim()) {
      toast.error(`Please enter an API Key for ${selectedProvider.name}`);
      return;
    }
    if (selectedProvider.category === "local" && !baseUrl.trim()) {
      toast.error("Please enter a Base URL for your Local LLM");
      return;
    }

    setConnecting(true);
    try {
      const res = await adminApi.connectLLM({
        provider: selectedProvider.id,
        model,
        api_key: apiKey.trim(),
        base_url: selectedProvider.category === "local" ? baseUrl.trim() : undefined,
      });

      toast.success(res.message || "LLM Connected & Activated successfully!");
      setTestResult(null);
      await loadStatus();
    } catch (err: any) {
      toast.error(err.message || "Could not connect LLM");
    } finally {
      setConnecting(false);
    }
  }

  // 3. Disconnect from DB (takes AI offline)
  async function handleDisconnect() {
    if (!window.confirm("Are you sure you want to disconnect this LLM? AI generation will be paused across the platform.")) {
      return;
    }

    setDisconnecting(true);
    try {
      await adminApi.disconnectLLM();
      toast.success("LLM disconnected. AI generation is now safely offline.");
      setTestResult(null);
      await loadStatus();
    } catch (err: any) {
      toast.error(err.message || "Failed to disconnect LLM");
    } finally {
      setDisconnecting(false);
    }
  }

  // 4. Switch directly to a saved connection
  async function handleActivateSaved(conn: any) {
    setConnecting(true);
    try {
      await adminApi.connectLLM({
        provider: conn.provider,
        model: conn.model,
        api_key: conn.api_key,
        base_url: conn.base_url,
      });
      toast.success(`Switched to ${conn.provider.toUpperCase()} (${conn.model})`);
      await loadStatus();
    } catch (err: any) {
      toast.error(err.message || "Failed to switch connection");
    } finally {
      setConnecting(false);
    }
  }

  // 5. Delete saved connection
  async function handleDeleteSaved(id: number) {
    try {
      await adminApi.deleteLLMConnection(id);
      toast.success("Saved connection removed");
      await loadStatus();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete connection");
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <AdminLoader
          message="Loading AI Engine & Database Connections..."
          subtext="Fetching live status from MySQL database"
        />
      </div>
    );
  }

  const activeConn = statusData?.active_connection;
  const isConnected = !!statusData?.is_connected && !!activeConn;
  const savedConnections = statusData?.connections || [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight flex items-center gap-2.5">
            <Cpu className="text-indigo-600" size={26} />
            AI & LLM Engine Control Center
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Database-stored, single active connection powering all AI captioning, hashtags, and social analysis.
          </p>
        </div>

        <button
          onClick={loadStatus}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-semibold border border-neutral-200 shadow-2xs transition-all cursor-pointer"
        >
          <RotateCw size={14} className={loading ? "animate-spin text-indigo-600" : "text-neutral-500"} />
          Sync Status
        </button>
      </div>

      {/* 1. Live Active Status Hero Banner */}
      <div
        className={`p-6 rounded-2xl border transition-all ${
          isConnected
            ? "bg-gradient-to-r from-emerald-50/80 via-white to-emerald-50/30 border-emerald-200/90 shadow-xs"
            : "bg-gradient-to-r from-amber-50/90 via-white to-red-50/30 border-amber-200/90 shadow-xs"
        }`}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 shadow-md ${
                isConnected
                  ? "bg-emerald-600 text-white shadow-emerald-200"
                  : "bg-amber-600 text-white shadow-amber-200"
              }`}
            >
              {isConnected ? <Power size={24} /> : <PowerOff size={24} />}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    isConnected
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      : "bg-amber-100 text-amber-800 border border-amber-300"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isConnected ? "bg-emerald-600 animate-pulse" : "bg-amber-600"
                    }`}
                  />
                  {isConnected ? "ACTIVE & LIVE ON APPLICATION" : "DISCONNECTED & OFFLINE"}
                </span>

                {isConnected && activeConn.latency_ms && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-600 bg-white px-2 py-0.5 rounded-md border border-neutral-200">
                    <Zap size={11} className="text-amber-500" />
                    {activeConn.latency_ms}ms
                  </span>
                )}
              </div>

              {isConnected ? (
                <div>
                  <h3 className="text-base font-bold text-neutral-900 flex items-center gap-2">
                    <span className="capitalize">{activeConn.provider}</span> —{" "}
                    <span className="font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded text-sm border border-indigo-100">
                      {activeConn.model}
                    </span>
                  </h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {activeConn.provider === "local" ? (
                      <>Endpoint: <span className="font-mono text-neutral-700">{activeConn.base_url}</span></>
                    ) : (
                      <>Authenticated via secure API Key ({activeConn.api_key_masked})</>
                    )}
                    {activeConn.last_tested_at && (
                      <span className="ml-3 text-neutral-400">
                        • Last verified: {new Date(activeConn.last_tested_at).toLocaleString()}
                      </span>
                    )}
                  </p>
                </div>
              ) : (
                <div>
                  <h3 className="text-base font-bold text-neutral-900">
                    No active LLM connected in Database
                  </h3>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    AI generation (captions, hashtags, analysis) will return a clear connection notice until an LLM is connected below.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Disconnect Button / Offline Indicator */}
          {isConnected ? (
            <button
              onClick={handleDisconnect}
              disabled={disconnecting}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md shadow-red-200 transition-all active:scale-95 disabled:opacity-50 cursor-pointer shrink-0"
            >
              <PowerOff size={15} className={disconnecting ? "animate-spin" : ""} />
              {disconnecting ? "Disconnecting..." : "🛑 Disconnect & Take Offline"}
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neutral-100 text-neutral-500 text-xs font-semibold border border-neutral-200 shrink-0">
              <PowerOff size={14} />
              AI Currently Offline
            </div>
          )}
        </div>
      </div>

      {/* 2. Provider Selection Cards */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 block">
          Step 1: Choose AI Engine / Provider
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {PROVIDERS.map((prov) => {
            const isSelected = selectedProviderId === prov.id;
            const isThisActive = isConnected && activeConn?.provider === prov.id;

            return (
              <button
                key={prov.id}
                type="button"
                onClick={() => handleProviderChange(prov.id)}
                className={`flex flex-col text-left p-4 rounded-2xl border transition-all cursor-pointer relative ${
                  isSelected
                    ? "border-indigo-600 bg-white ring-2 ring-indigo-500/10 shadow-sm"
                    : "border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50/50"
                }`}
              >
                {isThisActive && (
                  <span className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                    Live Active
                  </span>
                )}

                <div className="flex items-center gap-2.5 mb-1.5">
                  <div
                    className={`h-8 w-8 rounded-xl bg-gradient-to-tr ${prov.color} text-white flex items-center justify-center font-bold text-xs shadow-xs`}
                  >
                    {prov.name[0]}
                  </div>
                  <h4 className="text-sm font-bold text-neutral-900">{prov.name}</h4>
                </div>

                <p className="text-xs text-neutral-500 line-clamp-2 mt-0.5 leading-relaxed">
                  {prov.tagline}
                </p>

                <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-400 font-medium">
                  <span className="capitalize">{prov.category} Provider</span>
                  {isSelected && (
                    <span className="text-indigo-600 font-bold flex items-center gap-1">
                      <Check size={13} /> Selected
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Credentials & Model Configuration Form */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-neutral-900 flex items-center gap-2">
              Step 2: Configure Credentials for {selectedProvider.name}
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Enter your real API Key or server endpoint. Testing will verify the live connection directly.
            </p>
          </div>

          {selectedProvider.keyUrl && (
            <a
              href={selectedProvider.keyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl border border-indigo-200 transition-colors"
            >
              <ExternalLink size={13} />
              {selectedProvider.keyHint || "Get API Key"}
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* API Key or Base URL */}
          {selectedProvider.category === "cloud" ? (
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-700 flex items-center gap-1.5">
                <Key size={14} className="text-indigo-600" />
                {selectedProvider.name} API Key <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showApiKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={`Enter your ${selectedProvider.name} API Key...`}
                  className="w-full pr-10 pl-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-900 font-mono text-xs focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                >
                  {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p className="text-[11px] text-neutral-400">
                Key will be stored in your database and utilized securely by the backend.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-700 flex items-center gap-1.5">
                <Server size={14} className="text-indigo-600" />
                Local Server Endpoint URL <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="http://122.163.121.176:3041/api/generate or http://localhost:11434/api/generate"
                className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-900 font-mono text-xs focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 transition-all"
              />
              <p className="text-[11px] text-neutral-400">
                Supports Ollama native (<code className="bg-neutral-100 px-1 py-0.5 rounded">/api/generate</code>) or vLLM / OpenAI compatible (<code className="bg-neutral-100 px-1 py-0.5 rounded">/v1/chat/completions</code>).
              </p>
            </div>
          )}

          {/* Model Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-neutral-700 flex items-center gap-1.5">
                <Sparkles size={14} className="text-indigo-600" />
                Model Name <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setCustomModel(!customModel)}
                className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                {customModel ? "Choose from list" : "Type custom model"}
              </button>
            </div>

            {customModel ? (
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g. gemini-1.5-flash or llama-3.3-70b-versatile"
                className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-900 font-mono text-xs focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 transition-all"
              />
            ) : (
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-900 font-semibold text-xs focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 transition-all cursor-pointer"
              >
                {selectedProvider.models.map((m) => (
                  <option key={m} value={m}>
                    {m} {m === selectedProvider.defaultModel ? "(Recommended)" : ""}
                  </option>
                ))}
              </select>
            )}
            <p className="text-[11px] text-neutral-400">
              Selected model handles prompts for captions, hashtags, and social intelligence.
            </p>
          </div>
        </div>

        {/* Live Test Feedback Banner */}
        {testResult && (
          <div
            className={`p-4 rounded-xl border text-xs space-y-2 ${
              testResult.success
                ? "bg-emerald-50/70 border-emerald-200 text-emerald-950"
                : "bg-red-50/70 border-red-200 text-red-950"
            }`}
          >
            <div className="flex items-center justify-between font-bold">
              <div className="flex items-center gap-2">
                {testResult.success ? (
                  <CheckCircle2 size={16} className="text-emerald-600" />
                ) : (
                  <AlertCircle size={16} className="text-red-600" />
                )}
                <span>{testResult.message}</span>
              </div>
              {testResult.latency_ms && (
                <span className="font-mono bg-white px-2 py-0.5 rounded border border-neutral-200 text-[11px]">
                  ⚡ Latency: {testResult.latency_ms}ms
                </span>
              )}
            </div>

            {testResult.sample_response && (
              <div className="mt-2 pt-2 border-t border-emerald-200/60 font-mono text-[11px] bg-white/70 p-2.5 rounded-lg">
                <span className="text-neutral-500 block mb-1">Live Model Output:</span>
                "{testResult.sample_response}"
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-neutral-100">
          <div>
            <button
              type="button"
              onClick={handleDisconnect}
              disabled={disconnecting}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                isConnected
                  ? "bg-red-50 hover:bg-red-100 text-red-700 border-red-200 active:scale-95 shadow-2xs"
                  : "bg-neutral-100 text-neutral-400 border-neutral-200 cursor-not-allowed opacity-70"
              }`}
              title={isConnected ? "Disconnect active LLM" : "AI is already disconnected"}
            >
              <PowerOff size={14} className={disconnecting ? "animate-spin" : ""} />
              {disconnecting
                ? "Disconnecting..."
                : isConnected
                ? "🛑 Disconnect Current LLM"
                : "⚪ Disconnected (Offline)"}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing || connecting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-neutral-50 text-neutral-800 text-xs font-bold border border-neutral-200 shadow-2xs transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <RotateCw size={14} className={testing ? "animate-spin text-indigo-600" : ""} />
              {testing ? "Testing Live API..." : "🧪 Test Connection"}
            </button>

            <button
              type="button"
              onClick={handleConnect}
              disabled={connecting || testing}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs font-bold shadow-md shadow-indigo-200 transition-all disabled:opacity-50 cursor-pointer"
            >
              <Zap size={14} className={connecting ? "animate-spin" : ""} />
              {connecting ? "Verifying & Connecting..." : "⚡ Connect & Activate for Entire App"}
            </button>
          </div>
        </div>
      </div>

      {/* 4. Saved DB Connections History */}
      {savedConnections.length > 0 && (
        <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                <Layers size={16} className="text-indigo-600" />
                Database-Stored LLM Connections ({savedConnections.length})
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Switch active models instantly or delete old credential profiles from the database.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-100 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  <th className="py-2.5 px-3">Provider</th>
                  <th className="py-2.5 px-3">Model</th>
                  <th className="py-2.5 px-3">Details / Endpoint</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-medium">
                {savedConnections.map((conn: any) => (
                  <tr key={conn.id} className="hover:bg-neutral-50/60 transition-colors">
                    <td className="py-3 px-3 font-bold text-neutral-900 capitalize">
                      {conn.provider}
                    </td>
                    <td className="py-3 px-3 font-mono text-indigo-700">
                      {conn.model}
                    </td>
                    <td className="py-3 px-3 text-neutral-500 font-mono text-[11px]">
                      {conn.provider === "local" ? conn.base_url : conn.api_key_masked}
                    </td>
                    <td className="py-3 px-3">
                      {conn.is_active ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-neutral-100 text-neutral-600">
                          Standby
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right space-x-2">
                      {conn.is_active ? (
                        <button
                          onClick={handleDisconnect}
                          disabled={disconnecting}
                          className="inline-flex items-center gap-1 font-bold text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-lg border border-red-200 transition-colors cursor-pointer text-xs"
                        >
                          <PowerOff size={12} /> Disconnect
                        </button>
                      ) : (
                        <button
                          onClick={() => handleActivateSaved(conn)}
                          disabled={connecting}
                          className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200 transition-colors cursor-pointer"
                        >
                          <Zap size={12} /> Switch to this
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteSaved(conn.id)}
                        className="text-neutral-400 hover:text-red-600 p-1 rounded transition-colors cursor-pointer"
                        title="Delete connection"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
