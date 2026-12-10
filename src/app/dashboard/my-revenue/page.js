"use client";

import { useEffect, useState } from "react";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";
import { getIntlLocale } from "@/lib/i18n";

function getAlgiersDateString(dateInput) {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Algiers",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(dateInput ? new Date(dateInput) : new Date());
  } catch {
    return "";
  }
}

function getAlgiersMonthString(dateInput) {
  return getAlgiersDateString(dateInput).slice(0, 7);
}

export default function MyRevenuePage() {
  const { transactions, routes, drivers, vehicles, settings, loading, t } =
    useEntrepriseData();
  const [period, setPeriod] = useState("mois");
  const [todayYmd, setTodayYmd] = useState("");
  const [monthYm, setMonthYm] = useState("");

  useEffect(() => {
    setTodayYmd(getAlgiersDateString());
    setMonthYm(getAlgiersMonthString());
  }, []);

  const cardCls = "bg-white dark:bg-dark-card border-gray-100 dark:border-slate-800 text-foreground";
  const mutedCls = "text-text-secondary";

  const scoped =
    period === "jour"
      ? todayYmd
        ? transactions.filter((tr) => getAlgiersDateString(tr.date_paiement) === todayYmd)
        : []
      : monthYm
      ? transactions.filter((tr) => getAlgiersMonthString(tr.date_paiement) === monthYm)
      : [];

  const totalAmount = scoped.reduce((sum, tr) => sum + tr.montant, 0);

  const byRoute = routes
    .map((r) => {
      const items = scoped.filter((tr) => tr.id_route === r.id);
      return {
        id: r.id,
        name: r.nom_route,
        tickets: items.length,
        total: items.reduce((s, x) => s + x.montant, 0),
      };
    })
    .filter((x) => x.tickets > 0);

  const byDriver = drivers
    .map((d) => {
      const items = scoped.filter((tr) => tr.id_driver === d.id);
      return {
        id: d.id,
        name: d.nom,
        tickets: items.length,
        total: items.reduce((s, x) => s + x.montant, 0),
      };
    })
    .filter((x) => x.tickets > 0);

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t.revenue.title}
          </h1>
          <p className={`text-sm mt-1 ${mutedCls}`}>{t.revenue.subtitle}</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setPeriod("jour")}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              period === "jour" ? "bg-primary-red text-white" : `${cardCls} border`
            }`}
          >
            {t.revenue.today}
          </button>
          <button
            onClick={() => setPeriod("mois")}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              period === "mois" ? "bg-primary-red text-white" : `${cardCls} border`
            }`}
          >
            {t.revenue.thisMonth}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`p-5 rounded-2xl border shadow-sm ${cardCls}`}>
          <p className={`text-xs font-bold uppercase ${mutedCls}`}>{t.revenue.totalCollected}</p>
          <p className="text-3xl font-extrabold mt-2 text-primary-red">
            {totalAmount.toLocaleString()} {t.common.da}
          </p>
        </div>
        <div className={`p-5 rounded-2xl border shadow-sm ${cardCls}`}>
          <p className={`text-xs font-bold uppercase ${mutedCls}`}>{t.revenue.paidTickets}</p>
          <p className="text-3xl font-extrabold mt-2">{scoped.length}</p>
        </div>
        <div className={`p-5 rounded-2xl border shadow-sm ${cardCls}`}>
          <p className={`text-xs font-bold uppercase ${mutedCls}`}>{t.revenue.paymentMode}</p>
          <p className="text-xl font-extrabold mt-2 text-green">{t.revenue.cashOnBoardOnly}</p>
        </div>
      </div>

      {/* Aggregations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${cardCls}`}>
          <h2 className="font-extrabold text-base">{t.revenue.byRoute}</h2>
          {byRoute.length === 0 ? (
            <p className={`text-xs ${mutedCls}`}>{t.revenue.empty}</p>
          ) : (
            byRoute.map((item) => (
              <div key={item.id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-bold">{item.name}</span>
                  <span className="font-extrabold">
                    {item.total.toLocaleString()} {t.common.da} ({item.tickets} {t.revenue.tickets})
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-gray-200/70 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary-red to-primary-orange rounded-full"
                    style={{ width: `${Math.round((item.total / Math.max(totalAmount, 1)) * 100)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${cardCls}`}>
          <h2 className="font-extrabold text-base">{t.revenue.byDriver}</h2>
          {byDriver.length === 0 ? (
            <p className={`text-xs ${mutedCls}`}>{t.revenue.empty}</p>
          ) : (
            byDriver.map((item) => (
              <div key={item.id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-bold">{item.name}</span>
                  <span className="font-extrabold text-green">
                    {item.total.toLocaleString()} {t.common.da} ({item.tickets} {t.revenue.tickets})
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-gray-200/70 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full bg-green rounded-full"
                    style={{ width: `${Math.round((item.total / Math.max(totalAmount, 1)) * 100)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Journal */}
      <div className={`rounded-2xl border shadow-sm overflow-hidden ${cardCls}`}>
        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800">
          <h2 className="font-extrabold text-base">{t.revenue.journalTitle}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b bg-gray-50 dark:bg-slate-800/60 border-gray-100 dark:border-slate-800">
                <th className={`px-6 py-3 text-xs font-bold uppercase ${mutedCls}`}>{t.revenue.colTicket}</th>
                <th className={`px-6 py-3 text-xs font-bold uppercase ${mutedCls}`}>{t.revenue.colClient}</th>
                <th className={`px-6 py-3 text-xs font-bold uppercase ${mutedCls}`}>{t.revenue.colDriverBus}</th>
                <th className={`px-6 py-3 text-xs font-bold uppercase ${mutedCls}`}>{t.revenue.colRoute}</th>
                <th className={`px-6 py-3 text-xs font-bold uppercase ${mutedCls}`}>{t.revenue.colDate}</th>
                <th className={`px-6 py-3 text-xs font-bold uppercase text-right ${mutedCls}`}>{t.revenue.colAmount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {loading && scoped.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`px-6 py-8 text-center text-sm ${mutedCls}`}>
                    {t.common.loading}
                  </td>
                </tr>
              ) : scoped.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`px-6 py-8 text-center text-sm ${mutedCls}`}>
                    {t.revenue.empty}
                  </td>
                </tr>
              ) : (
                scoped.map((tr) => {
                  const drv = drivers.find((d) => d.id === tr.id_driver);
                  const veh = vehicles.find((v) => v.id === tr.id_vehicule);
                  const route = routes.find((r) => r.id === tr.id_route);
                  return (
                    <tr key={tr.id} className="hover:bg-gray-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-6 py-3.5 font-mono text-xs font-bold">{tr.id_ticket}</td>
                      <td className="px-6 py-3.5 text-sm font-semibold">{tr.client_nom}</td>
                      <td className={`px-6 py-3.5 text-xs ${mutedCls}`}>
                        {drv?.nom || tr.recu?.nom_driver || tr.id_driver} •{" "}
                        {veh?.matricule || tr.recu?.matricule || tr.id_vehicule}
                      </td>
                      <td className="px-6 py-3.5 text-xs font-medium">
                        {route?.nom_route || tr.recu?.nom_route || tr.id_route}
                      </td>
                      <td className={`px-6 py-3.5 text-xs ${mutedCls}`}>
                        {new Date(tr.date_paiement).toLocaleString(
                          getIntlLocale(settings.locale),
                          { timeZone: "Africa/Algiers" }
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-right font-extrabold text-green">
                        +{tr.montant} {t.common.da}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}