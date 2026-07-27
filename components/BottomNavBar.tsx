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
    <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 bg-white/95 dark:bg-surface-dim/95 backdrop-blur-lg rounded-t-[2rem] shadow-[0px_-8px_25px_rgba(15,23,42,0.08)] border-t border-surface-container/60 pb-3 pt-2">
      <div className="grid grid-cols-6 items-center max-w-lg mx-auto px-1">
        {/* Início */}
        <button
          onClick={() => setActiveTab('inicio')}
          className={`flex flex-col items-center justify-center py-0.5 transition-all duration-200 active:scale-90 ${
            activeTab === 'inicio' ? 'scale-105' : 'opacity-80 hover:opacity-100'
          }`}
        >
          <div
            className={`w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all shadow-2xs ${
              activeTab === 'inicio'
                ? 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white shadow-amber-500/30'
                : 'bg-amber-50 text-amber-600 hover:bg-amber-100'
            }`}
          >
            <span
              className="material-symbols-outlined text-lg sm:text-xl"
              style={{ fontVariationSettings: activeTab === 'inicio' ? "'FILL' 1" : "'FILL' 0" }}
            >
              home
            </span>
          </div>
          <span
            className={`text-[9px] sm:text-[10px] font-bold mt-1 tracking-tight truncate max-w-full ${
              activeTab === 'inicio' ? 'text-amber-700 font-extrabold' : 'text-slate-600'
            }`}
          >
            Início
          </span>
        </button>

        {/* Agenda */}
        <button
          onClick={() => setActiveTab('agenda')}
          className={`flex flex-col items-center justify-center py-0.5 transition-all duration-200 active:scale-90 ${
            activeTab === 'agenda' ? 'scale-105' : 'opacity-80 hover:opacity-100'
          }`}
        >
          <div
            className={`w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all shadow-2xs ${
              activeTab === 'agenda'
                ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-blue-500/30'
                : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
            }`}
          >
            <span
              className="material-symbols-outlined text-lg sm:text-xl"
              style={{ fontVariationSettings: activeTab === 'agenda' ? "'FILL' 1" : "'FILL' 0" }}
            >
              calendar_today
            </span>
          </div>
          <span
            className={`text-[9px] sm:text-[10px] font-bold mt-1 tracking-tight truncate max-w-full ${
              activeTab === 'agenda' ? 'text-blue-700 font-extrabold' : 'text-slate-600'
            }`}
          >
            Agenda
          </span>
        </button>

        {/* Estoque */}
        <button
          onClick={() => setActiveTab('estoque')}
          className={`flex flex-col items-center justify-center py-0.5 transition-all duration-200 active:scale-90 ${
            activeTab === 'estoque' ? 'scale-105' : 'opacity-80 hover:opacity-100'
          }`}
        >
          <div
            className={`w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all shadow-2xs ${
              activeTab === 'estoque'
                ? 'bg-gradient-to-tr from-emerald-500 to-teal-600 text-white shadow-emerald-500/30'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            <GlassJarIcon size={20} />
          </div>
          <span
            className={`text-[9px] sm:text-[10px] font-bold mt-1 tracking-tight truncate max-w-full ${
              activeTab === 'estoque' ? 'text-emerald-700 font-extrabold' : 'text-slate-600'
            }`}
          >
            Estoque
          </span>
        </button>

        {/* Babá Virtual */}
        <button
          onClick={() => setActiveTab('baba')}
          className={`flex flex-col items-center justify-center py-0.5 transition-all duration-200 active:scale-90 ${
            activeTab === 'baba' ? 'scale-105' : 'opacity-80 hover:opacity-100'
          }`}
        >
          <div
            className={`w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all shadow-2xs ${
              activeTab === 'baba'
                ? 'bg-gradient-to-tr from-rose-500 to-pink-600 text-white shadow-rose-500/30'
                : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
            }`}
          >
            <span
              className="material-symbols-outlined text-lg sm:text-xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              child_care
            </span>
          </div>
          <span
            className={`text-[9px] sm:text-[10px] font-bold mt-1 tracking-tight truncate max-w-full ${
              activeTab === 'baba' ? 'text-rose-600 font-extrabold' : 'text-slate-600'
            }`}
          >
            Babá
          </span>
        </button>

        {/* Dados */}
        <button
          onClick={() => setActiveTab('dados')}
          className={`flex flex-col items-center justify-center py-0.5 transition-all duration-200 active:scale-90 ${
            activeTab === 'dados' ? 'scale-105' : 'opacity-80 hover:opacity-100'
          }`}
        >
          <div
            className={`w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all shadow-2xs ${
              activeTab === 'dados'
                ? 'bg-gradient-to-tr from-purple-600 to-violet-600 text-white shadow-purple-500/30'
                : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
            }`}
          >
            <span
              className="material-symbols-outlined text-lg sm:text-xl"
              style={{ fontVariationSettings: activeTab === 'dados' ? "'FILL' 1" : "'FILL' 0" }}
            >
              leaderboard
            </span>
          </div>
          <span
            className={`text-[9px] sm:text-[10px] font-bold mt-1 tracking-tight truncate max-w-full ${
              activeTab === 'dados' ? 'text-purple-700 font-extrabold' : 'text-slate-600'
            }`}
          >
            Dados
          </span>
        </button>

        {/* Perfil */}
        <button
          onClick={() => setActiveTab('perfil')}
          className={`flex flex-col items-center justify-center py-0.5 transition-all duration-200 active:scale-90 ${
            activeTab === 'perfil' ? 'scale-105' : 'opacity-80 hover:opacity-100'
          }`}
        >
          <div
            className={`w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all shadow-2xs ${
              activeTab === 'perfil'
                ? 'bg-gradient-to-tr from-sky-500 to-cyan-600 text-white shadow-sky-500/30'
                : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
            }`}
          >
            <span
              className="material-symbols-outlined text-lg sm:text-xl"
              style={{ fontVariationSettings: activeTab === 'perfil' ? "'FILL' 1" : "'FILL' 0" }}
            >
              person
            </span>
          </div>
          <span
            className={`text-[9px] sm:text-[10px] font-bold mt-1 tracking-tight truncate max-w-full ${
              activeTab === 'perfil' ? 'text-sky-700 font-extrabold' : 'text-slate-600'
            }`}
          >
            Perfil
          </span>
        </button>
      </div>
    </nav>
  );
};
