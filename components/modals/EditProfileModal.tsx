/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useRef } from 'react';
import { BabyProfile } from '@/lib/types';
import { calculateExactAge, formatDateToInput, formatDateToBR } from '@/lib/utils';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: BabyProfile;
  onSave: (updated: BabyProfile) => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSave,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(profile.fullName);
  const [name, setName] = useState(profile.name);
  
  // Format birthDate to YYYY-MM-DD input string
  const initialBirthDateInput = formatDateToInput(profile.birthDate) || '2026-07-08';
  const [birthDateInput, setBirthDateInput] = useState(initialBirthDateInput);
  
  const [ageLabel, setAgeLabel] = useState(() => calculateExactAge(initialBirthDateInput));
  const [weight, setWeight] = useState(profile.weight);
  const [height, setHeight] = useState(profile.height);
  const [photoUrl, setPhotoUrl] = useState(profile.photoUrl);

  if (!isOpen) return null;

  const handleBirthDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDateStr = e.target.value;
    setBirthDateInput(newDateStr);
    if (newDateStr) {
      const calculated = calculateExactAge(newDateStr);
      setAgeLabel(calculated);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setPhotoUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalBirthDateFormatted = formatDateToBR(birthDateInput) || birthDateInput;
    const finalCalculatedAge = calculateExactAge(birthDateInput);

    onSave({
      ...profile,
      fullName,
      name,
      ageLabel: finalCalculatedAge,
      birthDate: finalBirthDateFormatted,
      weight,
      height,
      photoUrl,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-surface-dim w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-surface-container">
          <h2 className="font-headline-md text-xl font-bold text-primary">
            Editar Perfil do Bebê
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Gallery Photo Upload Section */}
          <div className="flex flex-col items-center justify-center gap-3 py-2 bg-surface-container-low p-4 rounded-2xl border border-dashed border-primary/30">
            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-primary/20 shadow-md bg-indigo-50 flex items-center justify-center text-indigo-600">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={name || 'Bebê'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="material-symbols-outlined text-4xl">child_care</span>
                )}
              </div>
              <div className="absolute inset-0 rounded-full bg-black/40 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="material-symbols-outlined text-2xl">photo_camera</span>
                <span className="text-[10px] font-bold">Alterar</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-white border border-surface-container hover:bg-primary/5 text-primary rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg text-blue-600">
                photo_library
              </span>
              Escolher Foto da Galeria
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </div>

          <div>
            <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1">
              Nome de Exibição
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-primary font-semibold focus:outline-none focus:ring-2 focus:ring-primary text-sm"
              required
            />
          </div>

          <div>
            <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1">
              Nome Completo
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-primary font-semibold focus:outline-none focus:ring-2 focus:ring-primary text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1">
                Data de Nascimento
              </label>
              <input
                type="date"
                value={birthDateInput}
                onChange={handleBirthDateChange}
                className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-primary font-semibold focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                required
              />
            </div>

            <div>
              <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1">
                Idade Calculada
              </label>
              <input
                type="text"
                value={ageLabel}
                readOnly
                className="w-full bg-surface-container/60 border border-surface-container rounded-2xl p-3 text-primary font-bold text-sm cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1">
                Peso (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-primary font-semibold focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                required
              />
            </div>

            <div>
              <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1">
                Altura (cm)
              </label>
              <input
                type="number"
                step="0.5"
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-primary font-semibold focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                required
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 rounded-2xl bg-surface-container text-on-surface font-label-md font-semibold hover:bg-surface-container-high transition-colors text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3.5 rounded-2xl bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container transition-colors shadow-lg shadow-primary/20 text-sm"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
