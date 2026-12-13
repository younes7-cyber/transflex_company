"use client";

import { useEffect, useState } from "react";
import { XMarkIcon } from "@/components/Icons";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";

export default function AddDriverModal({
  isOpen,
  onClose,
  onDriverAdded,
  onDriverUpdated,
  initialDriver = null,
}) {
  const { t } = useEntrepriseData();
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    nom: "",
    telephone: "",
    email: "",
    numero_permis: "",
  });

  useEffect(() => {
    if (isOpen) {
      setErrors({});
      setSubmitError("");
      if (initialDriver) {
        setFormData({
          nom: initialDriver.nom || "",
          telephone: initialDriver.telephone || "",
          email: initialDriver.email || "",
          numero_permis: initialDriver.numero_permis || "",
        });
      } else {
        setFormData({ nom: "", telephone: "", email: "", numero_permis: "" });
      }
    }
  }, [isOpen, initialDriver]);

  if (!isOpen) return null;

  const validateForm = () => {
    const newErrors = {};
    if (!formData.nom.trim()) newErrors.nom = t.drivers.errName;
    const cleanedPhone = formData.telephone.replace(/[\s\-.()]/g, "");
    if (!/^(0[567]\d{8}|\+213[567]\d{8})$/.test(cleanedPhone)) {
      newErrors.telephone = t.drivers.errPhone;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(formData.email.trim())) {
      newErrors.email = t.drivers.errEmail;
    }
    if (!/^[a-zA-Z0-9]{6,40}$/.test(formData.numero_permis.trim())) {
      newErrors.numero_permis = t.drivers.errLicense;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const payload = {
        nom: formData.nom.trim(),
        telephone: formData.telephone.replace(/[\s\-.()]/g, ""),
        email: formData.email.trim().toLowerCase(),
        numero_permis: formData.numero_permis.trim().toUpperCase(),
      };
      const res = initialDriver
        ? await onDriverUpdated?.(initialDriver.id, payload)
        : await onDriverAdded?.(payload);
      if (res && !res.ok) {
        setSubmitError(res.error || t.common.unexpectedError);
        return;
      }
      setFormData({ nom: "", telephone: "", email: "", numero_permis: "" });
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
            {initialDriver ? t.drivers.modalEditTitle : t.drivers.modalAddTitle}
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
            <label className="block text-sm font-bold mb-1.5">{t.drivers.fullNameLabel}</label>
            <input
              required
              type="text"
              maxLength={100}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-primary-red text-foreground"
              value={formData.nom}
              onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
            />
            {errors.nom && <p className="text-xs text-primary-red mt-1">{errors.nom}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold mb-1.5">{t.drivers.phoneLabel}</label>
            <input
              required
              type="tel"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-primary-red text-foreground"
              value={formData.telephone}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  telephone: e.target.value.replace(/[^\d+]/g, ""),
                })
              }
            />
            {errors.telephone && <p className="text-xs text-primary-red mt-1">{errors.telephone}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold mb-1.5">{t.drivers.emailLabel}</label>
            <input
              required
              type="email"
              placeholder="chauffeur@exemple.com"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-primary-red text-foreground"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            {errors.email && <p className="text-xs text-primary-red mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold mb-1.5">{t.drivers.licenseLabel}</label>
            <input
              required
              type="text"
              maxLength={40}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-primary-red uppercase text-foreground"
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