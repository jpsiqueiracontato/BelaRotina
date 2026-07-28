'use client';

import React, { useState } from 'react';
import { ActivityItem } from '@/lib/types';
import { calculateMinutesBetween, formatDuration, getBrasiliaNow } from '@/lib/utils';

interface FinishActiveModalProps {
  isOpen: boolean;
  activity: ActivityItem | null;
  onClose: () => void;
  onFinish: (id: string, updates: Partial<ActivityItem>) => void;
}

export const FinishActiveModal: React.FC<FinishActiveModalProps> = ({
  isOpen,
  activity,
  onClose,
  onFinish,
}) => {
  const [cryReason, setCryReason] = useState<
    'Fome' | 'Sono' | 'Gases' | 'Cólica' | 'Colo' | 'Calor' | 'Frio' | 'Trocar Fralda'
  >(activity?.cryReason || 'Fome');

  if (!isOpen || !activity) return null;

  const isSleep = activity.type === 'sono';

  const handleConfirmFinish = () => {
    const startD = activity.startDateStr || activity.dateStr;
    const startT = activity.startTime || activity.time;

    const { dateStr: nowEndDate, timeStr: nowEndTime } = getBrasiliaNow();

    const durationMinutes = calculateMinutesBetween(startD, startT, nowEndDate, nowEndTime);
    const durText = formatDuration(durationMinutes);

    let title = isSleep ? 'Acordou / Soneca' : `Sessão de Choro (${cryReason})`;
    let details = isSleep
      ? `Dormiu por ${durText} (das ${startT} às ${nowEndTime}).`
      : `Chorou por ${durText} (das ${startT} às ${nowEndTime}). Motivo aparente: ${cryReason}.`;

    onFinish(activity.id, {
      inProgress: false,
      endDateStr: nowEndDate,
      endTime: nowEndTime,
      durationMinutes,
      title,
      details,
      relativeTime: 'Agora mesmo',
      cryReason: !isSleep ? cryReason : activity.cryReason,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-surface-dim w-full max-w-md rounded-[2.5rem] p-6 shadow-2xl space-y-5">
        <div className="flex justify-between items-center pb-3 border-b border-surface-container">
          <div className="flex items-center gap-2">
            <span
              className={`material-symbols-outlined text-2xl ${
                isSleep ? 'text-indigo-600' : 'text-red-600'
              }`}
            >
              {isSleep ? 'bedtime' : 'sentiment_dissatisfied'}
            </span>
            <h2 className="font-headline-md text-lg font-bold text-primary">
              {isSleep ? 'Encerrar Sono' : 'Encerrar Choro'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <div
          className={`p-4 rounded-2xl ${
            isSleep ? 'bg-indigo-950 text-white' : 'bg-red-950 text-white'
          } flex flex-col gap-1`}
        >
          <span className="text-xs uppercase font-bold tracking-wider opacity-80">
            Status Atual
          </span>
          <span className="text-lg font-extrabold">
            {isSleep ? 'Sono em Andamento' : 'Choro em Andamento'}
          </span>
          <span className="text-xs opacity-90 mt-1">
            Iniciado às {activity.startTime || activity.time} ({activity.startDateStr || activity.dateStr})
          </span>
        </div>

        {!isSleep && (
          <div>
            <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-on-surface-variant mb-2">
              Motivo Aparente
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  'Fome',
                  'Sono',
                  'Gases',
                  'Cólica',
                  'Colo',
                  'Calor',
                  'Frio',
                  'Trocar Fralda',
                ] as const
              ).map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setCryReason(reason)}
                  className={`py-2 px-1 rounded-xl text-[11px] font-bold border transition-all text-center cursor-pointer ${
                    cryReason === reason
                      ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                      : 'bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="p-3.5 bg-surface-container-low rounded-2xl border border-surface-container flex items-center gap-2.5 text-xs text-on-surface-variant font-medium">
          <span className="material-symbols-outlined text-primary text-lg shrink-0">
            schedule
          </span>
          <span>
            Ao clicar abaixo, o horário de término será gravado automaticamente com a hora atual de Brasília.
          </span>
        </div>

        <button
          onClick={handleConfirmFinish}
          className={`w-full py-4 rounded-full text-white font-bold text-sm transition-all shadow-lg cursor-pointer flex items-center justify-center gap-2 ${
            isSleep
              ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/30'
              : 'bg-red-600 hover:bg-red-700 shadow-red-500/30'
          }`}
        >
          <span className="material-symbols-outlined text-xl">stop_circle</span>
          {isSleep ? 'Acordou Agora' : 'Parou de Chorar Agora'}
        </button>
      </div>
    </div>
  );
};
