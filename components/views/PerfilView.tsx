/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import { BabyProfile, FamilyInvite, FamilyMember, Milestone, UserProfile } from '@/lib/types';
import { calculateExactAge } from '@/lib/utils';

interface PerfilViewProps {
  profile: BabyProfile;
  userProfile?: UserProfile;
  milestones: Milestone[];
  familyMembers?: FamilyMember[];
  familyInvites?: FamilyInvite[];
  onToggleMilestone: (id: string) => void;
  onOpenAddMilestoneModal: () => void;
  onOpenEditProfileModal: (tab?: 'baby' | 'user') => void;
  onOpenChangeAuthModal?: () => void;
  onOpenInviteModal?: () => void;
  onOpenSupabaseModal?: () => void;
  onDeleteFamilyMember?: (id: string) => void;
  onDeleteInvite?: (id: string) => void;
  onLogout?: () => void;
}

export const PerfilView: React.FC<PerfilViewProps> = ({
  profile,
  userProfile,
  milestones,
  familyMembers = [],
  familyInvites = [],
  onToggleMilestone,
  onOpenAddMilestoneModal,
  onOpenEditProfileModal,
  onOpenChangeAuthModal,
  onOpenInviteModal,
  onOpenSupabaseModal,
  onDeleteFamilyMember,
  onDeleteInvite,
  onLogout,
}) => {
  const isAdmin = userProfile?.isAdmin ?? true;
  const [confirmDeleteMemberId, setConfirmDeleteMemberId] = React.useState<string | null>(null);
  const [confirmDeleteInviteId, setConfirmDeleteInviteId] = React.useState<string | null>(null);
  return (
    <div className="flex-grow max-w-3xl mx-auto w-full pb-28 md:pb-12 pt-2 md:pt-6 space-y-6">
      {/* Profile Header Area */}
      <section className="flex flex-col items-center text-center">
        <div
          className="relative w-32 h-32 mb-4 group cursor-pointer"
          onClick={() => onOpenEditProfileModal('baby')}
        >
          <div className="w-full h-full rounded-full overflow-hidden border-4 border-white shadow-md bg-indigo-50 flex items-center justify-center text-indigo-600">
            {profile.photoUrl ? (
              <img
                src={profile.photoUrl}
                alt={profile.fullName || profile.name || 'Bebê'}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="material-symbols-outlined text-6xl">child_care</span>
            )}
          </div>
          <div className="absolute inset-0 bg-primary/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-xs">
            <span className="material-symbols-outlined text-white text-3xl">settings</span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenEditProfileModal('baby');
            }}
            aria-label="Editar foto do perfil"
            className="absolute bottom-0 right-0 w-10 h-10 bg-primary text-on-primary rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform border-2 border-white cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">photo_camera</span>
          </button>
        </div>

        <h2 className="font-headline-lg-mobile text-2xl md:text-3xl font-bold text-primary mb-1">
          {profile.fullName}
        </h2>
        <p className="font-body-md text-sm text-on-surface-variant flex items-center gap-1.5 justify-center">
          <span className="material-symbols-outlined text-base">cake</span>
          {profile.birthDate} ({profile.ageLabel || (profile.birthDate ? calculateExactAge(profile.birthDate) : '')})
        </p>

        {userProfile && (
          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high text-xs font-bold text-on-surface-variant border border-surface-container">
            <span className="material-symbols-outlined text-sm text-primary">person</span>
            <span>
              Tutor: <strong className="text-primary">{userProfile.userName || userProfile.role}</strong> ({userProfile.role})
            </span>
          </div>
        )}

        <button
          onClick={() => onOpenEditProfileModal('baby')}
          className="mt-3 px-5 py-2 rounded-full bg-primary text-on-primary font-label-md text-xs font-bold hover:bg-primary-container transition-all flex items-center gap-2 shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-base">settings</span>
          Configurações
        </button>
      </section>

      {/* Personal Data Bento Grid */}
      <section className="grid grid-cols-2 gap-4">
        {/* Peso Atual */}
        <div className="bg-white rounded-3xl p-5 shadow-xs flex flex-col justify-between border border-surface-container/60">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-lg">scale</span>
            </div>
            <span className="font-label-md text-xs font-bold text-on-surface-variant">
              Peso Atual
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-headline-lg-mobile text-2xl md:text-3xl font-bold text-primary">
              {profile.weight}
            </span>
            <span className="font-body-md text-xs text-on-surface-variant font-medium">kg</span>
          </div>
        </div>

        {/* Altura */}
        <div className="bg-white rounded-3xl p-5 shadow-xs flex flex-col justify-between border border-surface-container/60">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-lg">straighten</span>
            </div>
            <span className="font-label-md text-xs font-bold text-on-surface-variant">
              Altura
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-headline-lg-mobile text-2xl md:text-3xl font-bold text-primary">
              {profile.height}
            </span>
            <span className="font-body-md text-xs text-on-surface-variant font-medium">cm</span>
          </div>
        </div>
      </section>

      {/* Development Milestones (Marcos de Desenvolvimento) */}
      <section className="bg-white rounded-3xl p-6 shadow-xs border border-surface-container/60 space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-surface-container/80">
          <h3 className="font-headline-md text-lg font-bold text-primary">
            Marcos de Desenvolvimento
          </h3>
          <span className="font-label-sm text-xs bg-surface-container-low text-on-surface-variant px-3 py-1 rounded-full font-bold">
            Mês 3
          </span>
        </div>

        <div className="space-y-2">
          {milestones.map((ms) => (
            <label
              key={ms.id}
              onClick={() => onToggleMilestone(ms.id)}
              className="flex items-center p-3 rounded-2xl hover:bg-surface-container-low transition-colors cursor-pointer group border border-transparent"
            >
              <div className="relative flex items-center justify-center shrink-0">
                <input
                  type="checkbox"
                  checked={ms.completed}
                  onChange={() => {}} // handled by container click
                  className="peer sr-only"
                />
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors shadow-2xs ${
                    ms.completed
                      ? 'border-secondary bg-secondary text-white'
                      : 'border-outline-variant bg-white'
                  }`}
                >
                  {ms.completed && (
                    <span className="material-symbols-outlined text-white text-sm font-bold">
                      check
                    </span>
                  )}
                </div>
              </div>

              <div className="ml-3.5">
                <span
                  className={`font-body-md text-sm font-semibold block transition-colors ${
                    ms.completed
                      ? 'line-through text-on-surface-variant'
                      : 'text-on-surface group-hover:text-primary'
                  }`}
                >
                  {ms.title}
                </span>
                <span
                  className={`font-label-sm text-xs block mt-0.5 ${
                    ms.completed ? 'text-secondary font-medium' : 'text-on-surface-variant'
                  }`}
                >
                  {ms.statusText}
                </span>
              </div>
            </label>
          ))}
        </div>

        <button
          onClick={onOpenAddMilestoneModal}
          className="w-full mt-2 py-3 rounded-2xl border border-outline-variant text-primary font-label-md text-sm font-bold flex items-center justify-center gap-2 hover:bg-surface-container-low transition-colors active:scale-98 cursor-pointer"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          Adicionar Anotação
        </button>
      </section>

      {/* Family Members Section (Integrantes da Família) */}
      <section className="bg-white rounded-3xl p-6 shadow-xs border border-surface-container/60 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-surface-container/80">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">family_restroom</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-headline-md text-base font-bold text-slate-800">
                  Integrantes da Família
                </h3>
                {isAdmin && (
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold uppercase tracking-wider border border-indigo-200">
                    Administrador
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Pessoas com acesso sincronizado em tempo real aos dados de {profile.name}
              </p>
            </div>
          </div>

          {isAdmin && (
            <button
              onClick={onOpenInviteModal}
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-base">person_add</span>
              <span>Incluir Tutor</span>
            </button>
          )}
        </div>

        {/* Members List */}
        <div className="space-y-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Membros Ativos ({familyMembers.length})
          </span>

          {familyMembers.map((member) => {
            const isCurrentUser =
              Boolean(userProfile?.email) &&
              (member.email.toLowerCase() === userProfile?.email?.toLowerCase() || familyMembers.length === 1);
            const displayUserName = isCurrentUser && userProfile?.userName ? userProfile.userName : member.userName;
            const displayRole = isCurrentUser && userProfile?.role ? userProfile.role : member.role;

            return (
              <div
                key={member.id}
                className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-2xl ${member.avatarBg || 'bg-slate-700'} text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs`}>
                    {(displayUserName || 'T').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-800 truncate">
                        {displayUserName}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-slate-200/80 text-slate-700 text-[10px] font-extrabold">
                        {displayRole}
                      </span>
                      {member.isAdmin && (
                        <span className="px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[9px] font-bold">
                          Admin
                        </span>
                      )}
                      {isCurrentUser && (
                        <span className="px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-[9px] font-bold">
                          Você
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500 truncate block">
                      {isCurrentUser ? userProfile?.email : member.email}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                {isCurrentUser ? (
                  <button
                    onClick={() => onOpenEditProfileModal('user')}
                    title="Editar meu perfil e função (Pai/Mãe)"
                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors cursor-pointer shrink-0 flex items-center gap-1 text-xs font-bold"
                  >
                    <span className="material-symbols-outlined text-base">edit</span>
                    <span className="hidden sm:inline">Editar</span>
                  </button>
                ) : (
                  isAdmin && onDeleteFamilyMember && (
                    confirmDeleteMemberId === member.id ? (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            onDeleteFamilyMember(member.id);
                            setConfirmDeleteMemberId(null);
                          }}
                          className="px-2.5 py-1 bg-rose-600 text-white hover:bg-rose-700 rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer"
                        >
                          Confirmar
                        </button>
                        <button
                          onClick={() => setConfirmDeleteMemberId(null)}
                          className="px-2 py-1 bg-slate-200 text-slate-700 hover:bg-slate-300 rounded-xl font-medium text-xs transition-colors cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteMemberId(member.id)}
                        title="Excluir perfil de tutor / Revogar acesso"
                        className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer shrink-0 flex items-center gap-1 text-xs font-bold"
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                        <span className="hidden sm:inline">Excluir</span>
                      </button>
                    )
                  )
                )}
              </div>
            );
          })}

          {/* Pending Invites List */}
          {familyInvites.length > 0 && (
            <div className="pt-2 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Convites Pendentes ({familyInvites.length})
              </span>

              {familyInvites.map((invite) => (
                <div
                  key={invite.id}
                  className="p-3.5 bg-amber-50/60 border border-amber-200/80 rounded-2xl flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="material-symbols-outlined text-amber-600 text-lg shrink-0">
                      pending
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <strong className="text-amber-950 font-bold truncate">{invite.email}</strong>
                        <span className="px-1.5 py-0.5 rounded-md bg-amber-200/60 text-amber-900 text-[10px] font-bold">
                          {invite.role}
                        </span>
                      </div>
                      <span className="text-[11px] text-amber-800 font-mono">
                        Código: {invite.code}
                      </span>
                    </div>
                  </div>

                  {isAdmin && onDeleteInvite && (
                    confirmDeleteInviteId === invite.id ? (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            onDeleteInvite(invite.id);
                            setConfirmDeleteInviteId(null);
                          }}
                          className="px-2.5 py-1 bg-rose-600 text-white hover:bg-rose-700 rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer"
                        >
                          Confirmar
                        </button>
                        <button
                          onClick={() => setConfirmDeleteInviteId(null)}
                          className="px-2 py-1 bg-slate-200 text-slate-700 hover:bg-slate-300 rounded-xl font-medium text-xs transition-colors cursor-pointer"
                        >
                          Voltar
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteInviteId(invite.id)}
                        className="px-2.5 py-1 bg-amber-100 hover:bg-rose-100 text-amber-900 hover:text-rose-700 rounded-xl font-bold text-[11px] transition-colors cursor-pointer shrink-0"
                      >
                        Cancelar
                      </button>
                    )
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Account & Login Info Section */}
      <section className="bg-white rounded-3xl p-5 shadow-xs border border-surface-container/60 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-surface-container/80">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">manage_accounts</span>
            </div>
            <div>
              <h3 className="font-headline-md text-base font-bold text-slate-800">
                Conta & Acesso
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Gerencie suas credenciais de entrada
              </p>
            </div>
          </div>
        </div>

        {/* Login Email Card */}
        <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              E-mail de Login
            </span>
            <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mt-0.5">
              <span className="material-symbols-outlined text-base text-rose-500">mail</span>
              {userProfile?.email || 'Nenhum e-mail informado'}
            </span>
          </div>

          <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200/60 self-start sm:self-center">
            Conta Ativa
          </span>
        </div>

        {/* Alterar Login e Senha Button */}
        <button
          onClick={onOpenChangeAuthModal}
          className="w-full py-3.5 px-4 rounded-2xl bg-surface-container hover:bg-surface-container-high text-primary font-headline-md text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer border border-surface-container-high"
        >
          <span className="material-symbols-outlined text-lg text-rose-500">lock_reset</span>
          <span>Alterar Login e Senha</span>
        </button>
      </section>

      {/* Sair do Aplicativo Button */}
      <section className="pt-2">
        <button
          onClick={() => {
            if (onLogout) {
              onLogout();
            } else {
              if (window.confirm('Tem certeza que deseja sair do aplicativo?')) {
                alert('Você saiu da sua conta.');
              }
            }
          }}
          className="w-full py-4 px-5 rounded-3xl bg-rose-50 hover:bg-rose-100 border border-rose-200/80 text-rose-700 font-headline-md text-sm font-bold flex items-center justify-center gap-2.5 transition-all shadow-2xs active:scale-98 cursor-pointer group"
        >
          <span className="material-symbols-outlined text-xl text-rose-600 group-hover:rotate-12 transition-transform">
            logout
          </span>
          <span>Sair da Conta</span>
        </button>
      </section>
    </div>
  );
};
