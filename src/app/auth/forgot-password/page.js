"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleReset = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setSuccess(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <header className="px-8 py-5 border-b border-gray-100 flex justify-center items-center bg-white/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <img src="/assets/images/image1.png" alt="TransFlex" className="h-8" />
          <span className="font-extrabold text-foreground tracking-tight">Partner Portal</span>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-6 animate-fadeInScale">
        <div className="w-full max-w-md bg-white border border-gray-100 shadow-2xl rounded-3xl p-8 sm:p-10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto bg-gray-50 rounded-full flex items-center justify-center mb-4 text-[24px]">
              🔒
            </div>
            <h1 className="text-2xl font-extrabold text-foreground mb-2">Reset Password</h1>
            <p className="text-text-secondary text-sm">
              Enter your email address and we'll send you a link to reset your password.
            </p>
          </div>

          {success ? (
            <div className="text-center animate-slideUpFadeIn">
              <div className="bg-green/10 text-green border border-green/20 p-4 rounded-xl mb-6 text-sm font-bold">
                Check your email for a link to reset your password. If it doesn't appear within a few minutes, check your spam folder.
              </div>
              <Link href="/auth/login" className="block w-full bg-gray-100 hover:bg-gray-200 text-foreground font-bold py-3.5 rounded-xl transition-colors cursor-pointer">
                Return to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleReset} className="space-y-6">
              {error && (
                <div className="p-4 bg-primary-red/10 border border-primary-red/20 rounded-xl flex items-center gap-3 text-primary-red text-sm font-bold">
                  <span>⚠</span> {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-foreground mb-1.5">Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-red focus:ring-2 focus:ring-primary-red/20 outline-none transition-all text-foreground bg-gray-50 focus:bg-white"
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
                  "Send Reset Link"
                )}
              </button>

              <div className="text-center mt-6">
                <Link href="/auth/login" className="text-sm font-bold text-text-secondary hover:text-foreground transition-colors flex items-center justify-center gap-2">
                  ← Back to Login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
