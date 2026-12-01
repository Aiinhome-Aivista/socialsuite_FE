import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, ArrowRight, AlertCircle, Loader2, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import { adminApi, setAdminToken } from "../../lib/api";
import SecurityCaptcha, { generateCaptchaCode, validateCaptcha } from "../../components/SecurityCaptcha";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@socialsuite.com");
  const [password, setPassword] = useState("Admin@12345");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const [captchaTouched, setCaptchaTouched] = useState(false);

  function generateCaptcha() {
    setCaptchaCode(generateCaptchaCode());
    setCaptchaInput("");
    setCaptchaError("");
    setCaptchaTouched(false);
  }

  useEffect(() => {
    generateCaptcha();
  }, []);

  function handleCaptchaChange(value: string) {
    setCaptchaInput(value);
    if (captchaTouched) setCaptchaError(validateCaptcha(value, captchaCode));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const cErr = validateCaptcha(captchaInput, captchaCode);
    setCaptchaError(cErr);
    setCaptchaTouched(true);

    if (!email.trim() || !password) {
      setError("Please provide both email and password.");
      return;
    }

    if (cErr) return;

    setLoading(true);
    try {
      const res = await adminApi.login({ email: email.trim(), password });
      setAdminToken(res.access_token);
      toast.success("Welcome back, Administrator!");
      navigate("/admin");
    } catch (err: any) {
      const msg = err.message || "Failed to log in as admin.";
      setError(msg);
      toast.error(msg);
      generateCaptcha();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 overflow-hidden relative font-sans flex items-center justify-center p-4">
      {/* Background Soft Orbs matching Login page */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/15 rounded-full blur-[120px] -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-purple-500/15 rounded-full blur-[150px] translate-y-1/3 pointer-events-none" />

      {/* Back to Home / App */}
      <Link
        to="/"
        className="absolute top-8 left-8 flex items-center gap-2 text-sm font-semibold text-neutral-600 hover:text-indigo-600 transition-colors z-20 bg-white/70 backdrop-blur-md px-4 py-2 rounded-full border border-neutral-200/80 shadow-sm hover:shadow-md"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      <div className="w-full max-w-md relative z-10">
        {/* Brand / Header */}
        <div className="text-center mb-8">
           <img src="/favicon.png" alt="SocialSuite" className="inline-flex mb-4 h-14 w-14 items-center justify-center rounded-2xl shadow-lg shadow-indigo-500/30 object-cover" />

          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Admin Portal</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Social Suite platform management & system controls
          </p>
        </div>

        {/* Card */}
        <div className="bg-white/85 backdrop-blur-xl border border-white/80 rounded-3xl p-8 shadow-xl shadow-indigo-100/60">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                <AlertCircle size={18} className="shrink-0 text-red-500" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@socialsuite.com"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-neutral-50/70 border border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-neutral-50/70 border border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm font-medium"
                />
              </div>
            </div>

            <SecurityCaptcha
              code={captchaCode}
              value={captchaInput}
              error={captchaError}
              onChange={handleCaptchaChange}
              onBlur={() => {
                setCaptchaTouched(true);
                setCaptchaError(validateCaptcha(captchaInput, captchaCode));
              }}
              onRefresh={generateCaptcha}
              labelClassName="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5"
              inputNormalClassName="w-full pl-10 pr-4 py-3 bg-neutral-50/70 border border-neutral-200 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm font-medium"
              inputErrorClassName="w-full pl-10 pr-4 py-3 bg-neutral-50/70 border-2 border-red-400 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all text-sm font-medium"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-semibold shadow-lg shadow-indigo-600/25 transition-all duration-200 disabled:opacity-50 text-sm mt-2"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Verifying Credentials...
                </>
              ) : (
                <>
                  Sign In to Admin Console
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-neutral-100 text-center">
            <Link
              to="/login"
              className="text-xs text-neutral-500 hover:text-indigo-600 font-medium transition-colors inline-flex items-center gap-1.5"
            >
              ← Standard Client Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
