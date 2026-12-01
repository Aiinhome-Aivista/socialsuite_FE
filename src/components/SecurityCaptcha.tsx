import { AlertCircle, RefreshCw, ShieldCheck } from "lucide-react";

const CAPTCHA_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

export function generateCaptchaCode(length = 6): string {
  let result = "";
  for (let i = 0; i < length; i++) {
    result += CAPTCHA_CHARS.charAt(Math.floor(Math.random() * CAPTCHA_CHARS.length));
  }
  return result;
}

export function validateCaptcha(input: string, code: string): string {
  if (!input) return "Security code is required.";
  if (input !== code) return "Incorrect security code.";
  return "";
}

interface SecurityCaptchaProps {
  code: string;
  value: string;
  error: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  onRefresh: () => void;
  compact?: boolean;
  labelClassName?: string;
  inputNormalClassName?: string;
  inputErrorClassName?: string;
}

export default function SecurityCaptcha({
  code,
  value,
  error,
  onChange,
  onBlur,
  onRefresh,
  compact = false,
  labelClassName = "block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2",
  inputNormalClassName = "w-full rounded-xl bg-white/50 pl-10 pr-4 py-3 text-sm font-medium text-gray-900 shadow-sm outline-none transition-all placeholder:text-gray-400 border border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10",
  inputErrorClassName = "w-full rounded-xl bg-white/50 pl-10 pr-4 py-3 text-sm font-medium text-gray-900 shadow-sm outline-none transition-all placeholder:text-gray-400 border-2 border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10",
}: SecurityCaptchaProps) {
  return (
    <div>
      <label className={labelClassName}>Security Code</label>

      <div className={`flex gap-3 ${compact ? "mb-2" : "mb-3"}`}>
        <div
          className={`flex-1 bg-gradient-to-r from-gray-100 to-gray-200 rounded-xl flex items-center justify-center relative overflow-hidden select-none border border-gray-300 shadow-inner ${
            compact ? "h-9" : "h-11"
          }`}
        >
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
              backgroundSize: "10px 10px",
            }}
          />
          <span
            className={`${
              compact ? "text-lg" : "text-2xl"
            } font-bold tracking-[0.3em] text-gray-700 italic relative z-10`}
            style={{ textDecoration: "line-through decoration-gray-400 decoration-2" }}
          >
            {code}
          </span>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className={`${
            compact ? "h-9 px-3" : "h-11 px-4"
          } bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-sm flex items-center justify-center`}
          title="Refresh Captcha"
        >
          <RefreshCw className={`${compact ? "w-4 h-4" : "w-5 h-5"} text-gray-500`} />
        </button>
      </div>

      <div className="relative">
        <ShieldCheck
          className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 ${
            error ? "text-red-400" : "text-gray-400"
          }`}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder="Enter the code above"
          className={error ? inputErrorClassName : inputNormalClassName}
          autoComplete="off"
        />
      </div>
      {error && (
        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-500">
          <AlertCircle className="h-3 w-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
