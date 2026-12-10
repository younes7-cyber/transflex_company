"use client";

import { useEffect, useState } from "react";
import { XMarkIcon } from "@/components/Icons";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";

export default function AddVehicleModal({
  isOpen,
  onClose,
  onVehicleAdded,
  onVehicleUpdated,
  initialVehicle = null,
}) {
  const { t } = useEntrepriseData();
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    matricule: "",
    modele: "Toyota Coaster 30",
    capacite_max: "30",
    seuil_entretien_km: "10000",
  });

  useEffect(() => {
    if (isOpen) {
      setSubmitError("");
      if (initialVehicle) {
        setFormData({
          matricule: initialVehicle.matricule || "",
          modele: initialVehicle.modele || "",
          capacite_max: String(initialVehicle.capacite_max || 30),
          seuil_entretien_km: String(initialVehicle.seuil_entretien_km || 10000),
        });
      } else {
        setFormData({
          matricule: "",
          modele: "Toyota Coaster 30",
          capacite_max: "30",
          seuil_entretien_km: "10000",
        });
      }
    }
  }, [isOpen, initialVehicle]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (!formData.matricule.trim() || !formData.modele.trim()) {
      setSubmitError(t.common.requiredField);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        matricule: formData.matricule.trim().toUpperCase(),
        modele: formData.modele.trim(),
        capacite_max: Number(formData.capacite_max),
        seuil_entretien_km: Number(formData.seuil_entretien_km || 10000),
      };
      const res = initialVehicle
        ? await onVehicleUpdated?.(initialVehicle.id, payload)
        : await onVehicleAdded?.(payload);
      if (res && !res.ok) {
        setSubmitError(res.error || t.common.unexpectedError);
        return;
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-dark-card rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl text-foreground border border-gray-100 dark:border-slate-800">
        <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-slate-800 sticky top-0 bg-white dark:bg-dark-card z-10">
          <h2 className="text-xl font-extrabold">
            {initialVehicle ? t.vehicles.modalEditTitle : t.vehicles.modalAddTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
          >
            <XMarkIcon className="w-6 h-6 text-text-secondary" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {submitError && (
            <div className="p-3 rounded-xl bg-primary-red/10 border border-primary-red/20 text-primary-red text-xs font-bold">
              {submitError}
            </div>
          )}

          <div>
            <label className="block text-sm font-bold mb-1.5">{t.vehicles.plateLabel}</label>
            <input
              required
              type="text"
              maxLength={30}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-primary-red uppercase text-foreground"
              value={formData.matricule}
              onChange={(e) => setFormData({ ...formData, matricule: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-bold mb-1.5">{t.vehicles.modelLabel}</label>
            <input
              required
              type="text"
              maxLength={80}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-primary-red text-foreground"
              value={formData.modele}
              onChange={(e) => setFormData({ ...formData, modele: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold mb-1.5">{t.vehicles.capacityLabel}</label>
              <input
                required
                type="number"
                min="1"
                max="200"
                className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-primary-red text-foreground"
                value={formData.capacite_max}
                onChange={(e) => setFormData({ ...formData, capacite_max: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5">{t.vehicles.thresholdLabel}</label>
              <input
                required
                type="number"
                min="100"
                max="1000000"
                step="100"
                className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-primary-red text-foreground"
                value={formData.seuil_entretien_km}
                onChange={(e) => setFormData({ ...formData, seuil_entretien_km: e.target.value })}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 dark:border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 font-bold text-text-secondary hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 font-bold text-white bg-primary-red hover:bg-primary-red/90 rounded-xl shadow-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? t.common.saving : t.common.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
