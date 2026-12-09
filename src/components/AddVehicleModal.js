"use client";

import { useState } from "react";
import { XMarkIcon } from "@/components/Icons";

export default function AddVehicleModal({ isOpen, onClose, onVehicleAdded }) {
  const [formData, setFormData] = useState({
    matricule: "",
    modele: "Toyota Coaster 30",
    capacite_max: "30",
    seuil_entretien_km: "10000",
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.matricule.trim()) return;
    if (onVehicleAdded) onVehicleAdded(formData);
    setFormData({
      matricule: "",
      modele: "Toyota Coaster 30",
      capacite_max: "30",
      seuil_entretien_km: "10000",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl text-foreground">
        <div className="flex justify-between items-center p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h2 className="text-xl font-extrabold">Ajouter un Véhicule</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <XMarkIcon className="w-6 h-6 text-text-secondary" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-bold mb-1.5">Matricule (unique) *</label>
            <input
              required
              type="text"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-red"
              value={formData.matricule}
              onChange={(e) => setFormData({ ...formData, matricule: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-bold mb-1.5">Modèle *</label>
            <input
              required
              type="text"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-red"
              value={formData.modele}
              onChange={(e) => setFormData({ ...formData, modele: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold mb-1.5">Capacité max *</label>
              <input
                required
                type="number"
                min="4"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-red"
                value={formData.capacite_max}
                onChange={(e) => setFormData({ ...formData, capacite_max: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5">Seuil entretien (km) *</label>
              <input
                required
                type="number"
                min="1000"
                step="500"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-red"
                value={formData.seuil_entretien_km}
                onChange={(e) => setFormData({ ...formData, seuil_entretien_km: e.target.value })}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 font-bold text-text-secondary hover:bg-gray-100 rounded-xl cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 font-bold text-white bg-primary-red hover:bg-primary-red/90 rounded-xl shadow-sm cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
