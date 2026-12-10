"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import TermsPopup from "../../components/auth/TermsPopup";
import { api, setPendingEmail } from "@/lib/api";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";

export default function SignupPage() {
  const router = useRouter();
  const { t } = useEntrepriseData();

  const [username, setUsername] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTermsPopup, setShowTermsPopup] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !companyName.trim() || !email.trim()) {
      setError(t.common.requiredField);
      return;
    }

    if (password.length < 8) {
      setError(t.auth.passwordMinLen);
      return;
    }

    if (password !== confirmPassword) {
      setError(t.auth.passwordMismatch);
      return;
    }

    if (!termsAccepted) {
      setError(t.auth.acceptTermsRequired);
      return;
    }

    setLoading(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      await api.signupEnterprise(
        normalizedEmail,
        password,
        companyName.trim(),
        username.trim()
      );
      setPendingEmail(normalizedEmail);
      router.push("/auth/verify");
    } catch (err) {
      setError(err?.message || t.common.networkError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-dark-navy text-foreground">
      {/* Navbar Minimal */}
      <header className="px-8 py-5 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-white/80 dark:bg-dark-surface/80 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <img src="/assets/images/image1.png" alt="TransFlex" className="h-8" />
          <span className="font-extrabold text-foreground tracking-tight hidden sm:inline">{t.auth.partnerPortal}</span>
        </div>
        <Link href="/auth/login" className="text-sm font-bold text-text-secondary hover:text-foreground transition-colors">
          {t.auth.alreadyAccount} <span className="text-primary-red">{t.auth.logIn}</span>
        </Link>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex justify-center py-10 px-4 sm:px-6 animate-slideUpFadeIn">
        <div className="w-full max-w-2xl bg-white dark:bg-dark-card lg:shadow-xl lg:border border-gray-100 dark:border-slate-800 rounded-3xl p-6 sm:p-10 lg:p-12">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-extrabold text-foreground mb-3">{t.auth.becomePartner}</h1>
            <p className="text-text-secondary">{t.auth.signupSubtitle}</p>
          </div>

          {error && (
            <div className="mb-8 p-4 bg-primary-red/10 border border-primary-red/20 rounded-xl flex items-center gap-3 text-primary-red text-sm font-bold animate-fadeInScale">
              <span>⚠</span> {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-foreground mb-1.5">{t.auth.fullNameLabel}</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 focus:border-primary-red focus:ring-2 focus:ring-primary-red/20 outline-none transition-all text-foreground bg-gray-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-foreground mb-1.5">{t.auth.companyNameLabel}</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 focus:border-primary-red focus:ring-2 focus:ring-primary-red/20 outline-none transition-all text-foreground bg-gray-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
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
                    minLength={8}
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

              <div>
                <label className="block text-sm font-bold text-foreground mb-1.5">{t.auth.confirmPasswordLabel}</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={8}
                    className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 dark:border-slate-700 focus:border-primary-red focus:ring-2 focus:ring-primary-red/20 outline-none transition-all text-foreground bg-gray-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none p-1 cursor-pointer"
                    tabIndex="-1"
                  >
                    {showConfirmPassword ? (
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
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-slate-800">
              <label className="flex items-start gap-3 cursor-pointer group">
                <div className="mt-1">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    required
                    className="w-5 h-5 rounded border-gray-300 dark:border-slate-600 accent-primary-red cursor-pointer"
                  />
                </div>
                <div className="text-sm text-text-secondary leading-relaxed">
                  {t.auth.termsPrefix}{" "}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setShowTermsPopup(true);
                    }}
                    className="font-bold text-primary-red hover:underline focus:outline-none cursor-pointer"
                  >
                    {t.auth.termsLink}
                  </button>
                  {" "}{t.auth.termsSuffix}
                </div>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-red hover:bg-primary-red/90 text-white font-extrabold text-lg py-4 rounded-xl shadow-[0_4px_14px_rgba(227,0,15,0.3)] hover:shadow-[0_6px_20px_rgba(227,0,15,0.4)] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-8 cursor-pointer"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                t.auth.createAccountBtn
              )}
            </button>
          </form>
        </div>
      </div>

      <TermsPopup
        isOpen={showTermsPopup}
        onClose={() => setShowTermsPopup(false)}
        onAccept={() => setTermsAccepted(true)}
      />
    </div>
  );
}
