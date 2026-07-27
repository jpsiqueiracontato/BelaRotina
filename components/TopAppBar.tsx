/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import { BabyProfile, TabType } from '@/lib/types';
import { GlassJarIcon } from '@/components/icons/BabyIcons';
import { calculateExactAge } from '@/lib/utils';

interface TopAppBarProps {
  profile: BabyProfile;
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onOpenNotifications: () => void;
  hasUnreadNotifications?: boolean;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  profile,
  activeTab,
  setActiveTab,
  onOpenNotifications,
  hasUnreadNotifications = true,
}) => {
  const displayAge = profile.ageLabel || (profile.birthDate ? calculateExactAge(profile.birthDate) : '');

  return (
    <>
      {/* Mobile TopAppBar */}
      <header className="md:hidden relative w-full z-10 bg-surface dark:bg-surface-dim flex justify-between items-center px-4 py-3 border-b border-surface-container/60 gap-3">
        <div
          className="flex items-center gap-3 cursor-pointer min-w-0 flex-1"
          onClick={() => setActiveTab('perfil')}
        >
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary-fixed shadow-xs flex items-center justify-center bg-indigo-100 text-indigo-700 shrink-0">
            {profile.photoUrl ? (
              <img
                src={profile.photoUrl}
                alt={profile.fullName || profile.name || 'Bebê'}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="material-symbols-outlined text-xl">child_care</span>
            )}
          </div>
          <h1 className="font-headline-md text-base font-bold text-primary dark:text-primary-fixed tracking-tight truncate">
            {profile.name || 'Bebê'}{displayAge ? `, ${displayAge}` : ''}
          </h1>
        </div>
        <button
          onClick={onOpenNotifications}
          aria-label="Notificações"
          className="relative w-10 h-10 flex items-center justify-center rounded-full text-primary dark:text-primary-fixed hover:bg-surface-container-low transition-colors active:scale-95 cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-2xl">notifications</span>
          {hasUnreadNotifications && (
            <span className="absolute top-2 right-2 w-3 h-3 bg-red-600 rounded-full ring-2 ring-white shadow-xs" />
          )}
        </button>
      </header>

      {/* Desktop TopAppBar & Header Nav */}
      <header className="hidden md:flex w-full relative z-10 bg-surface/90 px-container-padding py-4 justify-between items-center soft-shadow border-b border-surface-container">
        <div
          className="flex items-center gap-4 cursor-pointer"
          onClick={() => setActiveTab('perfil')}
        >
          {profile.photoUrl ? (
            <img
              src={profile.photoUrl}
              alt={profile.fullName || profile.name || 'Bebê'}
              className="w-12 h-12 rounded-full object-cover border-2 border-primary-fixed shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-full border-2 border-primary-fixed bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">child_care</span>
            </div>
          )}
          <div>
            <h1 className="font-headline-md text-xl font-bold text-primary">
              {profile.name || 'Bebê'}{displayAge ? `, ${displayAge}` : ''}
            </h1>
            <p className="text-xs text-on-surface-variant font-medium">{profile.fullName}</p>
          </div>
        </div>

        <nav className="flex gap-1.5 bg-surface-container-low p-1.5 rounded-2xl">
          <button
            onClick={() => setActiveTab('inicio')}
            className={`px-4 py-2 rounded-xl font-label-md transition-all cursor-pointer ${
              activeTab === 'inicio'
                ? 'bg-primary text-on-primary shadow-xs font-bold'
                : 'text-on-surface-variant hover:bg-surface-container text-sm font-semibold'
            }`}
          >
            Início
          </button>
          <button
            onClick={() => setActiveTab('agenda')}
            className={`px-4 py-2 rounded-xl font-label-md transition-all cursor-pointer ${
              activeTab === 'agenda'
                ? 'bg-primary text-on-primary shadow-xs font-bold'
                : 'text-on-surface-variant hover:bg-surface-container text-sm font-semibold'
            }`}
          >
            Agenda
          </button>
          <button
            onClick={() => setActiveTab('estoque')}
            className={`px-4 py-2 rounded-xl font-label-md transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'estoque'
                ? 'bg-primary text-on-primary shadow-xs font-bold'
                : 'text-on-surface-variant hover:bg-surface-container text-sm font-semibold'
            }`}
          >
            <GlassJarIcon size={18} />
            Estoque
          </button>
          <button
            onClick={() => setActiveTab('baba')}
            className={`px-4 py-2 rounded-xl font-label-md transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'baba'
                ? 'bg-primary text-on-primary shadow-xs font-bold'
                : 'text-on-surface-variant hover:bg-surface-container text-sm font-semibold'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">child_care</span>
            Babá
          </button>
          <button
            onClick={() => setActiveTab('dados')}
            className={`px-4 py-2 rounded-xl font-label-md transition-all cursor-pointer ${
              activeTab === 'dados'
                ? 'bg-primary text-on-primary shadow-xs font-bold'
                : 'text-on-surface-variant hover:bg-surface-container text-sm font-semibold'
            }`}
          >
            Dados
          </button>
          <button
            onClick={() => setActiveTab('perfil')}
            className={`px-4 py-2 rounded-xl font-label-md transition-all cursor-pointer ${
              activeTab === 'perfil'
                ? 'bg-primary text-on-primary shadow-xs font-bold'
                : 'text-on-surface-variant hover:bg-surface-container text-sm font-semibold'
            }`}
          >
            Perfil
          </button>
        </nav>

        <button
          onClick={onOpenNotifications}
          aria-label="Notificações"
          className="relative text-primary active:scale-95 transition-transform hover:bg-surface-container-low p-2.5 rounded-full cursor-pointer"
        >
          <span className="material-symbols-outlined text-2xl">notifications</span>
          {hasUnreadNotifications && (
            <span className="absolute top-2 right-2 w-3 h-3 bg-red-600 rounded-full ring-2 ring-white shadow-xs" />
          )}
        </button>
      </header>
    </>
  );
};
