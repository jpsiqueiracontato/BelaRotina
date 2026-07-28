'use client';

import React, { useState } from 'react';
import { ActivityItem } from '@/lib/types';
import { calculateMinutesBetween, formatDuration, formatTime12h, getBrasiliaNow } from '@/lib/utils';

interface EditActivityModalProps {
  isOpen: boolean;
  activity: ActivityItem | null;
  onClose: () => void;
  onSave: (id: string, updates: Partial<ActivityItem>) => void;
  onDelete: (id: string) => void;
}

export const EditActivityModal: React.FC<EditActivityModalProps> = ({
  isOpen,
  activity,
  onClose,
  onSave,
  onDelete,
}) => {
  const [prevActivityId, setPrevActivityId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [startDateStr, setStartDateStr] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDateStr, setEndDateStr] = useState('');
  const [endTime, setEndTime] = useState('');
  const [inProgress, setInProgress] = useState(false);
  const [cryReason, setCryReason] = useState<'Fome' | 'Sono' | 'Gases' | 'Cólica' | 'Colo' | 'Calor' | 'Frio' | 'Trocar Fralda' | undefined>(undefined);
  const [diaperCondition, setDiaperCondition] = useState<'vazia' | 'molhada' | 'suja' | 'misto' | undefined>(undefined);
  const [poopLevel, setPoopLevel] = useState<'1 - Pouco' | '2 - Médio' | '3 - Muito' | '4 - Bomba' | undefined>(undefined);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (activity && activity.id !== prevActivityId) {
    setPrevActivityId(activity.id);
    setTitle(activity.title || '');
    setDetails(activity.details || '');
    const brNow = getBrasiliaNow();
    setStartDateStr(activity.startDateStr || activity.dateStr || brNow.dateStr);
    setStartTime(activity.startTime || '12:00');
    setEndDateStr(activity.endDateStr || activity.dateStr || brNow.dateStr);
    setEndTime(activity.endTime || '12:00');
    setInProgress(!!activity.inProgress);
    setCryReason(activity.cryReason);
    setDiaperCondition(activity.diaperCondition);
    setPoopLevel(activity.poopLevel);
    setConfirmDelete(false);
  }

  if (!isOpen || !activity) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    let durationMinutes: number | undefined = undefined;
    if (!inProgress && startDateStr && startTime && endDateStr && endTime) {
      durationMinutes = calculateMinutesBetween(startDateStr, startTime, endDateStr, endTime);
    }

    const formattedTime = formatTime12h(startTime);

    onSave(activity.id, {
      title,
      details,
      dateStr: startDateStr,
      startDateStr,
      startTime,
      endDateStr: inProgress ? undefined : endDateStr,
      endTime: inProgress ? undefined : endTime,
      time: formattedTime,
      inProgress,
      durationMinutes,
      relativeTime: inProgress ? 'Em andamento' : 'Editado',
      cryReason: activity.type === 'choro' ? cryReason : activity.cryReason,
      diaperCondition: activity.type === 'fralda' ? diaperCondition : activity.diaperCondition,
      poopLevel: activity.type === 'fralda' ? poopLevel : activity.poopLevel,
    });

    onClose();
  };

  const handleDelete = () => {
    onDelete(activity.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-surface-dim w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5">
        {/* Modal Header */}
        <div className="flex justify-between items-center pb-3 border-b border-surface-container">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-2xl text-primary">edit_note</span>
            <h2 className="font-headline-md text-xl font-bold text-primary">
              Editar Acontecimento
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-on-surface-variant mb-1">
              Título
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-sm font-semibold text-primary focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <div>
            <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-on-surface-variant mb-1">
              Detalhes / Descrição
            </label>
            <textarea
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-sm font-medium text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Conditional Fralda Controls */}
          {activity.type === 'fralda' && (
            <div className="space-y-3 p-3 bg-sky-50/60 rounded-2xl border border-sky-100">
              <div>
                <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-sky-900 mb-1">
                  Condição da Fralda
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['vazia', 'molhada', 'suja', 'misto'] as const).map((cond) => (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => setDiaperCondition(cond)}
                      className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                        diaperCondition === cond
                          ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                          : 'bg-white border-sky-200 text-sky-900 hover:bg-sky-100'
                      }`}
                    >
                      {cond === 'vazia' ? 'Vazia' : cond === 'molhada' ? 'Molhada' : cond === 'suja' ? 'Suja' : 'Misto'}
                    </button>
                  ))}
                </div>
              </div>

              {(diaperCondition === 'suja' || diaperCondition === 'misto') && (
                <div>
                  <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-amber-900 mb-1">
                    Nível de Cocô
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['1 - Pouco', '2 - Médio', '3 - Muito', '4 - Bomba'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setPoopLevel(lvl)}
                        className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                          poopLevel === lvl
                            ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                            : 'bg-white border-amber-200 text-amber-900 hover:bg-amber-100'
                        }`}
                      >
                        {lvl.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Conditional Choro Controls */}
          {activity.type === 'choro' && (
            <div className="p-3 bg-amber-50/60 rounded-2xl border border-amber-100">
              <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-amber-900 mb-1">
                Motivo Aparente do Choro
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['Fome', 'Sono', 'Gases', 'Cólica', 'Colo', 'Calor', 'Frio', 'Trocar Fralda'] as const).map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setCryReason(reason)}
                    className={`py-2 px-1 rounded-xl text-[11px] font-bold border transition-all text-center cursor-pointer ${
                      cryReason === reason
                        ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                        : 'bg-white border-amber-200 text-amber-900 hover:bg-amber-100'
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-on-surface-variant mb-1">
                Data de Início
              </label>
              <input
                type="date"
                value={startDateStr}
                onChange={(e) => setStartDateStr(e.target.value)}
                className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-sm font-semibold text-primary"
                required
              />
            </div>
            <div>
              <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-on-surface-variant mb-1">
                Hora de Início
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-sm font-semibold text-primary"
                required
              />
            </div>
          </div>

          <div className="flex items-center gap-2 py-1">
            <input
              type="checkbox"
              id="inProgressEdit"
              checked={inProgress}
              onChange={(e) => setInProgress(e.target.checked)}
              className="w-4 h-4 accent-primary rounded cursor-pointer"
            />
            <label htmlFor="inProgressEdit" className="text-xs font-bold text-primary cursor-pointer">
              Evento em andamento (não encerrado)
            </label>
          </div>

          {!inProgress && (
            <div className="grid grid-cols-2 gap-3 animate-in fade-in duration-150">
              <div>
                <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-on-surface-variant mb-1">
                  Data de Término
                </label>
                <input
                  type="date"
                  value={endDateStr}
                  onChange={(e) => setEndDateStr(e.target.value)}
                  className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-sm font-semibold text-primary"
                />
              </div>
              <div>
                <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-on-surface-variant mb-1">
                  Hora de Término
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-sm font-semibold text-primary"
                />
              </div>
            </div>
          )}

          {/* Delete Area */}
          <div className="pt-2 pb-1 border-t border-surface-container">
            {confirmDelete ? (
              <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-red-800">
                  Tem certeza que deseja excluir?
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-1.5 bg-white border border-red-200 text-red-800 text-xs font-bold rounded-xl"
                  >
                    Não
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="px-3 py-1.5 bg-red-600 text-white text-xs font-bold rounded-xl shadow-xs"
                  >
                    Sim, Excluir
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full py-2.5 rounded-2xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">delete</span>
                Excluir este Acontecimento
              </button>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 rounded-2xl bg-surface-container text-on-surface font-label-md font-semibold hover:bg-surface-container-high transition-colors text-sm cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3.5 rounded-2xl bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container transition-colors shadow-lg shadow-primary/20 text-sm cursor-pointer"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
