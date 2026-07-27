'use client';

import React from 'react';
import { TabType } from '@/lib/types';
import { GlassJarIcon } from '@/components/icons/BabyIcons';

interface BottomNavBarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab,
  setActiveTab,
}) => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 sm:px-4 pb-3.5 pt-2 bg-white/95 dark:bg-surface-dim/95 backdrop-blur-lg rounded-t-[2.2rem] shadow-[0px_-8px_25px_rgba(15,23,42,0.08)] border-t border-surface-container/60">
      {/* Início */}
      <button
        onClick={() => setActiveTab('inicio')}
        className={`flex flex-col items-center justify-center transition-all duration-200 active:scale-90 px-2 py-1 ${
          activeTab === 'inicio' ? 'scale-105' : 'opacity-85 hover:opacity-100'
        }`}
      >
        <div
          className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-all shadow-2xs ${
            activeTab === 'inicio'
              ? 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white shadow-amber-500/30'
              : 'bg-amber-50 text-amber-600 hover:bg-amber-100'
          }`}
        >
          <span
            className="material-symbols-outlined text-xl"
            style={{ fontVariationSettings: activeTab === 'inicio' ? "'FILL' 1" : "'FILL' 0" }}
          >
            home
          </span>
        </div>
        <span
          className={`font-label-sm text-[10px] font-bold mt-1 ${
            activeTab === 'inicio' ? 'text-amber-700 font-extrabold' : 'text-slate-600'
          }`}
        >
          Início
        </span>
      </button>

      {/* Agenda */}
      <button
        onClick={() => setActiveTab('agenda')}
        className={`flex flex-col items-center justify-center transition-all duration-200 active:scale-90 px-2 py-1 ${
          activeTab === 'agenda' ? 'scale-105' : 'opacity-85 hover:opacity-100'
        }`}
      >
        <div
          className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-all shadow-2xs ${
            activeTab === 'agenda'
              ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-blue-500/30'
              : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
          }`}
        >
          <span
            className="material-symbols-outlined text-xl"
            style={{ fontVariationSettings: activeTab === 'agenda' ? "'FILL' 1" : "'FILL' 0" }}
          >
            calendar_today
          </span>
        </div>
        <span
          className={`font-label-sm text-[10px] font-bold mt-1 ${
            activeTab === 'agenda' ? 'text-blue-700 font-extrabold' : 'text-slate-600'
          }`}
        >
          Agenda
        </span>
      </button>

      {/* Estoque */}
      <button
        onClick={() => setActiveTab('estoque')}
        className={`flex flex-col items-center justify-center transition-all duration-200 active:scale-90 px-2 py-1 ${
          activeTab === 'estoque' ? 'scale-110' : 'opacity-85 hover:opacity-100'
        }`}
      >
        <div className="flex items-center justify-center h-9 transition-transform">
          <GlassJarIcon size={26} />
        </div>
        <span
          className={`font-label-sm text-[10px] font-bold mt-0.5 ${
            activeTab === 'estoque' ? 'text-emerald-700 font-extrabold' : 'text-slate-600'
          }`}
        >
          Estoque
        </span>
      </button>

      {/* Babá Virtual */}
      <button
        onClick={() => setActiveTab('baba')}
        className={`flex flex-col items-center justify-center transition-all duration-200 active:scale-90 px-2 py-1 ${
          activeTab === 'baba' ? 'scale-110' : 'opacity-85 hover:opacity-100'
        }`}
      >
        <div className="flex items-center justify-center h-9 transition-transform">
          <span
            className="material-symbols-outlined text-2xl text-rose-500"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            child_care
          </span>
        </div>
        <span
          className={`font-label-sm text-[10px] font-bold mt-0.5 ${
            activeTab === 'baba' ? 'text-rose-600 font-extrabold' : 'text-slate-600'
          }`}
        >
          Babá
        </span>
      </button>

      {/* Dados */}
      <button
        onClick={() => setActiveTab('dados')}
        className={`flex flex-col items-center justify-center transition-all duration-200 active:scale-90 px-2 py-1 ${
          activeTab === 'dados' ? 'scale-105' : 'opacity-85 hover:opacity-100'
        }`}
      >
        <div
          className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-all shadow-2xs ${
            activeTab === 'dados'
              ? 'bg-gradient-to-tr from-purple-600 to-violet-600 text-white shadow-purple-500/30'
              : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
          }`}
        >
          <span
            className="material-symbols-outlined text-xl"
            style={{ fontVariationSettings: activeTab === 'dados' ? "'FILL' 1" : "'FILL' 0" }}
          >
            leaderboard
          </span>
        </div>
        <span
          className={`font-label-sm text-[10px] font-bold mt-1 ${
            activeTab === 'dados' ? 'text-purple-700 font-extrabold' : 'text-slate-600'
          }`}
        >
          Dados
        </span>
      </button>

      {/* Perfil */}
      <button
        onClick={() => setActiveTab('perfil')}
        className={`flex flex-col items-center justify-center transition-all duration-200 active:scale-90 px-2 py-1 ${
          activeTab === 'perfil' ? 'scale-105' : 'opacity-85 hover:opacity-100'
        }`}
      >
        <div
          className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-all shadow-2xs ${
            activeTab === 'perfil'
              ? 'bg-gradient-to-tr from-sky-500 to-cyan-600 text-white shadow-sky-500/30'
              : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
          }`}
        >
          <span
            className="material-symbols-outlined text-xl"
            style={{ fontVariationSettings: activeTab === 'perfil' ? "'FILL' 1" : "'FILL' 0" }}
          >
            person
          </span>
        </div>
        <span
          className={`font-label-sm text-[10px] font-bold mt-1 ${
            activeTab === 'perfil' ? 'text-sky-700 font-extrabold' : 'text-slate-600'
          }`}
        >
          Perfil
        </span>
      </button>
    </nav>
  );
};
