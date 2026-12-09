"use client";

import { useState } from "react";
import { XMarkIcon } from "@/components/Icons";

export default function AddDriverModal({ isOpen, onClose, onDriverAdded }) {
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    nom: "",
    telephone: "",
    numero_permis: "",
  });

  if (!isOpen) return null;

  const validateForm = () => {
    const newErrors = {};
    if (!formData.nom.trim()) newErrors.nom = "Le nom complet est requis.";
    if (!/^(0|5|6|7)\d{8,9}$/.test(formData.telephone)) {
      newErrors.telephone = "Numéro algérien valide requis (ex: 0555123456).";
    }
    if (!/^[a-zA-Z0-9]{6,12}$/.test(formData.numero_permis)) {
      newErrors.numero_permis = "Numéro de permis alphanumérique requis.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (onDriverAdded) onDriverAdded(formData);
    setFormData({ nom: "", telephone: "", numero_permis: "" });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl text-foreground">
        <div className="flex justify-between items-center p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h2 className="text-xl font-extrabold">Ajouter un Chauffeur</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <XMarkIcon className="w-6 h-6 text-text-secondary" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-bold mb-1.5">Nom complet *</label>
            <input
              required
              type="text"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-red"
              value={formData.nom}
              onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
            />
            {errors.nom && <p className="text-xs text-primary-red mt-1">{errors.nom}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold mb-1.5">Téléphone (identifiant Driver) *</label>
            <input
              required
              type="tel"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-red"
              value={formData.telephone}
              onChange={(e) =>
                setFormData({ ...formData, telephone: e.target.value.replace(/\D/g, "") })
              }
            />
            {errors.telephone && <p className="text-xs text-primary-red mt-1">{errors.telephone}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold mb-1.5">Numéro de permis *</label>
            <input
              required
              type="text"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-red uppercase"
              value={formData.numero_permis}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  numero_permis: e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase(),
                })
              }
            />
            {errors.numero_permis && (
              <p className="text-xs text-primary-red mt-1">{errors.numero_permis}</p>
            )}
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
