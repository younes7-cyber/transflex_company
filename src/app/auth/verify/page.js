"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  api,
  clearPendingEmail,
  getPendingEmail,
  setTokens,
} from "@/lib/api";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";

export default function VerifyPage() {
  const router = useRouter();
  const { refreshAll, connectWs, t } = useEntrepriseData();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setEmail(getPendingEmail());
  }, []);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!email.trim() || !/^\d{6}$/.test(code.trim())) {
      setError(t.common.requiredField);
      return;
    }

    setVerifying(true);
    try {
      const res = await api.verifyEmail(email.trim(), code.trim());
      if (res?.access_token) {
        setTokens(res.access_token, res.refresh_token);
        clearPendingEmail();
        await refreshAll();
        connectWs();
        router.push("/dashboard");
      } else {
        setError(t.common.unexpectedError);
      }
    } catch (err) {
      setError(err?.message || t.common.networkError);
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      setError(t.common.requiredField);
      return;
    }
    setError("");
    setMessage("");
    setResending(true);
    try {
      await api.resendVerification(email.trim());
      setMessage(t.auth.verifyResent);
    } catch (err) {
      setError(err?.message || t.common.networkError);
    } finally {
      setResending(false);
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
        <div className="w-full max-w-md bg-white dark:bg-dark-card border border-gray-100 dark:border-slate-800 shadow-2xl rounded-3xl p-8 sm:p-10 text-center">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-primary-red/10 to-primary-orange/10 rounded-full flex items-center justify-center mb-6 animate-pulse-ring relative">
            <div className="text-[40px] absolute animate-float">✉️</div>
          </div>

          <h1 className="text-2xl font-extrabold text-foreground mb-3">{t.auth.verifyTitle}</h1>
          <p className="text-text-secondary mb-6 leading-relaxed">
            {t.auth.verifySubtitle} <br />
            <span className="font-bold text-foreground">{email || "operator@company.com"}</span>
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl text-sm font-bold bg-primary-red/10 border border-primary-red/20 text-primary-red">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-4 p-3 rounded-xl text-sm font-medium bg-green/10 text-green">
              {message}
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-4 text-left mb-4">
            {!getPendingEmail() && (
              <div>
                <label className="block text-sm font-bold text-foreground mb-1.5">{t.auth.emailLabel}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground outline-none focus:border-primary-red"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-foreground mb-1.5">{t.auth.verifyCodeLabel}</label>
              <input
                type="text"
                inputMode="numeric"
                required
                minLength={6}
                maxLength={6}
                pattern="\d{6}"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground text-center font-mono text-xl tracking-[0.4em] outline-none focus:border-primary-red"
              />
            </div>

            <button
              type="submit"
              disabled={verifying}
              className="w-full bg-primary-red hover:bg-primary-red/90 text-white font-bold py-3.5 rounded-xl shadow-[0_4px_14px_rgba(227,0,15,0.3)] transition-all cursor-pointer disabled:opacity-50"
            >
              {verifying ? t.common.loading : t.auth.verifyBtn}
            </button>
          </form>

          <div className="space-y-4">
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="w-full bg-white dark:bg-slate-800 border-2 border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 text-foreground font-bold py-3.5 rounded-xl transition-all cursor-pointer disabled:opacity-50"
            >
              {resending ? t.auth.sending : t.auth.resendBtn}
            </button>
            <Link href="/auth/login" className="block w-full text-sm font-bold text-text-secondary hover:text-foreground transition-colors">
              {t.auth.backToLogin}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
