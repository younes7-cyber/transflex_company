"use client";

import { useState } from "react";
import Link from "next/link";

export default function VerifyPage() {
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState("");

  const handleResend = () => {
    setResending(true);
    setMessage("Verification email resent. Please check your inbox.");
    setResending(false);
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
        <div className="w-full max-w-md bg-white border border-gray-100 shadow-2xl rounded-3xl p-8 sm:p-10 text-center">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-primary-red/10 to-primary-orange/10 rounded-full flex items-center justify-center mb-6 animate-pulse-ring relative">
            <div className="text-[40px] absolute animate-float">✉️</div>
          </div>

          <h1 className="text-2xl font-extrabold text-foreground mb-3">Verify your email</h1>
          <p className="text-text-secondary mb-6 leading-relaxed">
            We've sent a verification link to <br />
            <span className="font-bold text-foreground">operator@company.com</span>
          </p>

          <div className="bg-gray-50 rounded-xl p-4 mb-8 text-sm text-text-secondary border border-gray-100">
            Click the link in the email to activate your account. This page will automatically update once you're verified.
          </div>

          {message && (
            <div className="mb-6 p-3 rounded-xl text-sm font-medium bg-green/10 text-green">
              {message}
            </div>
          )}

          <div className="space-y-4">
            <button
              onClick={handleResend}
              disabled={resending}
              className="w-full bg-white border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-foreground font-bold py-3.5 rounded-xl transition-all cursor-pointer disabled:opacity-50"
            >
              {resending ? "Sending..." : "Resend Email"}
            </button>
            <Link href="/auth/login" className="block w-full text-sm font-bold text-text-secondary hover:text-foreground transition-colors">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
