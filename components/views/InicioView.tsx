'use client';

import React from 'react';
import { ActivityItem, BabyProfile, TabType, UserProfile } from '@/lib/types';
import { BabyBottleIcon, BabyDiaperIcon, BreastPumpIcon } from '@/components/icons/BabyIcons';

interface InicioViewProps {
  profile: BabyProfile;
  userProfile?: UserProfile;
  activities: ActivityItem[];
  setActiveTab: (tab: TabType) => void;
  onOpenAddModal: (type?: ActivityItem['type'], hideTypeSelector?: boolean) => void;
  onOpenFinishModal: (activity: ActivityItem) => void;
  onDeleteActivity: (id: string) => void;
}

export const InicioView: React.FC<InicioViewProps> = ({
  profile,
  userProfile,
  activities,
  setActiveTab,
  onOpenAddModal,
  onOpenFinishModal,
}) => {
  const activeSleep = activities.find((a) => a.type === 'sono' && a.inProgress);
  const activeCry = activities.find((a) => a.type === 'choro' && a.inProgress);

  const getGreeting = () => {
    if (!userProfile) return 'Olá, Mamãe!';
    const role = userProfile.role;
    const uName = userProfile.userName ? ` ${userProfile.userName}` : '';
    if (role === 'Pai') return `Olá, Papai${uName}!`;
    if (role === 'Avó/Avô') return `Olá, Vovó/Vovô${uName}!`;
    if (role === 'Babá') return `Olá, Babá${uName}!`;
    if (role === 'Outro Tutor') return `Olá, Titio(a)${uName}!`;
    return `Olá, Mamãe${uName}!`;
  };

  return (
    <div className="flex-grow max-w-4xl mx-auto w-full flex flex-col gap-7 pb-28 md:pb-12 pt-3 md:pt-6">
      {/* Welcome Message */}
      <section className="animate-in fade-in duration-300">
        <h2 className="font-headline-lg-mobile md:font-headline-lg text-2xl md:text-3xl font-extrabold text-primary tracking-tight">
          {getGreeting()}
        </h2>
        <p className="font-body-md text-base text-on-surface-variant/90 mt-1">
          Pronto para acompanhar o dia do <span className="font-bold text-primary">{profile.name}</span>?
        </p>
      </section>

      {/* Quick Action Grid (Bento Style with Active States) */}
      <section className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 sm:gap-3.5">
        {/* Sono Card */}
        <button
          onClick={() => {
            if (activeSleep) {
              onOpenFinishModal(activeSleep);
            } else {
              onOpenAddModal('sono', true);
            }
          }}
          className={`relative flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl sm:rounded-[2rem] transition-all duration-200 cursor-pointer group shadow-xs hover:shadow-md ${
            activeSleep
              ? 'bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#312E81] border-2 border-indigo-400 text-white ring-2 ring-indigo-400/40 shadow-indigo-950/40 scale-[1.02]'
              : 'bg-gradient-to-br from-[#EEF2FF] to-[#E0E7FF] border border-[#C7D2FE]/70 hover:scale-[1.02] active:scale-95'
          }`}
        >
          <div
            className={`w-11 h-11 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform ${
              activeSleep ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/30 animate-pulse' : 'bg-white text-[#4338CA]'
            }`}
          >
            <span
              className="material-symbols-outlined text-2xl sm:text-3xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              bedtime
            </span>
          </div>

          <span
            className={`font-label-md text-xs sm:text-sm font-extrabold mt-2 ${
              activeSleep ? 'text-white' : 'text-[#3730A3]'
            }`}
          >
            Sono
          </span>

          {activeSleep ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-amber-300 mt-1 bg-indigo-950/90 px-2 py-0.5 rounded-full border border-indigo-700/80">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
              Dormindo
            </span>
          ) : null}
        </button>

        {/* Amamentação Card */}
        <button
          onClick={() => onOpenAddModal('mamada', true)}
          className="relative flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl sm:rounded-[2rem] bg-gradient-to-br from-[#FFF1F2] to-[#FFE4E6] border border-[#FECDD3]/70 shadow-xs hover:shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer group"
        >
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <BabyBottleIcon size={24} className="sm:hidden" />
            <BabyBottleIcon size={30} className="hidden sm:block" />
          </div>
          <span className="font-label-md text-xs sm:text-sm font-extrabold text-[#9F1239] mt-2">
            Amamentação
          </span>
        </button>

        {/* Extração Card */}
        <button
          onClick={() => onOpenAddModal('leite', true)}
          className="relative flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl sm:rounded-[2rem] bg-gradient-to-br from-[#FDF2F8] to-[#FCE7F3] border border-[#FBCFE8]/70 shadow-xs hover:shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer group"
        >
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <BreastPumpIcon size={24} className="sm:hidden" />
            <BreastPumpIcon size={30} className="hidden sm:block" />
          </div>
          <span className="font-label-md text-xs sm:text-sm font-extrabold text-[#BE185D] mt-2">
            Extração
          </span>
        </button>

        {/* Fralda Card */}
        <button
          onClick={() => onOpenAddModal('fralda', true)}
          className="relative flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl sm:rounded-[2rem] bg-gradient-to-br from-[#F0F9FF] to-[#E0F2FE] border border-[#BAE6FD]/70 shadow-xs hover:shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer group"
        >
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <BabyDiaperIcon size={24} className="sm:hidden" />
            <BabyDiaperIcon size={30} className="hidden sm:block" />
          </div>
          <span className="font-label-md text-xs sm:text-sm font-extrabold text-[#0369A1] mt-2">
            Fralda
          </span>
        </button>

        {/* Choro Card */}
        <button
          onClick={() => {
            if (activeCry) {
              onOpenFinishModal(activeCry);
            } else {
              onOpenAddModal('choro', true);
            }
          }}
          className={`relative flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl sm:rounded-[2rem] transition-all duration-200 cursor-pointer group shadow-xs hover:shadow-md col-span-2 sm:col-span-1 ${
            activeCry
              ? 'bg-gradient-to-br from-[#450A0A] via-[#7F1D1D] to-[#991B1B] border-2 border-red-500 text-white ring-2 ring-red-400/40 shadow-red-950/40 scale-[1.02]'
              : 'bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] border border-[#FDE68A]/70 hover:scale-[1.02] active:scale-95'
          }`}
        >
          <div
            className={`w-11 h-11 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform ${
              activeCry ? 'bg-red-600 text-white ring-4 ring-red-500/30 animate-pulse' : 'bg-white text-[#D97706]'
            }`}
          >
            <span className="material-symbols-outlined text-2xl sm:text-3xl">
              sentiment_dissatisfied
            </span>
          </div>

          <span
            className={`font-label-md text-xs sm:text-sm font-extrabold mt-2 ${
              activeCry ? 'text-white' : 'text-[#B45309]'
            }`}
          >
            Choro
          </span>

          {activeCry ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-rose-200 mt-1 bg-red-950/90 px-2 py-0.5 rounded-full border border-red-700/80">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
              Chorando
            </span>
          ) : null}
        </button>
      </section>

      {/* Prominent Babá Virtual Button */}
      <section className="my-0.5 sm:my-1">
        <button
          onClick={() => setActiveTab('baba')}
          className="relative overflow-hidden w-full px-4 sm:px-6 py-3.5 sm:py-5 rounded-2xl sm:rounded-[2.2rem] bg-gradient-to-r from-[#3B82F6] via-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-between shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 hover:scale-[1.01] active:scale-98 transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3 sm:gap-4 z-10 text-left">
            <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white ring-2 sm:ring-4 ring-white/30 group-hover:scale-105 transition-transform shrink-0">
              <span
                className="material-symbols-outlined text-xl sm:text-3xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                child_care
              </span>
            </div>
            <div>
              <span className="block font-headline-md text-base sm:text-2xl font-bold leading-tight">
                Babá Virtual IA
              </span>
              <span className="block font-body-md text-[11px] sm:text-sm text-blue-100 mt-0.5">
                Tire dúvidas, peça orientações ou análises da rotina de {profile.name}
              </span>
            </div>
          </div>
          <div className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white/20 z-10 group-hover:translate-x-1 transition-transform">
            <span className="material-symbols-outlined text-2xl">arrow_forward</span>
          </div>
        </button>
      </section>
    </div>
  );
};
