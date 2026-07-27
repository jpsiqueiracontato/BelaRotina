'use client';

import React, { useState } from 'react';
import { FamilyInvite } from '@/lib/types';

interface InviteTutorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendInvite: (email: string, role: 'Mãe' | 'Pai' | 'Avó/Avô' | 'Babá' | 'Outro Tutor') => FamilyInvite;
  onSimulateAcceptInvite?: (invite: FamilyInvite) => void;
}

export const InviteTutorModal: React.FC<InviteTutorModalProps> = ({
  isOpen,
  onClose,
  onSendInvite,
  onSimulateAcceptInvite,
}) => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'Mãe' | 'Pai' | 'Avó/Avô' | 'Babá' | 'Outro Tutor'>('Pai');
  const [createdInvite, setCreatedInvite] = useState<FamilyInvite | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const getInviteUrl = (code: string) => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}/?invite=${encodeURIComponent(code)}`;
  };

  const handleCopyLink = (code: string) => {
    const url = getInviteUrl(code);
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleShareWhatsApp = (code: string, roleName: string) => {
    const url = getInviteUrl(code);
    const msg = `Olá! Convido você para acompanhar a rotina da nossa família como ${roleName} no aplicativo Rotina do Bebê.\n\nAcesse pelo link de convite: ${url}\nCódigo de convite: ${code}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleShareEmail = (code: string, targetEmail: string, roleName: string) => {
    const url = getInviteUrl(code);
    const subject = `Convite de Família - Rotina do Bebê`;
    const body = `Olá!\n\nVocê foi convidado(a) para acompanhar a rotina da nossa família como ${roleName}.\n\nPara aceitar, clique no link abaixo ou acesse o app e digite o código de convite:\n\nLink Direto: ${url}\nCódigo: ${code}\n\nSeja bem-vindo(a)!`;
    window.open(`mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Por favor, informe um e-mail válido.');
      return;
    }

    try {
      const invite = onSendInvite(email.trim(), role);
      setCreatedInvite(invite);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Não foi possível enviar o convite.');
      }
    }
  };

  const handleReset = () => {
    setEmail('');
    setRole('Pai');
    setCreatedInvite(null);
    setErrorMessage('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-surface-dim w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-surface-container">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">person_add</span>
            </div>
            <div>
              <h2 className="font-headline-md text-lg font-bold text-slate-800">
                Convidar Familiar / Tutor
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Compartilhe a rotina em tempo real
              </p>
            </div>
          </div>
          <button
            onClick={handleReset}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Created Invite Success Card */}
        {createdInvite ? (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-900 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-emerald-800">
                <span className="material-symbols-outlined text-xl text-emerald-600">mark_email_read</span>
                <span>Convite Gerado com Sucesso!</span>
              </div>
              <p className="text-xs text-emerald-700 leading-relaxed">
                Convite criado para <strong className="font-bold">{createdInvite.email}</strong> entrar como <strong className="font-bold">{createdInvite.role}</strong> da família.
              </p>
            </div>

            {/* Direct Invite Link & Code Box */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-xs">
              <div>
                <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block mb-1">
                  Código do Convite
                </span>
                <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200 font-mono font-bold text-slate-800">
                  <span>{createdInvite.code}</span>
                  <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-lg text-[10px] font-sans font-bold">
                    Pendente
                  </span>
                </div>
              </div>

              <div>
                <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block mb-1">
                  Link Direto para o Familiar Aceitar
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={getInviteUrl(createdInvite.code)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-700 truncate"
                  />
                  <button
                    onClick={() => handleCopyLink(createdInvite.code)}
                    className="shrink-0 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base">
                      {copiedLink ? 'check' : 'content_copy'}
                    </span>
                    <span>{copiedLink ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
              </div>

              {/* Share Buttons: WhatsApp and Email */}
              <div className="pt-1 flex gap-2">
                <button
                  onClick={() => handleShareWhatsApp(createdInvite.code, createdInvite.role)}
                  className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                >
                  <span className="material-symbols-outlined text-base">chat</span>
                  <span>WhatsApp</span>
                </button>
                <button
                  onClick={() => handleShareEmail(createdInvite.code, createdInvite.email, createdInvite.role)}
                  className="flex-1 py-2.5 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                >
                  <span className="material-symbols-outlined text-base">mail</span>
                  <span>Abrir E-mail</span>
                </button>
              </div>
            </div>

            {/* Test Simulation Button */}
            {onSimulateAcceptInvite && (
              <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-2xl space-y-2">
                <span className="text-[11px] font-semibold text-indigo-900 block">
                  💡 Quer testar a aceitação agora neste navegador?
                </span>
                <button
                  onClick={() => {
                    onSimulateAcceptInvite(createdInvite);
                    handleReset();
                  }}
                  className="w-full py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <span className="material-symbols-outlined text-base">how_to_reg</span>
                  <span>Simular Aceite de Convite por {createdInvite.email}</span>
                </button>
              </div>
            )}

            <button
              onClick={handleReset}
              className="w-full py-3.5 rounded-2xl bg-slate-800 text-white font-bold text-xs hover:bg-slate-900 transition-colors cursor-pointer mt-2"
            >
              Concluir
            </button>
          </div>
        ) : (
          /* Invite Form */
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-base">error</span>
                <span>{errorMessage}</span>
              </div>
            )}

            {/* E-mail do Tutor */}
            <div>
              <label className="block font-label-md text-xs uppercase tracking-wider text-slate-500 mb-1.5 font-bold">
                E-mail da Pessoa
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-400 text-xl">
                  mail
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo: pai.joao@exemplo.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400 font-medium"
                  required
                />
              </div>
            </div>

            {/* Papel / Grau de Parentesco */}
            <div>
              <label className="block font-label-md text-xs uppercase tracking-wider text-slate-500 mb-2 font-bold">
                O que esta pessoa será?
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {(['Pai', 'Mãe', 'Avó/Avô', 'Babá', 'Outro Tutor'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setRole(item)}
                    className={`p-3 rounded-2xl border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      role === item
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">
                      {item === 'Pai'
                        ? 'male'
                        : item === 'Mãe'
                        ? 'female'
                        : item === 'Babá'
                        ? 'medical_services'
                        : 'family_restroom'}
                    </span>
                    <span>{item}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Explanatory Info */}
            <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-2xl text-[11px] text-amber-900 leading-relaxed flex items-start gap-2">
              <span className="material-symbols-outlined text-base text-amber-700 shrink-0 mt-0.5">
                info
              </span>
              <span>
                Um convite será enviado para o e-mail informado. A pessoa precisará clicar no link para criar sua senha e entrar diretamente no mesmo perfil da família.
              </span>
            </div>

            {/* Modal Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 py-3.5 rounded-2xl bg-slate-100 text-slate-700 font-semibold text-xs hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-3.5 rounded-2xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-600/20 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-lg">send</span>
                <span>Enviar Convite</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
