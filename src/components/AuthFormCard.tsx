import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, User, ArrowRight, AlertCircle, X } from "lucide-react";
import toast from "react-hot-toast";
import { api, setToken } from "../lib/api";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import SecurityCaptcha, { generateCaptchaCode, validateCaptcha } from "./SecurityCaptcha";

function validateFullName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return "Full name is required.";
  if (trimmed.length < 2) return "Full name must be at least 2 characters.";
  return "";
}

function validateEmail(email: string): string {
  if (!email) return "Email is required.";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return "Please enter a valid email address.";
  return "";
}

function validatePassword(password: string, isRegister: boolean): string {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (isRegister) {
    if (!/[A-Z]/.test(password)) return "Password must include an uppercase letter.";
    if (!/[a-z]/.test(password)) return "Password must include a lowercase letter.";
    if (!/[0-9]/.test(password)) return "Password must include a number.";
    if (!/[^A-Za-z0-9]/.test(password)) return "Password must include a special character.";
  }
  return "";
}

function validateConfirmPassword(password: string, confirmPassword: string): string {
  if (!confirmPassword) return "Please confirm your password.";
  if (confirmPassword !== password) return "Passwords do not match.";
  return "";
}

interface AuthFormCardProps {
  initialMode?: "login" | "register";
  onClose?: () => void;
  onSuccess?: () => void;
}

export default function AuthFormCard({
  initialMode = "login",
  onClose,
  onSuccess,
}: AuthFormCardProps) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [fullNameError, setFullNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [captchaError, setCaptchaError] = useState("");

  const [fullNameTouched, setFullNameTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);
  const [captchaTouched, setCaptchaTouched] = useState(false);

  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");

  const [googleClientId, setGoogleClientId] = useState<string>("");

  useEffect(() => {
    api
      .getPublicAuthConfig()
      .then((res) => {
        setGoogleClientId(
          res.is_google_auth_enabled && res.google_client_id ? res.google_client_id : ""
        );
      })
      .catch(() => setGoogleClientId(""));
  }, []);

  function generateCaptcha() {
    setCaptchaCode(generateCaptchaCode());
    setCaptchaInput("");
    setCaptchaError("");
    setCaptchaTouched(false);
  }

  useEffect(() => {
    generateCaptcha();
  }, []);

  function handleFullNameChange(value: string) {
    setFullName(value);
    if (fullNameTouched) setFullNameError(validateFullName(value));
  }

  function handleEmailChange(value: string) {
    setEmail(value);
    if (emailTouched) setEmailError(validateEmail(value));
  }

  function handlePasswordChange(value: string) {
    setPassword(value);
    if (passwordTouched) setPasswordError(validatePassword(value, mode === "register"));
    if (mode === "register" && confirmPasswordTouched) {
      setConfirmPasswordError(validateConfirmPassword(value, confirmPassword));
    }
  }

  function handleConfirmPasswordChange(value: string) {
    setConfirmPassword(value);
    if (confirmPasswordTouched) {
      setConfirmPasswordError(validateConfirmPassword(password, value));
    }
  }

  function handleCaptchaChange(value: string) {
    setCaptchaInput(value);
    if (captchaTouched) setCaptchaError(validateCaptcha(value, captchaCode));
  }

  async function submit(e?: React.FormEvent) {
    if (e) e.preventDefault();

    const isRegister = mode === "register";
    const nErr = isRegister ? validateFullName(fullName) : "";
    const eErr = validateEmail(email);
    const pErr = validatePassword(password, isRegister);
    const cpErr = isRegister ? validateConfirmPassword(password, confirmPassword) : "";
    const cErr = validateCaptcha(captchaInput, captchaCode);

    setFullNameError(nErr);
    setEmailError(eErr);
    setPasswordError(pErr);
    setConfirmPasswordError(cpErr);
    setCaptchaError(cErr);

    if (isRegister) setFullNameTouched(true);
    setEmailTouched(true);
    setPasswordTouched(true);
    if (isRegister) setConfirmPasswordTouched(true);
    setCaptchaTouched(true);

    if (nErr || eErr || pErr || cpErr || cErr) return;

    setError("");
    setLoading(true);

    try {
      if (mode === "login") {
        const res = await api.login({ email, password });
        setToken(res.access_token);
        toast.success("Login successful!");
        onSuccess?.();
        navigate("/dashboard");
      } else {
        await api.register({
          email,
          password,
          confirm_password: confirmPassword,
          full_name: fullName.trim(),
          organization_name: "My Workspace",
        });
        toast.success("Workspace created successfully! Please sign in.");
        setMode("login");
        setFullName("");
        setFullNameError("");
        setFullNameTouched(false);
        setPassword("");
        setConfirmPassword("");
        setConfirmPasswordError("");
        setConfirmPasswordTouched(false);
        generateCaptcha();
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
      generateCaptcha();
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSuccess(credentialResponse: any) {
    if (!credentialResponse.credential) return;
    try {
      setLoading(true);
      const res = await api.googleLogin({ credential: credentialResponse.credential });
      setToken(res.access_token);
      toast.success("Login successful!");
      onSuccess?.();
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Google sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  const isModal = !!onClose;
  const inputBase = `w-full rounded-xl bg-white/50 pl-10 pr-4 ${
    isModal ? "py-2" : "py-3"
  } text-sm font-medium text-gray-900 shadow-sm outline-none transition-all placeholder:text-gray-400`;
  const inputNormal = `${inputBase} border border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10`;
  const inputError = `${inputBase} border-2 border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10`;
  const labelClass = `block text-xs font-bold uppercase tracking-wider text-gray-500 ${
    isModal ? "mb-1" : "mb-2"
  }`;

  return (
    <div className="w-full max-w-md relative z-10">
      {isModal ? (
        <div className="bg-white rounded-3xl border border-gray-100 px-6 py-5 shadow-2xl relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="absolute top-3.5 right-3.5 p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center mb-3 flex flex-col items-center">
            <img
              src="/favicon.png"
              alt="SocialSuite"
              className="h-9 w-9 rounded-xl shadow-lg shadow-indigo-500/30 mb-1.5 object-cover"
            />
            <h2 className="text-lg font-extrabold text-gray-900 tracking-tight">SocialSuite</h2>
            <p className="mt-0.5 text-xs text-gray-500 font-medium">
              {mode === "login"
                ? "Welcome back! Please enter your details."
                : "Create your workspace and get started."}
            </p>
          </div>

          {renderFormBody()}
          {renderModeToggle("mt-3 pt-3 border-t border-gray-100")}
        </div>
      ) : (
        <>
          <div className="text-center mb-8 flex flex-col items-center">
            <img
              src="/favicon.png"
              alt="SocialSuite"
              className="h-14 w-14 rounded-2xl shadow-lg shadow-indigo-500/30 mb-4 object-cover"
            />
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">SocialSuite</h1>
            <p className="mt-2 text-sm text-gray-500 font-medium">
              {mode === "login"
                ? "Welcome back! Please enter your details."
                : "Create your workspace and get started."}
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-white p-8 shadow-xl shadow-indigo-900/5 transition-all">
            {renderFormBody()}
          </div>

          {renderModeToggle("mt-8")}
        </>
      )}
    </div>
  );

  function renderFormBody() {
    return (
      <>
        <form onSubmit={submit} className={isModal ? "space-y-2.5" : "space-y-4"}>
          {/* Full Name Field (Register only) */}
          {mode === "register" && (
            <div>
              <label className={labelClass}>
                Full Name
              </label>
              <div className="relative">
                <User
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 ${
                    fullNameError ? "text-red-400" : "text-gray-400"
                  }`}
                />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => handleFullNameChange(e.target.value)}
                  onBlur={() => {
                    setFullNameTouched(true);
                    setFullNameError(validateFullName(fullName));
                  }}
                  placeholder="John Doe"
                  className={fullNameError ? inputError : inputNormal}
                />
              </div>
              {fullNameError && (
                <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-500">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {fullNameError}
                </p>
              )}
            </div>
          )}

          {/* Email Field */}
          <div>
            <label className={labelClass}>
              Email Address
            </label>
            <div className="relative">
              <Mail
                className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 ${
                  emailError ? "text-red-400" : "text-gray-400"
                }`}
              />
              <input
                type="email"
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
                onBlur={() => {
                  setEmailTouched(true);
                  setEmailError(validateEmail(email));
                }}
                placeholder="you@example.com"
                className={emailError ? inputError : inputNormal}
              />
            </div>
            {emailError && (
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-500">
                <AlertCircle className="h-3 w-3 shrink-0" />
                {emailError}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <label className={labelClass}>Password</label>
            <div className="relative">
              <Lock
                className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 ${
                  passwordError ? "text-red-400" : "text-gray-400"
                }`}
              />
              <input
                type="password"
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                onBlur={() => {
                  setPasswordTouched(true);
                  setPasswordError(validatePassword(password, mode === "register"));
                }}
                placeholder="••••••••"
                className={passwordError ? inputError : inputNormal}
              />
            </div>
            {passwordError && (
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-500">
                <AlertCircle className="h-3 w-3 shrink-0" />
                {passwordError}
              </p>
            )}
            {mode === "register" && !passwordError && (
              <p className="mt-1 text-[11px] text-gray-400">
                Min 8 characters with uppercase, lowercase, number &amp; special character.
              </p>
            )}
          </div>

          {/* Confirm Password Field (Register only) */}
          {mode === "register" && (
            <div>
              <label className={labelClass}>
                Confirm Password
              </label>
              <div className="relative">
                <Lock
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 ${
                    confirmPasswordError ? "text-red-400" : "text-gray-400"
                  }`}
                />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => handleConfirmPasswordChange(e.target.value)}
                  onBlur={() => {
                    setConfirmPasswordTouched(true);
                    setConfirmPasswordError(validateConfirmPassword(password, confirmPassword));
                  }}
                  placeholder="••••••••"
                  className={confirmPasswordError ? inputError : inputNormal}
                />
              </div>
              {confirmPasswordError && (
                <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-500">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {confirmPasswordError}
                </p>
              )}
            </div>
          )}

          {/* Captcha Field */}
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
            compact={isModal}
            labelClassName={labelClass}
            inputNormalClassName={inputNormal}
            inputErrorClassName={inputError}
          />

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 p-2.5 text-sm font-medium text-red-600 border border-red-100">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gray-900 px-6 ${
              isModal ? "py-2.5 mt-3" : "py-3.5 mt-6"
            } text-sm font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-gray-900/20 disabled:opacity-70 disabled:hover:translate-y-0`}
          >
            <div className="absolute inset-0 bg-white/10 translate-y-full transition-transform group-hover:translate-y-0" />
            {loading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <span className="relative z-10">{mode === "login" ? "Sign In" : "Sign Up"}</span>
                <ArrowRight className="relative z-10 h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {googleClientId && (
          <GoogleOAuthProvider clientId={googleClientId}>
            <div
              className={`${
                isModal ? "mt-3" : "mt-6"
              } flex items-center before:mt-0.5 before:flex-1 before:border-t before:border-gray-300 after:mt-0.5 after:flex-1 after:border-t after:border-gray-300`}
            >
              <p className="mx-4 mb-0 text-center text-xs font-semibold text-gray-500">OR</p>
            </div>

            <div className={`${isModal ? "mt-3" : "mt-6"} flex justify-center`}>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError("Google sign-in was unsuccessful.")}
                useOneTap={!isModal}
                theme="outline"
                size={isModal ? "medium" : "large"}
                shape="pill"
              />
            </div>
          </GoogleOAuthProvider>
        )}
      </>
    );
  }

  function renderModeToggle(wrapperClassName: string) {
    return (
      <div className={`text-center ${wrapperClassName}`}>
        <p className="text-sm font-medium text-gray-500">
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
              setFullName("");
              setFullNameError("");
              setEmailError("");
              setPasswordError("");
              setConfirmPassword("");
              setConfirmPasswordError("");
              setCaptchaError("");
              setFullNameTouched(false);
              setEmailTouched(false);
              setPasswordTouched(false);
              setConfirmPasswordTouched(false);
              setCaptchaTouched(false);
              generateCaptcha();
            }}
            className="font-bold text-indigo-600 hover:text-indigo-500 transition-colors"
          >
            {mode === "login" ? "Register here" : "Sign in here"}
          </button>
        </p>
      </div>
    );
  }
}
