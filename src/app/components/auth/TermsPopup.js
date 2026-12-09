"use client";

import { useEffect, useState } from "react";

export default function TermsPopup({ isOpen, onClose, onAccept }) {
  const [content, setContent] = useState("");

  useEffect(() => {
    if (isOpen && !content) {
      // Fetch the terms content when opened
      fetch("/assets/18-07-Edited.txt")
        .then((res) => res.text())
        .then((text) => setContent(text))
        .catch((err) => console.error("Failed to load terms:", err));
    }
  }, [isOpen, content]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeInScale">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden mx-4 animate-slideUpFadeIn">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <h2 className="text-xl font-bold text-foreground">شروط وأحكام الاستخدام</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-500 transition-colors"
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
          ) : (
            <div className="flex items-center justify-center h-40">
              <div className="w-8 h-8 border-4 border-gray-200 border-t-primary-red rounded-full animate-spin"></div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-gray-50 flex gap-4 justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl text-text-secondary font-medium hover:bg-gray-200 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onAccept();
              onClose();
            }}
            className="px-8 py-2.5 rounded-xl font-bold text-white bg-primary-red hover:bg-primary-red/90 transition-all shadow-lg shadow-primary-red/20 cursor-pointer"
          >
            I Accept
          </button>
        </div>
      </div>
    </div>
  );
}
