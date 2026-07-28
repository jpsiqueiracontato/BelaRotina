'use client';

import React, { useState } from 'react';
import { ActivityItem } from '@/lib/types';
import { BabyBottleIcon, BabyDiaperIcon, BreastPumpIcon } from '@/components/icons/BabyIcons';
import { calculateMinutesBetween, formatDuration, getBrasiliaNow, formatTime12h } from '@/lib/utils';

interface AddActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (activity: Omit<ActivityItem, 'id' | 'timestamp'>) => void;
  initialType?: 'mamada' | 'sono' | 'fralda' | 'choro' | 'leite' | 'extracao' | 'outro';
  hideTypeSelector?: boolean;
}

export const AddActivityModal: React.FC<AddActivityModalProps> = ({
  isOpen,
  onClose,
  onAdd,
  initialType = 'mamada',
  hideTypeSelector = false,
}) => {
  const [type, setType] = useState<ActivityItem['type']>(initialType);
  const [prevInitialType, setPrevInitialType] = useState<ActivityItem['type']>(initialType);
  const [prevIsOpen, setPrevIsOpen] = useState<boolean>(isOpen);

  // Common Date & Time states
  const [startDateStr, setStartDateStr] = useState<string>(() => getBrasiliaNow().dateStr);
  const [startTime, setStartTime] = useState<string>(() => getBrasiliaNow().timeStr);
  const [endDateStr, setEndDateStr] = useState<string>(() => getBrasiliaNow().dateStr);
  const [endTime, setEndTime] = useState<string>(() => getBrasiliaNow().timeStr);

  // Sono states
  const [sleepMode, setSleepMode] = useState<'dormiu_agora' | 'registrar_sono'>('dormiu_agora');

  // Amamentação states
  const [feedType, setFeedType] = useState<'esquerdo' | 'direito' | 'mamadeira'>('esquerdo');
  const [bottleMilkType, setBottleMilkType] = useState<'materno' | 'aptamil'>('materno');
  const [amountMl, setAmountMl] = useState<number>(120);

  // Fralda states
  const [diaperCondition, setDiaperCondition] = useState<'vazia' | 'molhada' | 'suja' | 'misto'>('molhada');
  const [poopLevel, setPoopLevel] = useState<'1 - Pouco' | '2 - Médio' | '3 - Muito' | '4 - Bomba'>('2 - Médio');

  // Choro states
  const [cryMode, setCryMode] = useState<'comecou_agora' | 'registrar_choro'>('comecou_agora');
  const [cryReason, setCryReason] = useState<'Fome' | 'Sono' | 'Gases' | 'Cólica' | 'Colo' | 'Calor' | 'Frio' | 'Trocar Fralda'>('Fome');

  // Notes
  const [details, setDetails] = useState<string>('');

  if (prevInitialType !== initialType) {
    setPrevInitialType(initialType);
    setType(initialType);
  }

  // Reset form cleanly during render when modal opens
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      const brNow = getBrasiliaNow();
      setStartDateStr(brNow.dateStr);
      setStartTime(brNow.timeStr);
      setEndDateStr(brNow.dateStr);
      setEndTime(brNow.timeStr);
      setSleepMode('dormiu_agora');
      setFeedType('esquerdo');
      setBottleMilkType('materno');
      setAmountMl(120);
      setDiaperCondition('molhada');
      setPoopLevel('2 - Médio');
      setCryMode('comecou_agora');
      setCryReason('Fome');
      setDetails(''); // Always start blank on open
    }
  }

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const brNow = getBrasiliaNow();
    const finalStartDate = startDateStr || brNow.dateStr;
    const finalStartTime = startTime || brNow.timeStr;
    const finalEndDate = endDateStr || brNow.dateStr;
    const finalEndTime = endTime || brNow.timeStr;

    const cleanUserDetails = details.trim();
    let title = '';
    let formattedDetails = '';
    let durationMinutes: number | undefined = undefined;
    let inProgress = false;

    const formattedTime = formatTime12h(finalStartTime);

    if (type === 'sono') {
      if (sleepMode === 'dormiu_agora') {
        title = 'Sono em andamento';
        const baseMsg = `Dormiu às ${finalStartTime} (em andamento)`;
        formattedDetails = cleanUserDetails ? `${baseMsg}. Obs: ${cleanUserDetails}` : baseMsg;
        inProgress = true;
      } else {
        durationMinutes = calculateMinutesBetween(finalStartDate, finalStartTime, finalEndDate, finalEndTime);
        const durText = formatDuration(durationMinutes);
        title = 'Acordou / Soneca';
        const baseMsg = `Dormiu por ${durText} (das ${finalStartTime} às ${finalEndTime}).`;
        formattedDetails = cleanUserDetails ? `${baseMsg} Obs: ${cleanUserDetails}` : baseMsg;
      }
    } else if (type === 'mamada') {
      durationMinutes = calculateMinutesBetween(finalStartDate, finalStartTime, finalEndDate, finalEndTime);
      const durText = formatDuration(durationMinutes);

      if (feedType === 'mamadeira') {
        const milkLabel = bottleMilkType === 'materno' ? 'Leite Materno' : 'Aptamil';
        title = `Amamentação (Mamadeira - ${milkLabel})`;
        const baseMsg = `Mamadeira: ${amountMl}ml de ${milkLabel}. Duração: ${durText} (das ${finalStartTime} às ${finalEndTime}).`;
        formattedDetails = cleanUserDetails ? `${baseMsg} Obs: ${cleanUserDetails}` : baseMsg;
      } else {
        const sideText = feedType === 'esquerdo' ? 'Peito Esquerdo' : 'Peito Direito';
        title = `Amamentação (${sideText})`;
        const baseMsg = `${sideText}. Duração: ${durText} (das ${finalStartTime} às ${finalEndTime}).`;
        formattedDetails = cleanUserDetails ? `${baseMsg} Obs: ${cleanUserDetails}` : baseMsg;
      }
    } else if (type === 'fralda') {
      const conditionLabels = {
        vazia: 'Vazia',
        molhada: 'Molhada',
        suja: 'Suja',
        misto: 'Molhada + Suja',
      };
      const label = conditionLabels[diaperCondition];
      const hasPoop = diaperCondition === 'suja' || diaperCondition === 'misto';
      const poopShort = hasPoop ? ` (Nível ${poopLevel.split(' ')[0]})` : '';

      title = `Troca de Fralda (${label}${poopShort})`;
      const diaperSummary = `Fralda ${label}${hasPoop ? ` (Nível: ${poopLevel})` : ''} às ${finalStartTime}.`;
      formattedDetails = cleanUserDetails ? `${diaperSummary} Obs: ${cleanUserDetails}` : diaperSummary;
    } else if (type === 'choro') {
      if (cryMode === 'comecou_agora') {
        title = `Choro em andamento (${cryReason})`;
        const baseMsg = `Começou a chorar às ${finalStartTime} (em andamento). Motivo aparente: ${cryReason}.`;
        formattedDetails = cleanUserDetails ? `${baseMsg} Obs: ${cleanUserDetails}` : baseMsg;
        inProgress = true;
      } else {
        durationMinutes = calculateMinutesBetween(finalStartDate, finalStartTime, finalEndDate, finalEndTime);
        const durText = formatDuration(durationMinutes);
        title = `Sessão de Choro (${cryReason})`;
        const baseMsg = `Chorou por ${durText} (das ${finalStartTime} às ${finalEndTime}). Motivo aparente: ${cryReason}.`;
        formattedDetails = cleanUserDetails ? `${baseMsg} Obs: ${cleanUserDetails}` : baseMsg;
      }
    } else if (type === 'leite') {
      title = 'Extração de Leite';
      const baseMsg = `${amountMl}ml de leite materno extraído.`;
      formattedDetails = cleanUserDetails ? `${baseMsg} Obs: ${cleanUserDetails}` : baseMsg;
    } else {
      title = 'Outro Registro';
      formattedDetails = cleanUserDetails || 'Registro de rotina.';
    }

    onAdd({
      type,
      title,
      details: formattedDetails,
      time: formattedTime,
      relativeTime: inProgress ? 'Em andamento' : 'Agora mesmo',
      dateStr: finalStartDate,
      durationMinutes,
      amountMl: feedType === 'mamadeira' || type === 'leite' ? amountMl : undefined,
      diaperType:
        type === 'fralda'
          ? diaperCondition === 'molhada'
            ? 'xixi'
            : diaperCondition === 'suja'
            ? 'coco'
            : 'misto'
          : undefined,
      breastSide: type === 'mamada' && feedType !== 'mamadeira' ? feedType : undefined,
      inProgress,
      startDateStr: finalStartDate,
      startTime: finalStartTime,
      endDateStr: finalEndDate,
      endTime: finalEndTime,
      feedType: type === 'mamada' ? feedType : undefined,
      bottleMilkType: type === 'mamada' && feedType === 'mamadeira' ? bottleMilkType : undefined,
      diaperCondition: type === 'fralda' ? diaperCondition : undefined,
      poopLevel: type === 'fralda' && (diaperCondition === 'suja' || diaperCondition === 'misto') ? poopLevel : undefined,
      cryReason: type === 'choro' ? cryReason : undefined,
    });

    setDetails('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-surface-dim w-full max-w-lg rounded-t-[2.5rem] sm:rounded-[2.5rem] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-surface-container">
          <h2 className="font-headline-md text-lg sm:text-xl font-bold text-primary flex items-center gap-2">
            <span>Adicionar</span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 font-bold capitalize">
              {type === 'mamada' ? 'Amamentação' : type === 'leite' ? 'Extração' : type}
            </span>
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Optional Category Selector (hidden when hideTypeSelector is true) */}
          {!hideTypeSelector && (
            <div>
              <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-on-surface-variant mb-2">
                Tipo de Atividade
              </label>
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setType('mamada')}
                  className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center border transition-all cursor-pointer ${
                    type === 'mamada'
                      ? 'bg-rose-50 border-rose-300 text-rose-800 font-bold shadow-xs'
                      : 'bg-surface-container-low border-transparent text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  <BabyBottleIcon size={20} />
                  <span className="text-[10px] font-bold leading-tight mt-0.5">Amamentação</span>
                </button>

                <button
                  type="button"
                  onClick={() => setType('leite')}
                  className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center border transition-all cursor-pointer ${
                    type === 'leite'
                      ? 'bg-pink-50 border-pink-300 text-pink-800 font-bold shadow-xs'
                      : 'bg-surface-container-low border-transparent text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  <BreastPumpIcon size={20} />
                  <span className="text-[10px] font-bold leading-tight mt-0.5">Extração</span>
                </button>

                <button
                  type="button"
                  onClick={() => setType('sono')}
                  className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center border transition-all cursor-pointer ${
                    type === 'sono'
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-800 font-bold shadow-xs'
                      : 'bg-surface-container-low border-transparent text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-xl text-indigo-600">bedtime</span>
                  <span className="text-[10px] font-bold leading-tight mt-0.5">Sono</span>
                </button>

                <button
                  type="button"
                  onClick={() => setType('fralda')}
                  className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center border transition-all cursor-pointer ${
                    type === 'fralda'
                      ? 'bg-sky-50 border-sky-300 text-sky-800 font-bold shadow-xs'
                      : 'bg-surface-container-low border-transparent text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  <BabyDiaperIcon size={20} />
                  <span className="text-[10px] font-bold leading-tight mt-0.5">Fralda</span>
                </button>

                <button
                  type="button"
                  onClick={() => setType('choro')}
                  className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center border transition-all cursor-pointer ${
                    type === 'choro'
                      ? 'bg-amber-50 border-amber-300 text-amber-800 font-bold shadow-xs'
                      : 'bg-surface-container-low border-transparent text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-xl text-amber-600">
                    sentiment_dissatisfied
                  </span>
                  <span className="text-[10px] font-bold leading-tight mt-0.5">Choro</span>
                </button>
              </div>
            </div>
          )}

          {/* ================= SONO FLOW ================= */}
          {type === 'sono' && (
            <div className="space-y-4">
              <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-on-surface-variant">
                Opção do Registro de Sono
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSleepMode('dormiu_agora')}
                  className={`py-3 px-3 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    sleepMode === 'dormiu_agora'
                      ? 'bg-indigo-900 text-white border-indigo-900 shadow-md ring-2 ring-indigo-400'
                      : 'bg-surface-container-low text-on-surface-variant border-surface-container hover:bg-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-xl">play_circle</span>
                  Está Dormindo Agora
                </button>

                <button
                  type="button"
                  onClick={() => setSleepMode('registrar_sono')}
                  className={`py-3 px-3 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    sleepMode === 'registrar_sono'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                      : 'bg-surface-container-low text-on-surface-variant border-surface-container hover:bg-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-xl">edit_calendar</span>
                  Registrar Sono Passado
                </button>
              </div>

              {sleepMode === 'dormiu_agora' ? (
                <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-900 text-xs font-medium space-y-2">
                  <p className="flex items-center gap-2 font-bold text-sm text-indigo-950">
                    <span className="material-symbols-outlined text-lg text-indigo-600">info</span>
                    Contagem em Tempo Real
                  </p>
                  <p>
                    Isso vai iniciar a contagem de sono na Agenda. O botão na tela inicial ficará em destaque (azul marinho escuro). Quando o bebê acordar, basta clicar no botão novamente!
                  </p>
                  <div className="pt-2 grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-label-md text-[10px] uppercase font-bold text-indigo-900 mb-1">
                        Dia de Início
                      </label>
                      <input
                        type="date"
                        value={startDateStr}
                        onChange={(e) => setStartDateStr(e.target.value)}
                        className="w-full bg-white border border-indigo-200 rounded-xl p-2.5 text-indigo-950 font-bold text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-label-md text-[10px] uppercase font-bold text-indigo-900 mb-1">
                        Hora de Início
                      </label>
                      <input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full bg-white border border-indigo-200 rounded-xl p-2.5 text-indigo-950 font-bold text-xs"
                        required
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 bg-surface-container-low p-3.5 rounded-2xl border border-surface-container">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-label-md text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                        Dia de Início
                      </label>
                      <input
                        type="date"
                        value={startDateStr}
                        onChange={(e) => setStartDateStr(e.target.value)}
                        className="w-full bg-white border border-surface-container rounded-xl p-2.5 text-xs font-semibold text-primary"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-label-md text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                        Hora que Dormiu
                      </label>
                      <input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full bg-white border border-surface-container rounded-xl p-2.5 text-xs font-semibold text-primary"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-label-md text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                        Dia de Fim
                      </label>
                      <input
                        type="date"
                        value={endDateStr}
                        onChange={(e) => setEndDateStr(e.target.value)}
                        className="w-full bg-white border border-surface-container rounded-xl p-2.5 text-xs font-semibold text-primary"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-label-md text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                        Hora que Acordou
                      </label>
                      <input
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-full bg-white border border-surface-container rounded-xl p-2.5 text-xs font-semibold text-primary"
                        required
                      />
                    </div>
                  </div>

                  <div className="text-right text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
                    Duração calculada: {formatDuration(calculateMinutesBetween(startDateStr, startTime, endDateStr, endTime))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= AMAMENTAÇÃO FLOW ================= */}
          {type === 'mamada' && (
            <div className="space-y-4">
              <div>
                <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-on-surface-variant mb-2">
                  Forma de Amamentação
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setFeedType('esquerdo')}
                    className={`py-2.5 px-1 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                      feedType === 'esquerdo'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                        : 'bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    Peito Esquerdo
                  </button>

                  <button
                    type="button"
                    onClick={() => setFeedType('direito')}
                    className={`py-2.5 px-1 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                      feedType === 'direito'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                        : 'bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    Peito Direito
                  </button>

                  <button
                    type="button"
                    onClick={() => setFeedType('mamadeira')}
                    className={`py-2.5 px-1 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                      feedType === 'mamadeira'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                        : 'bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    Mamadeira
                  </button>
                </div>
              </div>

              {/* If Mamadeira: Milk type and ML */}
              {feedType === 'mamadeira' && (
                <div className="p-3.5 bg-rose-50/70 border border-rose-100 rounded-2xl space-y-3">
                  <div>
                    <label className="block font-label-md text-[11px] uppercase font-bold text-rose-900 mb-1.5">
                      Tipo do Leite
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBottleMilkType('materno')}
                        className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                          bottleMilkType === 'materno'
                            ? 'bg-rose-700 text-white border-rose-700'
                            : 'bg-white text-rose-900 border-rose-200 hover:bg-rose-100'
                        }`}
                      >
                        Leite Materno
                      </button>
                      <button
                        type="button"
                        onClick={() => setBottleMilkType('aptamil')}
                        className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                          bottleMilkType === 'aptamil'
                            ? 'bg-rose-700 text-white border-rose-700'
                            : 'bg-white text-rose-900 border-rose-200 hover:bg-rose-100'
                        }`}
                      >
                        Aptamil / Fórmula
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-label-md text-[11px] uppercase font-bold text-rose-900 mb-1">
                      Quantidade Ingerida (ML)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={10}
                        max={500}
                        step={5}
                        value={amountMl}
                        onChange={(e) => setAmountMl(Number(e.target.value))}
                        className="w-full bg-white border border-rose-200 rounded-xl p-2.5 text-rose-950 font-bold text-sm"
                        required
                      />
                      <span className="font-bold text-sm text-rose-800">ML</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Dates and Times */}
              <div className="space-y-3 bg-surface-container-low p-3.5 rounded-2xl border border-surface-container">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-label-md text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                      Dia de Início
                    </label>
                    <input
                      type="date"
                      value={startDateStr}
                      onChange={(e) => setStartDateStr(e.target.value)}
                      className="w-full bg-white border border-surface-container rounded-xl p-2.5 text-xs font-semibold text-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-label-md text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                      Hora que Iniciou
                    </label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full bg-white border border-surface-container rounded-xl p-2.5 text-xs font-semibold text-primary"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-label-md text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                      Dia de Fim
                    </label>
                    <input
                      type="date"
                      value={endDateStr}
                      onChange={(e) => setEndDateStr(e.target.value)}
                      className="w-full bg-white border border-surface-container rounded-xl p-2.5 text-xs font-semibold text-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-label-md text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                      Hora que Terminou
                    </label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full bg-white border border-surface-container rounded-xl p-2.5 text-xs font-semibold text-primary"
                      required
                    />
                  </div>
                </div>

                <div className="text-right text-xs font-bold text-rose-700 bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-100">
                  Duração: {formatDuration(calculateMinutesBetween(startDateStr, startTime, endDateStr, endTime))}
                </div>
              </div>
            </div>
          )}

          {/* ================= EXTRAÇÃO DE LEITE FLOW ================= */}
          {type === 'leite' && (
            <div className="space-y-4">
              <div className="p-4 bg-pink-50/80 border border-pink-100 rounded-2xl space-y-3.5">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-label-md text-[11px] uppercase font-bold text-pink-900 mb-1">
                      Data
                    </label>
                    <input
                      type="date"
                      value={startDateStr}
                      onChange={(e) => setStartDateStr(e.target.value)}
                      className="w-full bg-white border border-pink-200 rounded-xl p-2.5 text-xs font-semibold text-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-label-md text-[11px] uppercase font-bold text-pink-900 mb-1">
                      Horário
                    </label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full bg-white border border-pink-200 rounded-xl p-2.5 text-xs font-semibold text-primary"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-label-md text-[11px] uppercase font-bold text-pink-900 mb-1">
                    Quantidade de Leite Extraído (ML)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={10}
                      max={600}
                      step={5}
                      value={amountMl}
                      onChange={(e) => setAmountMl(Number(e.target.value))}
                      className="w-full bg-white border border-pink-200 rounded-xl p-2.5 text-pink-950 font-bold text-sm"
                      required
                    />
                    <span className="font-bold text-sm text-pink-800">ML</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= FRALDA FLOW ================= */}
          {type === 'fralda' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-label-md text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                    Data de Troca
                  </label>
                  <input
                    type="date"
                    value={startDateStr}
                    onChange={(e) => setStartDateStr(e.target.value)}
                    className="w-full bg-surface-container-low border border-surface-container rounded-xl p-2.5 text-xs font-semibold text-primary"
                    required
                  />
                </div>
                <div>
                  <label className="block font-label-md text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                    Horário de Troca
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-surface-container-low border border-surface-container rounded-xl p-2.5 text-xs font-semibold text-primary"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-on-surface-variant mb-2">
                  Estado da Fralda
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { key: 'vazia', label: 'Vazia' },
                      { key: 'molhada', label: 'Molhada' },
                      { key: 'suja', label: 'Suja' },
                      { key: 'misto', label: 'Molhada + Suja' },
                    ] as const
                  ).map((cond) => (
                    <button
                      key={cond.key}
                      type="button"
                      onClick={() => setDiaperCondition(cond.key)}
                      className={`py-3 px-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                        diaperCondition === cond.key
                          ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                          : 'bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container'
                      }`}
                    >
                      {cond.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Poop Level Selection if Suja or Molhada + Suja */}
              {(diaperCondition === 'suja' || diaperCondition === 'misto') && (
                <div className="p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-2xl space-y-2">
                  <label className="block font-label-md text-xs uppercase font-bold text-amber-900">
                    Nível de Sujeira / Cocô
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        '1 - Pouco',
                        '2 - Médio',
                        '3 - Muito',
                        '4 - Bomba',
                      ] as const
                    ).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setPoopLevel(lvl)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          poopLevel === lvl
                            ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                            : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= CHORO FLOW ================= */}
          {type === 'choro' && (
            <div className="space-y-4">
              <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-on-surface-variant">
                Opção de Registro de Choro
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCryMode('comecou_agora')}
                  className={`py-3 px-2 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    cryMode === 'comecou_agora'
                      ? 'bg-red-900 text-white border-red-900 shadow-md ring-2 ring-red-400'
                      : 'bg-surface-container-low text-on-surface-variant border-surface-container hover:bg-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-xl">play_circle</span>
                  Está Chorando Agora
                </button>

                <button
                  type="button"
                  onClick={() => setCryMode('registrar_choro')}
                  className={`py-3 px-2 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    cryMode === 'registrar_choro'
                      ? 'bg-amber-600 text-white border-amber-600 shadow-md'
                      : 'bg-surface-container-low text-on-surface-variant border-surface-container hover:bg-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-xl">edit_calendar</span>
                  Registrar Choro Passado
                </button>
              </div>

              {/* Motivo Aparente for BOTH modes */}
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

              {cryMode === 'comecou_agora' ? (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-100 text-red-900 text-xs font-medium space-y-2">
                  <p className="flex items-center gap-2 font-bold text-sm text-red-950">
                    <span className="material-symbols-outlined text-lg text-red-600">info</span>
                    Contagem de Choro Iniciada
                  </p>
                  <p>
                    O botão na tela inicial ficará em vermelho escuro indicando choro em andamento. Ao parar de chorar, basta clicar no botão novamente!
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-label-md text-[10px] uppercase font-bold text-red-900 mb-1">
                        Dia de Início
                      </label>
                      <input
                        type="date"
                        value={startDateStr}
                        onChange={(e) => setStartDateStr(e.target.value)}
                        className="w-full bg-white border border-red-200 rounded-xl p-2.5 text-red-950 font-bold text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-label-md text-[10px] uppercase font-bold text-red-900 mb-1">
                        Hora de Início
                      </label>
                      <input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full bg-white border border-red-200 rounded-xl p-2.5 text-red-950 font-bold text-xs"
                        required
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 bg-surface-container-low p-3.5 rounded-2xl border border-surface-container">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-label-md text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                        Dia de Início
                      </label>
                      <input
                        type="date"
                        value={startDateStr}
                        onChange={(e) => setStartDateStr(e.target.value)}
                        className="w-full bg-white border border-surface-container rounded-xl p-2.5 text-xs font-semibold text-primary"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-label-md text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                        Hora que Iniciou
                      </label>
                      <input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full bg-white border border-surface-container rounded-xl p-2.5 text-xs font-semibold text-primary"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-label-md text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                        Dia de Fim
                      </label>
                      <input
                        type="date"
                        value={endDateStr}
                        onChange={(e) => setEndDateStr(e.target.value)}
                        className="w-full bg-white border border-surface-container rounded-xl p-2.5 text-xs font-semibold text-primary"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-label-md text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                        Hora que Parou
                      </label>
                      <input
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-full bg-white border border-surface-container rounded-xl p-2.5 text-xs font-semibold text-primary"
                        required
                      />
                    </div>
                  </div>

                  <div className="text-right text-xs font-bold text-red-700 bg-red-50 px-3 py-1.5 rounded-lg border border-red-100">
                    Duração: {formatDuration(calculateMinutesBetween(startDateStr, startTime, endDateStr, endTime))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Details / Notes */}
          <div>
            <label className="block font-label-md text-xs uppercase font-bold tracking-wider text-on-surface-variant mb-1">
              Observações (opcional)
            </label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Anotações adicionais sobre o momento..."
              className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-primary placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary min-h-[60px] text-xs"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-full bg-surface-container text-on-surface font-label-md font-semibold hover:bg-surface-container-high transition-colors cursor-pointer text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`flex-1 py-3 rounded-full text-white font-label-md font-bold transition-colors shadow-md cursor-pointer text-xs ${
                type === 'sono'
                  ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/25'
                  : type === 'mamada'
                  ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/25'
                  : type === 'leite'
                  ? 'bg-pink-600 hover:bg-pink-700 shadow-pink-500/25'
                  : type === 'fralda'
                  ? 'bg-sky-600 hover:bg-sky-700 shadow-sky-500/25'
                  : 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/25'
              }`}
            >
              Confirmar e Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
