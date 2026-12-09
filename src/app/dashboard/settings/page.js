"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";
import { MoonIcon, SunIcon } from "@/components/Icons";

export default function SettingsPage() {
  const router = useRouter();
  const { settings, setSettings } = useEntrepriseData();
  const [saved, setSaved] = useState(false);

  const themeMode = "light";
  const cardCls = "bg-white border-gray-100 text-foreground";
  const mutedCls = "text-text-secondary";

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Paramètres</h1>
        <p className={`text-sm mt-1 ${mutedCls}`}>
          Profil entreprise, mode sombre/clair, langue (FR / EN / AR) et déconnexion.
        </p>
      </div>

      {/* Appearance & Language */}
      <div className={`rounded-2xl border p-6 shadow-sm space-y-5 ${cardCls}`}>
        <h2 className="font-extrabold text-base">Préférences d&apos;interface</h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-bold text-sm">Thème (Dark / Light Mode)</p>
            <p className={`text-xs ${mutedCls}`}>
              Appliqué immédiatement à tout le portail entreprise.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSettings({ ...settings, themeMode: "light" })}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer ${
                "bg-white text-foreground"
              }`}
            >
              <SunIcon className="w-4 h-4" /> Clair
            </button>
            <button
              type="button"
              onClick={() => setSettings({ ...settings, themeMode: "dark" })}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer ${
                "bg-gray-100 text-gray-700"
              }`}
            >
              <MoonIcon className="w-4 h-4" /> Sombre
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-gray-100/20">
          <div>
            <p className="font-bold text-sm">Langue</p>
            <p className={`text-xs ${mutedCls}`}>Français, Arabe ou Anglais.</p>
          </div>
          <select
            value={settings.locale}
            onChange={(e) => setSettings({ ...settings, locale: e.target.value })}
            className="px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground text-sm font-semibold"
          >
            <option value="fr">Français</option>
            <option value="ar">العربية (Arabe)</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>

      {/* Company Profile */}
      <form onSubmit={handleSave} className={`rounded-2xl border p-6 shadow-sm space-y-4 ${cardCls}`}>
        <h2 className="font-extrabold text-base">Profil Entreprise</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">Nom de l&apos;entreprise</label>
            <input
              type="text"
              value={settings.companyName}
              onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">Email</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">Téléphone</label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">Ville</label>
            <input
              type="text"
              value={settings.city}
              onChange={(e) => setSettings({ ...settings, city: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-primary-red text-white font-bold text-sm hover:bg-primary-red/90 cursor-pointer"
          >
            Enregistrer les modifications
          </button>

          <button
            type="button"
            onClick={() => router.push("/auth/login")}
            className="px-5 py-2.5 rounded-xl border border-primary-red/30 text-primary-red font-bold text-sm hover:bg-primary-red/10 cursor-pointer"
          >
            Déconnexion
          </button>
        </div>

        {saved && (
          <p className="text-xs font-bold text-green">Préférences enregistrées localement.</p>
        )}
      </form>
    </div>
  );
}
