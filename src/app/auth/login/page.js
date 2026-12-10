"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, setPendingEmail, setTokens } from "@/lib/api";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";

export default function LoginPage() {
  const router = useRouter();
  const { refreshAll, connectWs, t } = useEntrepriseData();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError(t.common.requiredField);
      return;
    }

    setLoading(true);
    try {
      const res = await api.loginEnterprise(trimmedEmail, password);
      if (res?.otp_requis) {
        setPendingEmail(trimmedEmail);
        router.push("/auth/verify");
        return;
      }
      if (res?.access_token) {
        setTokens(res.access_token, res.refresh_token);
        await refreshAll();
        connectWs();
        router.push("/dashboard");
      } else {
        setError(t.common.unexpectedError);
      }
    } catch (err) {
      setError(err?.message || t.common.networkError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-screen bg-white dark:bg-dark-navy text-foreground">
      {/* Left side: Branding / Illustration */}
      <div className="hidden lg:flex flex-col flex-1 bg-gradient-to-br from-[#0F172A] to-[#1E293B] relative items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        <div className="z-10 text-center max-w-md animate-slideUpFadeIn">
          <img src="/assets/images/image1.png" alt="TransFlex Logo" className="h-16 mx-auto mb-8 bg-white p-2 rounded-xl shadow-lg" />
          <h1 className="text-4xl font-extrabold text-white mb-4">{t.auth.partnerPortal}</h1>
          <p className="text-white/60 text-lg">{t.auth.brandingDesc}</p>
        </div>
      </div>

      {/* Right side: Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 animate-fadeInScale">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden text-center">
            <img src="/assets/images/image2.png" alt="TransFlex Logo" className="h-12 mx-auto" />
          </div>

          <h2 className="text-3xl font-extrabold text-foreground mb-2">{t.auth.welcomeBack}</h2>
          <p className="text-text-secondary mb-8">{t.auth.signInSubtitle}</p>

          {error && (
            <div className="mb-6 p-4 bg-primary-red/10 border border-primary-red/20 rounded-xl flex items-center gap-3 text-primary-red text-sm font-bold animate-slideUpFadeIn">
              <span>⚠</span> {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-foreground mb-1.5">{t.auth.emailLabel}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 focus:border-primary-red focus:ring-2 focus:ring-primary-red/20 outline-none transition-all text-foreground bg-gray-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-foreground mb-1.5">{t.auth.passwordLabel}</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 dark:border-slate-700 focus:border-primary-red focus:ring-2 focus:ring-primary-red/20 outline-none transition-all text-foreground bg-gray-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none p-1 cursor-pointer"
                  tabIndex="-1"
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 dark:border-slate-600 accent-primary-red cursor-pointer"
                />
                <span className="text-sm text-text-secondary font-medium">{t.auth.rememberMe}</span>
              </label>
              <Link href="/auth/forgot-password" className="text-sm font-bold text-primary-red hover:text-primary-red/80 transition-colors">
                {t.auth.forgotPassword}
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-red hover:bg-primary-red/90 text-white font-bold py-3.5 rounded-xl shadow-[0_4px_14px_rgba(227,0,15,0.3)] hover:shadow-[0_6px_20px_rgba(227,0,15,0.4)] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-4 cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                t.auth.signInBtn
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-text-secondary font-medium">
            {t.auth.noAccount}{" "}
            <Link href="/auth/signup" className="text-primary-red font-bold hover:underline">
              {t.auth.signUpHere}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
