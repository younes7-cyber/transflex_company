"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";

export default function ForgotPasswordPage() {
  const { t } = useEntrepriseData();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState("request"); // "request" | "confirm" | "done"
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRequest = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) {
      setError(t.common.requiredField);
      return;
    }
    setLoading(true);
    try {
      await api.forgotPassword(email.trim().toLowerCase());
      setStep("confirm");
    } catch (err) {
      setError(err?.message || t.common.networkError);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(code.trim()) || newPassword.length < 8) {
      setError(t.auth.passwordMinLen);
      return;
    }
    setLoading(true);
    try {
      await api.resetPassword(email.trim().toLowerCase(), code.trim(), newPassword);
      setStep("done");
    } catch (err) {
      setError(err?.message || t.common.networkError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-dark-navy text-foreground">
      <header className="px-8 py-5 border-b border-gray-100 dark:border-slate-800 flex justify-center items-center bg-white/80 dark:bg-dark-surface/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <img src="/assets/images/image1.png" alt="TransFlex" className="h-8" />
          <span className="font-extrabold text-foreground tracking-tight">{t.auth.partnerPortal}</span>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-6 animate-fadeInScale">
        <div className="w-full max-w-md bg-white dark:bg-dark-card border border-gray-100 dark:border-slate-800 shadow-2xl rounded-3xl p-8 sm:p-10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto bg-gray-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 text-[24px]">
              🔒
            </div>
            <h1 className="text-2xl font-extrabold text-foreground mb-2">{t.auth.resetTitle}</h1>
            <p className="text-text-secondary text-sm">{t.auth.resetSubtitle}</p>
          </div>

          {step === "done" ? (
            <div className="text-center animate-slideUpFadeIn">
              <div className="bg-green/10 text-green border border-green/20 p-4 rounded-xl mb-6 text-sm font-bold">
                {t.auth.resetDoneMsg}
              </div>
              <Link href="/auth/login" className="block w-full bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-foreground font-bold py-3.5 rounded-xl transition-colors cursor-pointer">
                {t.auth.returnToLogin}
              </Link>
            </div>
          ) : step === "confirm" ? (
            <form onSubmit={handleConfirmReset} className="space-y-5 animate-slideUpFadeIn">
              <div className="bg-green/10 text-green border border-green/20 p-3.5 rounded-xl text-xs font-bold">
                {t.auth.resetSentMsg}
              </div>

              {error && (
                <div className="p-4 bg-primary-red/10 border border-primary-red/20 rounded-xl flex items-center gap-3 text-primary-red text-sm font-bold">
                  <span>⚠</span> {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-foreground mb-1.5">{t.auth.resetCodeLabel}</label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  minLength={6}
                  maxLength={6}
                  pattern="\d{6}"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 focus:border-primary-red outline-none text-foreground bg-gray-50 dark:bg-slate-800 font-mono text-center tracking-[0.4em]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-foreground mb-1.5">{t.auth.newPasswordLabel}</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 focus:border-primary-red outline-none text-foreground bg-gray-50 dark:bg-slate-800"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary-red hover:bg-primary-red/90 text-white font-bold py-3.5 rounded-xl shadow-[0_4px_14px_rgba(227,0,15,0.3)] transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  t.auth.confirmResetBtn
                )}
              </button>

              <div className="text-center">
                <Link href="/auth/login" className="text-sm font-bold text-text-secondary hover:text-foreground transition-colors">
                  {t.auth.backToLogin}
                </Link>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRequest} className="space-y-6">
              {error && (
                <div className="p-4 bg-primary-red/10 border border-primary-red/20 rounded-xl flex items-center gap-3 text-primary-red text-sm font-bold">
                  <span>⚠</span> {error}
                </div>
              )}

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

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary-red hover:bg-primary-red/90 text-white font-bold py-3.5 rounded-xl shadow-[0_4px_14px_rgba(227,0,15,0.3)] hover:shadow-[0_6px_20px_rgba(227,0,15,0.4)] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  t.auth.sendResetBtn
                )}
              </button>

              <div className="text-center mt-6">
                <Link href="/auth/login" className="text-sm font-bold text-text-secondary hover:text-foreground transition-colors flex items-center justify-center gap-2">
                  {t.auth.backToLogin}
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
