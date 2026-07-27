'use client';

import React from 'react';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const notifications = [
    {
      id: 'n1',
      title: 'Próxima Mamada Recomendada',
      time: 'Há 10 min',
      message: 'Faz 2h30m desde a última mamada no peito esquerdo.',
      type: 'mamada',
      unread: true,
    },
    {
      id: 'n2',
      title: 'Lembrete do Estoque de Leite',
      time: 'Há 1 hora',
      message: 'Você possui 320ml de leite armazenados na geladeira.',
      type: 'leite',
      unread: true,
    },
    {
      id: 'n3',
      title: 'Acompanhamento do Mês 3',
      time: 'Hoje, 09:00',
      message: 'Confira os marcos de desenvolvimento esperados para o 3º mês no perfil do Bento!',
      type: 'perfil',
      unread: false,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-surface-dim w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-surface-container">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-xl">notifications</span>
            <h2 className="font-headline-md text-xl font-bold text-primary">Notificações</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-2xl border transition-all ${
                n.unread
                  ? 'bg-primary-fixed/20 border-primary-fixed/50'
                  : 'bg-surface-container-low border-surface-container'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-label-md text-sm font-bold text-primary">{n.title}</h3>
                <span className="text-[11px] text-on-surface-variant">{n.time}</span>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">{n.message}</p>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full mt-5 py-3.5 rounded-2xl bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container transition-colors"
        >
          Entendido
        </button>
      </div>
    </div>
  );
};
