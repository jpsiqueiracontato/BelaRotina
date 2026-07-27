'use client';

import React, { useState } from 'react';
import { SUPABASE_SQL_SCHEMA } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/lib/supabase-sync';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onManualSync?: () => Promise<void>;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({
  isOpen,
  onClose,
  onManualSync,
}) => {
  const [copied, setCopied] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'success' | 'error'>('idle');

  if (!isOpen) return null;

  const isConnected = isSupabaseConfigured();

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSyncNow = async () => {
    if (!onManualSync) return;
    setIsSyncing(true);
    setSyncStatus('idle');
    try {
      await onManualSync();
      setSyncStatus('success');
    } catch {
      setSyncStatus('error');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-surface-dim w-full max-w-xl rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-surface-container">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">database</span>
            </div>
            <div>
              <h2 className="font-headline-md text-lg font-bold text-slate-800">
                Conexão Supabase Database
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Sincronização na nuvem em tempo real
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Connection Status Card */}
        <div className={`p-4 rounded-2xl border mb-5 flex items-center justify-between gap-3 ${
          isConnected
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-amber-50 border-amber-200 text-amber-950'
        }`}>
          <div className="flex items-center gap-3">
            <span className={`material-symbols-outlined text-2xl ${
              isConnected ? 'text-emerald-600' : 'text-amber-600'
            }`}>
              {isConnected ? 'cloud_done' : 'cloud_off'}
            </span>
            <div>
              <div className="font-bold text-sm flex items-center gap-2">
                <span>{isConnected ? 'Supabase Conectado' : 'Aguardando Chaves do Supabase'}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  isConnected ? 'bg-emerald-200 text-emerald-900' : 'bg-amber-200 text-amber-900'
                }`}>
                  {isConnected ? 'Ativo' : 'Pendente em Secrets'}
                </span>
              </div>
              <p className="text-xs opacity-90 mt-0.5 leading-relaxed">
                {isConnected
                  ? 'Os dados do bebê, atividades, estoque e tutores estão sendo sincronizados automaticamente.'
                  : 'Para ativar o Supabase, adicione NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no painel de Secrets/Variáveis.'}
              </p>
            </div>
          </div>

          {isConnected && onManualSync && (
            <button
              onClick={handleSyncNow}
              disabled={isSyncing}
              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shrink-0 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <span className={`material-symbols-outlined text-base ${isSyncing ? 'animate-spin' : ''}`}>
                sync
              </span>
              <span>{isSyncing ? 'Sincronizando...' : 'Sincronizar Agora'}</span>
            </button>
          )}
        </div>

        {syncStatus === 'success' && (
          <div className="p-3 mb-4 bg-emerald-100 border border-emerald-300 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-emerald-700 text-lg">check_circle</span>
            <span>Todos os dados foram salvos com sucesso no banco de dados do Supabase!</span>
          </div>
        )}

        {/* SQL Schema Instructions */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Script SQL para Criar as Tabelas no Supabase
            </span>
            <button
              onClick={handleCopySql}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
            >
              <span className="material-symbols-outlined text-base">
                {copied ? 'done' : 'content_copy'}
              </span>
              <span>{copied ? 'Copiado!' : 'Copiar SQL'}</span>
            </button>
          </div>

          <div className="relative">
            <pre className="p-4 bg-slate-900 text-slate-200 text-xs font-mono rounded-2xl max-h-56 overflow-y-auto overflow-x-auto leading-relaxed border border-slate-800">
              {SUPABASE_SQL_SCHEMA}
            </pre>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-600 leading-relaxed space-y-1">
            <strong className="font-bold text-slate-800 block">Como rodar o SQL no Supabase:</strong>
            <ol className="list-decimal list-inside space-y-1 pl-1">
              <li>Acesse seu projeto no painel do <strong className="font-semibold text-slate-800">Supabase</strong>.</li>
              <li>Vá em <strong className="font-semibold text-slate-800">SQL Editor</strong> na barra lateral esquerda.</li>
              <li>Cole o código SQL acima e clique em <strong className="font-semibold text-slate-800">Run</strong>.</li>
            </ol>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="py-3 px-6 rounded-2xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
