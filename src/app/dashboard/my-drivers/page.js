"use client";

import { useState } from "react";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";
import AddDriverModal from "@/components/AddDriverModal";
import { StarIcon } from "@/components/Icons";

export default function MyDriversPage() {
  const { drivers, addDriver, toggleDriverSuspend, settings } = useEntrepriseData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const cardCls = "bg-white border-gray-100 text-foreground";
  const mutedCls = "text-text-secondary";

  const handleToggleSuspend = (driverId) => {
    const res = toggleDriverSuspend(driverId);
    if (!res.ok) {
      setFeedback({ type: "error", text: res.error });
    } else if (res.warning) {
      setFeedback({ type: "warning", text: `Chauffeur suspendu. ${res.warning}` });
    } else {
      setFeedback({ type: "success", text: "Statut du chauffeur mis à jour." });
    }
  };

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Mes Chauffeurs</h1>
          <p className={`text-sm mt-1 ${mutedCls}`}>
            Gestion des comptes Driver, statuts (DISPONIBLE / EN_TRAJET / SUSPENDU), trajets effectués et notes.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-primary-red text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-primary-red/90 transition-colors shadow-sm cursor-pointer"
        >
          + Ajouter un Chauffeur
        </button>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl text-sm font-semibold border flex items-center justify-between ${
            feedback.type === "error"
              ? "bg-primary-red/10 border-primary-red/20 text-primary-red"
              : feedback.type === "warning"
              ? "bg-accent-amber/15 border-accent-amber/30 text-amber-700"
              : "bg-green/10 border-green/20 text-green"
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="font-bold ml-4 cursor-pointer">
            ✕
          </button>
        </div>
      )}

      <div className={`rounded-2xl shadow-sm border overflow-hidden ${cardCls}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b bg-gray-50 border-gray-100">
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>Chauffeur</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>Téléphone</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>Permis</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>Trajets</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>Note moyenne</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>Statut</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider text-right ${mutedCls}`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {drivers.map((driver) => (
                <tr key={driver.id} className="hover:bg-gray-50/60">
                  <td className="px-6 py-4 font-bold">{driver.nom}</td>
                  <td className={`px-6 py-4 font-mono text-sm ${mutedCls}`}>{driver.telephone}</td>
                  <td className={`px-6 py-4 font-mono text-sm ${mutedCls}`}>{driver.numero_permis}</td>
                  <td className="px-6 py-4 font-bold">{driver.nombre_trajets_effectues}</td>
                  <td className="px-6 py-4">
                    {driver.note_moyenne === null ? (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue/10 text-blue">
                        Nouveau
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-bold text-sm">
                        <StarIcon className="w-4 h-4 text-accent-amber" />
                        {driver.note_moyenne.toFixed(1)}
                        <span className={`text-xs font-normal ${mutedCls}`}>({driver.nombre_notes})</span>
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        driver.statut === "DISPONIBLE"
                          ? "bg-green/15 text-green"
                          : driver.statut === "EN_TRAJET"
                          ? "bg-blue/15 text-blue"
                          : "bg-primary-red/15 text-primary-red"
                      }`}
                    >
                      {driver.statut}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleToggleSuspend(driver.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        driver.statut === "SUSPENDU"
                          ? "bg-green/15 text-green hover:bg-green/25"
                          : "bg-primary-red/10 text-primary-red hover:bg-primary-red/20"
                      }`}
                    >
                      {driver.statut === "SUSPENDU" ? "Réactiver" : "Suspendre"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AddDriverModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onDriverAdded={addDriver}
      />
    </div>
  );
}
