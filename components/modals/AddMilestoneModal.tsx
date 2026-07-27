'use client';

import React, { useState } from 'react';
import { Milestone } from '@/lib/types';

interface AddMilestoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (milestone: Omit<Milestone, 'id'>) => void;
}

export const AddMilestoneModal: React.FC<AddMilestoneModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [title, setTitle] = useState('');
  const [statusText, setStatusText] = useState('Esperado para este mês');
  const [completed, setCompleted] = useState(false);
  const [expectedMonth, setExpectedMonth] = useState(3);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAdd({
      title: title.trim(),
      statusText: completed ? 'Alcançado recentemente' : statusText,
      completed,
      expectedMonth,
    });

    setTitle('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-surface-dim w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-surface-container">
          <h2 className="font-headline-md text-xl font-bold text-primary">
            Adicionar Marco / Anotação
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1.5">
              Nome do Marco ou Anotação
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Pegar o chocalho sozinho, Fazer carinha alegre..."
              className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3.5 text-primary font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <div>
            <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1.5">
              Mês Esperado
            </label>
            <select
              value={expectedMonth}
              onChange={(e) => setExpectedMonth(Number(e.target.value))}
              className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3.5 text-primary font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
                <option key={m} value={m}>
                  Mês {m}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 p-3.5 bg-surface-container-low rounded-2xl cursor-pointer" onClick={() => setCompleted(!completed)}>
            <input
              type="checkbox"
              checked={completed}
              onChange={(e) => setCompleted(e.target.checked)}
              className="w-5 h-5 rounded text-secondary focus:ring-secondary cursor-pointer"
            />
            <span className="font-label-md text-sm text-primary font-medium">
              Já foi alcançado pelo bebê!
            </span>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 rounded-2xl bg-surface-container text-on-surface font-label-md font-semibold hover:bg-surface-container-high transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3.5 rounded-2xl bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container transition-colors shadow-lg shadow-primary/20"
            >
              Adicionar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
