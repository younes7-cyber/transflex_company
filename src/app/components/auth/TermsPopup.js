"use client";

import { useEffect, useState } from "react";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";

export default function TermsPopup({ isOpen, onClose, onAccept }) {
  const { t } = useEntrepriseData();
  const [content, setContent] = useState("");
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (isOpen && !content) {
      fetch("/assets/18-07-Edited.txt")
        .then((res) => {
          if (!res.ok) throw new Error("Failed");
          return res.text();
        })
        .then((text) => setContent(text))
        .catch(() => setLoadError(true));
    }
  }, [isOpen, content]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeInScale">
      <div className="bg-white dark:bg-dark-card rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden mx-4 animate-slideUpFadeIn border border-gray-100 dark:border-slate-800">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between bg-gray-50/50 dark:bg-slate-800/50">
          <h2 className="text-xl font-bold text-foreground">{t.auth.termsTitle}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-500 dark:text-gray-300 transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto flex-1 text-right" dir="rtl">
          {content ? (
            <div className="prose prose-sm max-w-none text-text-secondary leading-relaxed whitespace-pre-wrap font-sans">
              {content}
            </div>
          ) : loadError ? (
            <p className="text-sm text-primary-red text-center">{t.common.unexpectedError}</p>
          ) : (
            <div className="flex items-center justify-center h-40">
              <div className="w-8 h-8 border-4 border-gray-200 dark:border-slate-700 border-t-primary-red rounded-full animate-spin"></div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50 flex gap-4 justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl text-text-secondary font-medium hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {t.common.cancel}
          </button>
          <button
            onClick={() => {
              onAccept();
              onClose();
            }}
            className="px-8 py-2.5 rounded-xl font-bold text-white bg-primary-red hover:bg-primary-red/90 transition-all shadow-lg shadow-primary-red/20 cursor-pointer"
          >
            {t.auth.termsAccept}
          </button>
        </div>
      </div>
    </div>
  );
}
