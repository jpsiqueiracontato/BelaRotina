/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useRef } from 'react';
import { BabyProfile, UserProfile } from '@/lib/types';
import { calculateExactAge, formatDateToInput, formatDateToBR } from '@/lib/utils';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  babyProfile: BabyProfile;
  userProfile: UserProfile;
  onSaveBabyProfile: (updated: BabyProfile) => void;
  onSaveUserProfile: (updated: UserProfile) => void;
  initialTab?: 'baby' | 'user';
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  babyProfile,
  userProfile,
  onSaveBabyProfile,
  onSaveUserProfile,
  initialTab = 'baby',
}) => {
  const [activeTab, setActiveTab] = useState<'baby' | 'user'>(initialTab);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Baby profile state
  const [fullName, setFullName] = useState(babyProfile.fullName);
  const [name, setName] = useState(babyProfile.name);
  const initialBirthDateInput = formatDateToInput(babyProfile.birthDate) || '2026-07-08';
  const [birthDateInput, setBirthDateInput] = useState(initialBirthDateInput);
  const [ageLabel, setAgeLabel] = useState(() => calculateExactAge(initialBirthDateInput));
  const [weight, setWeight] = useState(babyProfile.weight);
  const [height, setHeight] = useState(babyProfile.height);
  const [photoUrl, setPhotoUrl] = useState(babyProfile.photoUrl);

  // User profile state
  const [userName, setUserName] = useState(userProfile.userName);
  const [role, setRole] = useState<'Mãe' | 'Pai' | 'Avó/Avô' | 'Babá' | 'Outro Tutor'>(userProfile.role || 'Mãe');

  // Adjust state during render when modal opens
  const [prevIsOpen, setPrevIsOpen] = useState(false);
  if (isOpen && !prevIsOpen) {
    setPrevIsOpen(true);
    setActiveTab(initialTab);
    setFullName(babyProfile.fullName || '');
    setName(babyProfile.name || '');
    const formattedDate = formatDateToInput(babyProfile.birthDate) || '2026-07-08';
    setBirthDateInput(formattedDate);
    setAgeLabel(calculateExactAge(formattedDate));
    setWeight(babyProfile.weight || 0);
    setHeight(babyProfile.height || 0);
    setPhotoUrl(babyProfile.photoUrl || '');

    setUserName(userProfile.userName || '');
    setRole(userProfile.role || 'Mãe');
  } else if (!isOpen && prevIsOpen) {
    setPrevIsOpen(false);
  }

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

    onSaveBabyProfile({
      ...babyProfile,
      fullName,
      name,
      ageLabel: finalCalculatedAge,
      birthDate: finalBirthDateFormatted,
      weight,
      height,
      photoUrl,
    });

    onSaveUserProfile({
      userName: userName.trim(),
      role,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-surface-dim w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5">
        {/* Modal Header */}
        <div className="flex justify-between items-center pb-3 border-b border-surface-container">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-2xl text-primary">settings</span>
            <h2 className="font-headline-md text-xl font-bold text-primary">
              Configurações
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex bg-surface-container-low p-1 rounded-2xl border border-surface-container">
          <button
            type="button"
            onClick={() => setActiveTab('baby')}
            className={`flex-1 py-2.5 px-3 rounded-xl font-label-md text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'baby'
                ? 'bg-white dark:bg-surface-container text-primary shadow-xs'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-base">child_care</span>
            Perfil do Bebê
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('user')}
            className={`flex-1 py-2.5 px-3 rounded-xl font-label-md text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'user'
                ? 'bg-white dark:bg-surface-container text-primary shadow-xs'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-base">person</span>
            Meu Perfil
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* TAB 1: Perfil do Bebê */}
          {activeTab === 'baby' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Photo Upload */}
              <div className="flex flex-col items-center justify-center gap-3 py-2 bg-surface-container-low p-4 rounded-2xl border border-dashed border-primary/30">
                <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-primary/20 shadow-md">
                    <img
                      src={photoUrl}
                      alt={name}
                      className="w-full h-full object-cover"
                    />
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
                <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-bold">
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
                <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-bold">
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
                  <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-bold">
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
                  <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-bold">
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
                  <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-bold">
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
                  <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-bold">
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
            </div>
          )}

          {/* TAB 2: Meu Perfil */}
          {activeTab === 'user' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div>
                <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-bold">
                  Nome do Usuário
                </label>
                <input
                  type="text"
                  placeholder="Ex: Mariana, João, Titia Ana"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3.5 text-primary font-semibold focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>

              <div>
                <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-bold">
                  Sua Função / Papel
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('Mãe')}
                    className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      role === 'Mãe'
                        ? 'bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-300 font-bold'
                        : 'bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-xl text-rose-600">
                      face_3
                    </span>
                    <span className="text-xs font-extrabold">Mãe</span>
                    <span className="text-[10px] text-rose-600/80 font-medium">
                      (Olá, Mamãe!)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('Pai')}
                    className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      role === 'Pai'
                        ? 'bg-blue-50 border-blue-500 text-blue-900 ring-2 ring-blue-300 font-bold'
                        : 'bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-xl text-blue-600">
                      face_6
                    </span>
                    <span className="text-xs font-extrabold">Pai</span>
                    <span className="text-[10px] text-blue-600/80 font-medium">
                      (Olá, Papai!)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('Avó/Avô')}
                    className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      role === 'Avó/Avô'
                        ? 'bg-purple-50 border-purple-500 text-purple-900 ring-2 ring-purple-300 font-bold'
                        : 'bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-xl text-purple-600">
                      elderly
                    </span>
                    <span className="text-xs font-extrabold">Avó / Avô</span>
                    <span className="text-[10px] text-purple-600/80 font-medium">
                      (Vovó/Vovô)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('Babá')}
                    className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      role === 'Babá'
                        ? 'bg-teal-50 border-teal-500 text-teal-900 ring-2 ring-teal-300 font-bold'
                        : 'bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-xl text-teal-600">
                      medical_services
                    </span>
                    <span className="text-xs font-extrabold">Babá</span>
                    <span className="text-[10px] text-teal-600/80 font-medium">
                      (Babá)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('Outro Tutor')}
                    className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      role === 'Outro Tutor'
                        ? 'bg-amber-50 border-amber-500 text-amber-900 ring-2 ring-amber-300 font-bold'
                        : 'bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-xl text-amber-600">
                      diversity_1
                    </span>
                    <span className="text-xs font-extrabold text-center leading-tight">
                      Outro Tutor
                    </span>
                    <span className="text-[10px] text-amber-700/80 font-medium text-center leading-tight">
                      (Titio/Titia)
                    </span>
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-surface-container-low border border-surface-container text-xs text-on-surface-variant flex items-start gap-2">
                <span className="material-symbols-outlined text-primary text-lg shrink-0 mt-0.5">
                  info
                </span>
                <span>
                  A opção escolhida definirá como o app cumprimentará você na tela de início.
                </span>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 rounded-2xl bg-surface-container text-on-surface font-label-md font-semibold hover:bg-surface-container-high transition-colors text-sm cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3.5 rounded-2xl bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container transition-colors shadow-lg shadow-primary/20 text-sm cursor-pointer"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
