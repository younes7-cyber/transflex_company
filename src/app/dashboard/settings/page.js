"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";
import { MoonIcon, SunIcon } from "@/components/Icons";

export default function SettingsPage() {
  const router = useRouter();
  const { settings, setSettings, saveProfile, logoutUser, t } = useEntrepriseData();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const cardCls = "bg-white dark:bg-dark-card border-gray-100 dark:border-slate-800 text-foreground";
  const mutedCls = "text-text-secondary";

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSaved(false);
    if (!settings.companyName.trim()) {
      setError(t.common.requiredField);
      return;
    }
    setSaving(true);
    try {
      const res = await saveProfile({
        companyName: settings.companyName.trim(),
        phone: settings.phone,
        city: settings.city,
      });
      if (!res.ok) {
        setError(res.error);
      } else {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    router.push("/auth/login");
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{t.settings.title}</h1>
        <p className={`text-sm mt-1 ${mutedCls}`}>{t.settings.subtitle}</p>
      </div>

      {/* Appearance & Language */}
      <div className={`rounded-2xl border p-6 shadow-sm space-y-5 ${cardCls}`}>
        <h2 className="font-extrabold text-base">{t.settings.uiPrefs}</h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-bold text-sm">{t.settings.themeTitle}</p>
            <p className={`text-xs ${mutedCls}`}>{t.settings.themeDesc}</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSettings({ themeMode: "light" })}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer border transition ${
                settings.themeMode === "light"
                  ? "bg-primary-red text-white border-primary-red"
                  : "bg-gray-100 dark:bg-slate-800 text-foreground border-gray-200 dark:border-slate-700"
              }`}
            >
              <SunIcon className="w-4 h-4" /> {t.settings.light}
            </button>
            <button
              type="button"
              onClick={() => setSettings({ themeMode: "dark" })}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer border transition ${
                settings.themeMode === "dark"
                  ? "bg-primary-red text-white border-primary-red"
                  : "bg-gray-100 dark:bg-slate-800 text-foreground border-gray-200 dark:border-slate-700"
              }`}
            >
              <MoonIcon className="w-4 h-4" /> {t.settings.dark}
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-gray-100 dark:border-slate-800">
          <div>
            <p className="font-bold text-sm">{t.settings.languageTitle}</p>
            <p className={`text-xs ${mutedCls}`}>{t.settings.languageDesc}</p>
          </div>
          <select
            value={settings.locale}
            onChange={(e) => setSettings({ locale: e.target.value })}
            className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground text-sm font-semibold"
          >
            <option value="fr">Français</option>
            <option value="ar">العربية (Arabe)</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>

      {/* Company Profile */}
      <form onSubmit={handleSave} className={`rounded-2xl border p-6 shadow-sm space-y-4 ${cardCls}`}>
        <h2 className="font-extrabold text-base">{t.settings.companyProfile}</h2>

        {error && (
          <div className="p-3 rounded-xl bg-primary-red/10 border border-primary-red/20 text-primary-red text-xs font-bold">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">{t.settings.companyName}</label>
            <input
              required
              type="text"
              maxLength={100}
              value={settings.companyName}
              onChange={(e) => setSettings({ companyName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">{t.settings.email}</label>
            <input
              type="email"
              readOnly
              value={settings.email}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800/60 text-text-secondary text-sm cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">{t.settings.phone}</label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => setSettings({ phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">{t.settings.city}</label>
            <input
              type="text"
              value={settings.city}
              onChange={(e) => setSettings({ city: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-primary-red text-white font-bold text-sm hover:bg-primary-red/90 cursor-pointer disabled:opacity-60"
          >
            {saving ? t.common.saving : t.settings.saveChanges}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="px-5 py-2.5 rounded-xl border border-primary-red/30 text-primary-red font-bold text-sm hover:bg-primary-red/10 cursor-pointer"
          >
            {t.nav.logout}
          </button>
        </div>

        {saved && (
          <p className="text-xs font-bold text-green">{t.settings.savedMsg}</p>
        )}
      </form>
    </div>
  );
}
