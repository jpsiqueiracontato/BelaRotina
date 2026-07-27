'use client';

import React, { useState, useEffect } from 'react';

interface ChangeAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentEmail: string;
  onSave: (newEmail?: string, newPassword?: string) => void;
}

export const ChangeAuthModal: React.FC<ChangeAuthModalProps> = ({
  isOpen,
  onClose,
  currentEmail,
  onSave,
}) => {
  const [newEmail, setNewEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleCloseModal = () => {
    setNewEmail('');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setErrorMessage('');
    setSuccessMessage('');
    onClose();
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const emailToUpdate = newEmail.trim();
    const passToUpdate = newPassword.trim();

    if (!emailToUpdate && !passToUpdate) {
      setErrorMessage('Preencha um novo e-mail ou uma nova senha para alterar.');
      return;
    }

    if (emailToUpdate && !emailToUpdate.includes('@')) {
      setErrorMessage('Por favor, informe um e-mail válido.');
      return;
    }

    if (passToUpdate) {
      if (passToUpdate.length < 4) {
        setErrorMessage('A nova senha deve ter no mínimo 4 caracteres.');
        return;
      }
      if (passToUpdate !== confirmNewPassword.trim()) {
        setErrorMessage('A confirmação da nova senha não coincide.');
        return;
      }
    }

    // Call onSave
    onSave(emailToUpdate || undefined, passToUpdate || undefined);
    setSuccessMessage('Dados de login e acesso atualizados com sucesso!');

    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-surface-dim w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-surface-container">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">lock_reset</span>
            </div>
            <div>
              <h2 className="font-headline-md text-lg font-bold text-slate-800">
                Alterar Login e Senha
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Atualize seu e-mail de acesso e/ou senha
              </p>
            </div>
          </div>
          <button
            onClick={handleCloseModal}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Current Info Banner */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl mb-4 text-xs text-slate-600 flex items-center gap-2">
          <span className="material-symbols-outlined text-base text-slate-500">account_circle</span>
          <span>E-mail de Login Atual: <strong className="text-slate-800 font-bold">{currentEmail}</strong></span>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <span className="material-symbols-outlined text-base shrink-0">error</span>
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-emerald-600 shrink-0">check_circle</span>
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Novo E-mail */}
          <div>
            <label className="block font-label-md text-xs uppercase tracking-wider text-slate-500 mb-1.5 font-bold">
              Novo E-mail (Opcional)
            </label>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Deixe em branco para manter o atual"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
            />
          </div>

          <hr className="border-slate-100 my-2" />

          {/* Nova Senha */}
          <div>
            <label className="block font-label-md text-xs uppercase tracking-wider text-slate-500 mb-1.5 font-bold">
              Nova Senha (Opcional)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Digite a nova senha"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
            />
          </div>

          {/* Confirmar Nova Senha */}
          {newPassword.trim().length > 0 && (
            <div>
              <label className="block font-label-md text-xs uppercase tracking-wider text-slate-500 mb-1.5 font-bold">
                Confirmar Nova Senha
              </label>
              <input
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Repita a nova senha"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
              />
            </div>
          )}

          {/* Senha Atual para Confirmar */}
          <div>
            <label className="block font-label-md text-xs uppercase tracking-wider text-slate-500 mb-1.5 font-bold">
              Senha Atual (para confirmar alterações)
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 rounded-2xl bg-slate-100 text-slate-700 font-semibold text-xs hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3.5 rounded-2xl bg-rose-500 text-white font-bold text-xs hover:bg-rose-600 transition-colors shadow-md shadow-rose-500/20 cursor-pointer"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
