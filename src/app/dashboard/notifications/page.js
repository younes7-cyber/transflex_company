"use client";

import Link from "next/link";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";
import { ExclamationTriangleIcon, BellIcon } from "@/components/Icons";

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead, settings } =
    useEntrepriseData();

  const themeMode = "light";
  const cardCls = "bg-white border-gray-100 text-foreground";
  const mutedCls = "text-text-secondary";

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Notifications</h1>
          <p className={`text-sm mt-1 ${mutedCls}`}>
            Alertes pannes, seuils d&apos;entretien (10 000 km) et trajets récurrents non générés.
          </p>
        </div>
        <button
          onClick={markAllNotificationsRead}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-primary-red/10 text-primary-red hover:bg-primary-red/20 transition cursor-pointer self-start"
        >
          Tout marquer comme lu
        </button>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={`p-5 rounded-2xl border shadow-sm transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardCls} ${
              !n.lue ? "border-l-4 border-l-primary-red" : "opacity-80"
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2.5 rounded-xl shrink-0 ${
                  n.type === "ALERTE_PANNE"
                    ? "bg-primary-red/15 text-primary-red"
                    : n.type === "ALERTE_ENTRETIEN"
                    ? "bg-accent-amber/20 text-amber-600"
                    : "bg-blue/15 text-blue"
                }`}
              >
                {n.type === "ALERTE_PANNE" ? (
                  <ExclamationTriangleIcon className="w-5 h-5" />
                ) : (
                  <BellIcon className="w-5 h-5" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-primary-red">
                    {n.type}
                  </span>
                  <span className={`text-xs ${mutedCls}`}>
                    • {new Date(n.created_at).toLocaleString("fr-FR")}
                  </span>
                  {!n.lue && (
                    <span className="w-2 h-2 rounded-full bg-primary-red" />
                  )}
                </div>
                <p className="text-sm font-semibold">{n.message}</p>
              </div>
            </div>

            {n.type === "ALERTE_PANNE" && (
              <Link
                href="/dashboard/assignments"
                className="px-4 py-2 rounded-xl bg-primary-red text-white text-xs font-bold shrink-0 text-center"
              >
                Gérer la panne
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
