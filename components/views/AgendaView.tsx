'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ActivityItem } from '@/lib/types';
import { BabyBottleIcon, BabyDiaperIcon, BreastPumpIcon } from '@/components/icons/BabyIcons';
import { formatDateToInput, getBrasiliaNow, to24hTime, formatDuration } from '@/lib/utils';

function dateToIsoLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

interface AgendaViewProps {
  activities: ActivityItem[];
  onOpenAddModal: () => void;
  onEditActivity: (activity: ActivityItem) => void;
}

interface ProcessedEvent {
  act: ActivityItem;
  startMin: number;
  endMin: number;
  col: number;
  totalCols: number;
}

export const AgendaView: React.FC<AgendaViewProps> = ({
  activities,
  onOpenAddModal,
  onEditActivity,
}) => {
  const dateInputRef = useRef<HTMLInputElement>(null);
  const calendarContainerRef = useRef<HTMLDivElement>(null);

  // Default to today in Brasilia timezone
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const { dateStr } = getBrasiliaNow();
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  });

  const [activeFilter, setActiveFilter] = useState<'todos' | 'sono' | 'mamada' | 'extracao' | 'fralda' | 'choro'>('todos');
  const [viewMode, setViewMode] = useState<'grade' | 'lista'>('grade');

  const selectedDateIso = dateToIsoLocal(selectedDate);
  const { dateStr: todayIso, timeStr: nowTimeStr } = getBrasiliaNow();
  const isToday = selectedDateIso === todayIso;

  const getAgendaDisplayTitle = (act: ActivityItem): string => {
    if (act.type === 'sono') return act.title || 'Sono';
    if (act.type === 'mamada') return act.title || 'Amamentação';
    if (act.type === 'leite' || act.type === 'extracao') return act.title || 'Extração de Leite';
    if (act.type === 'fralda') return act.title || 'Troca de Fralda';
    if (act.type === 'choro') return act.title || 'Sessão de Choro';
    return act.title;
  };

  // Auto-scroll calendar grid to 07:00 or current time
  useEffect(() => {
    if (viewMode === 'grade' && calendarContainerRef.current) {
      let scrollHour = 7;
      if (isToday) {
        const [h] = nowTimeStr.split(':').map(Number);
        scrollHour = Math.max(0, h - 1);
      }
      calendarContainerRef.current.scrollTop = scrollHour * 60;
    }
  }, [selectedDateIso, viewMode, isToday, nowTimeStr]);

  // Generate 7 days around selectedDate
  const daysList = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(selectedDate);
    d.setDate(selectedDate.getDate() - 3 + i);
    const dayName = d.toLocaleDateString('pt-BR', { weekday: 'short' });
    const cleanDayName = dayName.replace('.', '').slice(0, 3);
    return {
      dateObj: d,
      dayNum: d.getDate(),
      label: cleanDayName.charAt(0).toUpperCase() + cleanDayName.slice(1),
      isoStr: dateToIsoLocal(d),
    };
  });

  // Calculate day range and position for each activity for selectedDateIso
  const eventsForDay: { act: ActivityItem; startMin: number; endMin: number }[] = [];

  activities.forEach((act) => {
    // Check category filter
    if (activeFilter === 'sono' && act.type !== 'sono') return;
    if (activeFilter === 'mamada' && act.type !== 'mamada') return;
    if (activeFilter === 'extracao' && act.type !== 'leite' && act.type !== 'extracao') return;
    if (activeFilter === 'fralda' && act.type !== 'fralda') return;
    if (activeFilter === 'choro' && act.type !== 'choro') return;

    const actStartDate = act.startDateStr || act.dateStr || selectedDateIso;
    const actEndDate = act.endDateStr || act.dateStr || actStartDate;

    // Check if event touches selectedDateIso
    if (actStartDate > selectedDateIso || actEndDate < selectedDateIso) {
      return;
    }

    let startMin = 0;
    if (actStartDate === selectedDateIso) {
      const time24 = to24hTime(act.startTime || act.time || '12:00');
      const [h, m] = time24.split(':').map(Number);
      startMin = (h || 0) * 60 + (m || 0);
    } else {
      startMin = 0; // Crosses from previous day
    }

    let endMin = 1439;
    if (act.inProgress) {
      if (isToday) {
        const [h, m] = nowTimeStr.split(':').map(Number);
        endMin = (h || 0) * 60 + (m || 0);
      } else {
        endMin = 1439;
      }
    } else if (actEndDate === selectedDateIso && act.endTime) {
      const time24 = to24hTime(act.endTime);
      const [h, m] = time24.split(':').map(Number);
      endMin = (h || 0) * 60 + (m || 0);
    } else if (actStartDate === selectedDateIso && act.durationMinutes) {
      endMin = startMin + act.durationMinutes;
    } else if (actEndDate > selectedDateIso) {
      endMin = 1439; // Crosses to next day
    } else {
      endMin = startMin + 30; // Point event default duration
    }

    if (endMin <= startMin) {
      endMin = Math.min(startMin + 25, 1439);
    }

    eventsForDay.push({ act, startMin, endMin });
  });

  // Calculate overlap columns for grid view
  eventsForDay.sort((a, b) => a.startMin - b.startMin || (b.endMin - b.startMin) - (a.endMin - a.startMin));

  const processedEvents: ProcessedEvent[] = [];
  const groups: { act: ActivityItem; startMin: number; endMin: number }[][] = [];

  eventsForDay.forEach((event) => {
    let placed = false;
    for (const group of groups) {
      const overlaps = group.some((g) => Math.max(g.startMin, event.startMin) < Math.min(g.endMin, event.endMin));
      if (overlaps) {
        group.push(event);
        placed = true;
        break;
      }
    }
    if (!placed) {
      groups.push([event]);
    }
  });

  groups.forEach((group) => {
    const columns: { startMin: number; endMin: number }[][] = [];
    group.forEach((item) => {
      let colIdx = 0;
      while (columns[colIdx] && columns[colIdx].some((c) => Math.max(c.startMin, item.startMin) < Math.min(c.endMin, item.endMin))) {
        colIdx++;
      }
      if (!columns[colIdx]) columns[colIdx] = [];
      columns[colIdx].push({ startMin: item.startMin, endMin: item.endMin });

      processedEvents.push({
        act: item.act,
        startMin: item.startMin,
        endMin: item.endMin,
        col: colIdx,
        totalCols: 1, // Will update below
      });
    });

    const totalCols = columns.length;
    processedEvents.forEach((pe) => {
      if (group.some((g) => g.act.id === pe.act.id)) {
        pe.totalCols = totalCols;
      }
    });
  });

  const handleOpenCalendar = () => {
    const input = dateInputRef.current;
    if (input) {
      if ('showPicker' in input && typeof (input as unknown as { showPicker: () => void }).showPicker === 'function') {
        (input as unknown as { showPicker: () => void }).showPicker();
      } else {
        input.click();
      }
    }
  };

  const handleDateInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val) {
      const [y, m, d] = val.split('-').map(Number);
      setSelectedDate(new Date(y, m - 1, d));
    }
  };

  const formattedHeaderFull = selectedDate.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const hoursList = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0') + ':00');

  // Helper for activity styling
  const getActivityStyle = (type: string) => {
    switch (type) {
      case 'sono':
        return {
          bg: 'bg-indigo-100/95 dark:bg-indigo-950/80',
          text: 'text-indigo-950 dark:text-indigo-200',
          border: 'border-l-4 border-l-indigo-600 border-indigo-200',
          badge: 'bg-indigo-600 text-white',
          icon: 'bedtime',
        };
      case 'mamada':
        return {
          bg: 'bg-rose-100/95 dark:bg-rose-950/80',
          text: 'text-rose-950 dark:text-rose-200',
          border: 'border-l-4 border-l-rose-500 border-rose-200',
          badge: 'bg-rose-500 text-white',
          icon: 'child_care',
        };
      case 'leite':
      case 'extracao':
        return {
          bg: 'bg-pink-100/95 dark:bg-pink-950/80',
          text: 'text-pink-950 dark:text-pink-200',
          border: 'border-l-4 border-l-pink-500 border-pink-200',
          badge: 'bg-pink-500 text-white',
          icon: 'water_drop',
        };
      case 'fralda':
        return {
          bg: 'bg-sky-100/95 dark:bg-sky-950/80',
          text: 'text-sky-950 dark:text-sky-200',
          border: 'border-l-4 border-l-sky-500 border-sky-200',
          badge: 'bg-sky-500 text-white',
          icon: 'soap',
        };
      case 'choro':
        return {
          bg: 'bg-amber-100/95 dark:bg-amber-950/80',
          text: 'text-amber-950 dark:text-amber-200',
          border: 'border-l-4 border-l-amber-500 border-amber-200',
          badge: 'bg-amber-500 text-white',
          icon: 'sentiment_dissatisfied',
        };
      default:
        return {
          bg: 'bg-slate-100 dark:bg-slate-800',
          text: 'text-slate-900 dark:text-slate-100',
          border: 'border-l-4 border-l-slate-500 border-slate-200',
          badge: 'bg-slate-500 text-white',
          icon: 'event',
        };
    }
  };

  return (
    <div className="flex-grow max-w-2xl mx-auto w-full pb-28 md:pb-12 pt-3 md:pt-6">
      {/* Date Header */}
      <section className="mb-4">
        <div className="flex items-center justify-between mb-4 px-1">
          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenCalendar}
              className="flex items-center gap-2 bg-white border border-surface-container/80 hover:border-primary/50 text-primary px-3.5 py-2 rounded-2xl shadow-2xs transition-all cursor-pointer group active:scale-95"
              title="Escolher data no calendário"
            >
              <span className="material-symbols-outlined text-blue-600 text-xl group-hover:scale-110 transition-transform">
                calendar_month
              </span>
              <div className="text-left">
                <span className="block font-headline-md text-sm font-bold capitalize text-primary leading-tight">
                  {formattedHeaderFull}
                </span>
                <span className="block text-[10px] text-on-surface-variant font-medium">
                  Clique para alterar
                </span>
              </div>
            </button>

            <input
              ref={dateInputRef}
              type="date"
              value={formatDateToInput(selectedDateIso)}
              onChange={handleDateInputChange}
              className="sr-only opacity-0 w-0 h-0 absolute"
            />
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Switcher */}
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => setViewMode('grade')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'grade'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Visão em Grade (Google Agenda)"
              >
                Grade
              </button>
              <button
                onClick={() => setViewMode('lista')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'lista'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Visão em Lista"
              >
                Lista
              </button>
            </div>

            {/* Prev/Next buttons */}
            <div className="flex gap-1">
              <button
                onClick={() => {
                  const prev = new Date(selectedDate);
                  prev.setDate(prev.getDate() - 1);
                  setSelectedDate(prev);
                }}
                aria-label="Dia anterior"
                className="w-8 h-8 flex items-center justify-center rounded-full bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">chevron_left</span>
              </button>
              <button
                onClick={() => {
                  const next = new Date(selectedDate);
                  next.setDate(next.getDate() + 1);
                  setSelectedDate(next);
                }}
                aria-label="Próximo dia"
                className="w-8 h-8 flex items-center justify-center rounded-full bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">chevron_right</span>
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Week Selector */}
        <div className="flex justify-between items-center overflow-x-auto pb-2 -mx-2 px-2 snap-x hide-scrollbar gap-2">
          {daysList.map((d) => {
            const isActive = d.isoStr === selectedDateIso;
            return (
              <button
                key={d.isoStr}
                onClick={() => setSelectedDate(d.dateObj)}
                className={`flex flex-col items-center justify-center rounded-2xl flex-shrink-0 snap-center transition-all cursor-pointer ${
                  isActive
                    ? 'w-14 h-18 bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white shadow-md shadow-blue-500/25 scale-105 font-bold'
                    : 'w-12 h-16 bg-white text-on-surface hover:bg-surface-container-low border border-surface-container/60'
                }`}
              >
                <span
                  className={`font-label-sm text-xs mb-1 ${
                    isActive ? 'text-blue-100' : 'text-on-surface-variant'
                  }`}
                >
                  {d.label}
                </span>
                <span className="font-body-md text-base">{d.dayNum}</span>
              </button>
            );
          })}
        </div>

        {/* Category Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mt-3 no-scrollbar">
          {[
            { id: 'todos', label: 'Todos' },
            { id: 'sono', label: 'Sono' },
            { id: 'mamada', label: 'Amamentação' },
            { id: 'extracao', label: 'Extração' },
            { id: 'fralda', label: 'Fralda' },
            { id: 'choro', label: 'Choro' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveFilter(cat.id as any)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                activeFilter === cat.id
                  ? 'bg-primary text-on-primary shadow-2xs'
                  : 'bg-white border border-surface-container/80 text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Main View Area */}
      {viewMode === 'grade' ? (
        /* Google Calendar-Style Vertical Schedule Grid */
        <div
          ref={calendarContainerRef}
          className="relative bg-white rounded-3xl border border-surface-container/80 shadow-xs overflow-y-auto max-h-[600px] select-none"
        >
          {/* 24-Hour Grid Canvas */}
          <div className="relative w-full" style={{ height: `${24 * 60}px` }}>
            {/* Hour Row Lines & Labels */}
            {hoursList.map((hourLabel, hIndex) => (
              <div
                key={hourLabel}
                className="absolute left-0 w-full flex items-start border-t border-slate-100"
                style={{ top: `${hIndex * 60}px`, height: '60px' }}
              >
                {/* 24h Time Label on Left */}
                <span className="w-16 pl-3 pt-1 text-[12px] font-bold text-slate-500 font-mono shrink-0 select-none">
                  {hourLabel}
                </span>
                <div className="flex-1 border-b border-dashed border-slate-50/80 h-1/2" />
              </div>
            ))}

            {/* Current Time Line (if today) */}
            {isToday && (() => {
              const [h, m] = nowTimeStr.split(':').map(Number);
              const nowMin = (h || 0) * 60 + (m || 0);
              return (
                <div
                  className="absolute left-14 right-0 flex items-center z-20 pointer-events-none"
                  style={{ top: `${nowMin}px` }}
                >
                  <div className="w-3 h-3 bg-red-500 rounded-full -ml-1.5 ring-2 ring-white shadow-xs" />
                  <div className="flex-1 h-0.5 bg-red-500" />
                </div>
              );
            })()}

            {/* Render Scheduled Event Blocks */}
            <div className="absolute left-16 right-3 top-0 bottom-0">
              {processedEvents.map(({ act, startMin, endMin, col, totalCols }) => {
                const style = getActivityStyle(act.type);
                const top = startMin; // 1px = 1 min
                const height = Math.max(endMin - startMin, 40);
                const widthPercent = 100 / totalCols;
                const leftPercent = col * widthPercent;

                const start24 = to24hTime(act.startTime || act.time || '00:00');
                const end24 = act.endTime ? to24hTime(act.endTime) : '';

                return (
                  <div
                    key={act.id}
                    onClick={() => onEditActivity(act)}
                    className={`absolute rounded-xl p-2 overflow-hidden transition-all duration-150 hover:shadow-md hover:z-30 cursor-pointer shadow-2xs border ${style.bg} ${style.border} ${style.text}`}
                    style={{
                      top: `${top}px`,
                      height: `${height}px`,
                      left: `calc(${leftPercent}% + 2px)`,
                      width: `calc(${widthPercent}% - 4px)`,
                    }}
                    title={`${getAgendaDisplayTitle(act)} (${start24}${end24 ? ` - ${end24}` : ''})`}
                  >
                    {act.type === 'sono' ? (
                      <div className="h-full w-full flex items-center justify-between relative p-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="material-symbols-outlined text-indigo-800 dark:text-indigo-200 select-none shrink-0"
                            style={{
                              fontSize: `${Math.min(Math.max(height * 0.45, 18), 28)}px`,
                              fontVariationSettings: "'FILL' 1",
                            }}
                          >
                            bedtime
                          </span>
                          <div className="flex flex-col text-[10px] leading-tight font-bold text-indigo-900 dark:text-indigo-100 font-mono">
                            <span>{start24}{end24 ? ` - ${end24}` : ''}</span>
                            {act.durationMinutes ? (
                              <span className="text-[9px] opacity-80 font-sans font-bold">({formatDuration(act.durationMinutes)})</span>
                            ) : act.inProgress ? (
                              <span className="text-[9px] text-amber-600 font-bold">Dormindo</span>
                            ) : null}
                          </div>
                        </div>
                        {act.inProgress && (
                          <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping shrink-0" />
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <div className="flex items-center gap-1 min-w-0">
                            <div className="flex items-center justify-center shrink-0">
                              {act.type === 'mamada' ? (
                                <BabyBottleIcon size={18} />
                              ) : act.type === 'leite' || act.type === 'extracao' ? (
                                <BreastPumpIcon size={18} />
                              ) : act.type === 'fralda' ? (
                                <BabyDiaperIcon size={18} />
                              ) : (
                                <span className="material-symbols-outlined text-base shrink-0">
                                  {style.icon}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] font-extrabold truncate leading-tight">
                              {getAgendaDisplayTitle(act)}
                            </span>
                          </div>

                          {act.inProgress && (
                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping shrink-0" />
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1 text-[10px] font-semibold opacity-90">
                          <span className="font-mono font-bold">{start24}{end24 ? ` - ${end24}` : ''}</span>
                          {act.durationMinutes ? (
                            <span className="bg-black/10 px-1 py-0.2 rounded font-sans font-bold">
                              {formatDuration(act.durationMinutes)}
                            </span>
                          ) : null}
                          {act.cryReason && (
                            <span className="bg-amber-500/20 text-amber-950 dark:text-amber-100 px-1 py-0.2 rounded font-bold">
                              {act.cryReason}
                            </span>
                          )}
                          {act.poopLevel && (
                            <span className="bg-amber-600/20 text-amber-950 dark:text-amber-100 px-1 py-0.2 rounded font-bold">
                              Nível {act.poopLevel.split(' ')[0]}
                            </span>
                          )}
                        </div>

                        {height > 55 && act.details && (
                          <p className="text-[10px] opacity-80 line-clamp-2 mt-1 leading-tight font-sans border-t border-black/5 pt-0.5">
                            {act.details}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                );
              })}

              {processedEvents.length === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                  <span className="material-symbols-outlined text-4xl mb-2 text-slate-300">
                    event_note
                  </span>
                  <p className="text-sm font-semibold text-slate-600">Nenhum evento neste dia</p>
                  <p className="text-xs text-slate-400 mt-1">Toque no botão + para registrar uma nova atividade</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Traditional Timeline List View */
        <section className="relative min-h-[350px]">
          <div className="absolute left-[52px] top-4 bottom-0 w-0.5 bg-surface-variant/80" />
          <div className="flex flex-col gap-5 relative z-10">
            {processedEvents.length === 0 ? (
              <div className="ml-16 bg-white p-8 rounded-3xl text-center text-on-surface-variant border border-surface-container/60 shadow-2xs">
                <span className="material-symbols-outlined text-3xl mb-1 text-on-surface-variant/40">
                  event_busy
                </span>
                <p className="font-semibold text-sm">Nenhuma atividade nesta data.</p>
              </div>
            ) : (
              processedEvents.map(({ act }) => {
                const start24 = to24hTime(act.startTime || act.time || '00:00');
                return (
                  <div key={act.id} className="flex items-start group">
                    <div className="w-[60px] flex-shrink-0 pt-3 pr-4 text-right">
                      <span className="font-label-md text-xs font-bold text-on-surface-variant font-mono">
                        {start24}
                      </span>
                    </div>

                    <div className="relative flex-shrink-0 z-10 mr-3.5">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-2xs border-2 border-white group-hover:scale-105 transition-transform ${
                          act.type === 'sono'
                            ? 'bg-indigo-50 text-indigo-600 border-indigo-100'
                            : act.type === 'mamada'
                            ? 'bg-rose-50 border-rose-100'
                            : act.type === 'leite' || act.type === 'extracao'
                            ? 'bg-pink-50 border-pink-100'
                            : act.type === 'fralda'
                            ? 'bg-sky-50 border-sky-100'
                            : 'bg-amber-50 text-amber-600 border-amber-100'
                        }`}
                      >
                        {act.type === 'sono' ? (
                          <span className="material-symbols-outlined text-indigo-600 text-2xl">
                            bedtime
                          </span>
                        ) : act.type === 'mamada' ? (
                          <BabyBottleIcon size={26} />
                        ) : act.type === 'leite' || act.type === 'extracao' ? (
                          <BreastPumpIcon size={26} />
                        ) : act.type === 'fralda' ? (
                          <BabyDiaperIcon size={26} />
                        ) : (
                          <span className="material-symbols-outlined text-amber-600 text-2xl">
                            sentiment_dissatisfied
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex-grow bg-white rounded-3xl p-4 border border-surface-container/60 shadow-2xs hover:shadow-md transition-shadow relative">
                      <div className="flex justify-between items-start mb-1.5">
                        <div className="flex flex-col gap-1">
                          <h3 className="font-label-md text-sm font-bold text-primary">
                            {getAgendaDisplayTitle(act)}
                          </h3>

                          {/* Badges row for Fralda, Choro, Sono, Mamada */}
                          <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                            {/* Fralda Badges */}
                            {act.type === 'fralda' && (
                              <>
                                {(act.diaperCondition || act.diaperType) && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
                                    <span className="material-symbols-outlined text-xs">water_drop</span>
                                    {act.diaperCondition === 'vazia'
                                      ? 'Fralda Vazia'
                                      : act.diaperCondition === 'molhada' || act.diaperType === 'xixi'
                                      ? 'Fralda Molhada'
                                      : act.diaperCondition === 'suja' || act.diaperType === 'coco'
                                      ? 'Fralda Suja'
                                      : 'Fralda Molhada + Suja'}
                                  </span>
                                )}
                                {act.poopLevel && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                                    <span className="material-symbols-outlined text-xs">sanitizer</span>
                                    Nível: {act.poopLevel}
                                  </span>
                                )}
                              </>
                            )}

                            {/* Choro Badges */}
                            {act.type === 'choro' && (
                              <>
                                {act.cryReason && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                                    <span className="material-symbols-outlined text-xs">help_outline</span>
                                    Motivo: {act.cryReason}
                                  </span>
                                )}
                                {act.durationMinutes ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800 border border-red-200">
                                    <span className="material-symbols-outlined text-xs">timer</span>
                                    Duração: {formatDuration(act.durationMinutes)}
                                  </span>
                                ) : act.inProgress ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-600 text-white animate-pulse">
                                    Em andamento
                                  </span>
                                ) : null}
                              </>
                            )}

                            {/* Sono Badges */}
                            {act.type === 'sono' && (
                              <>
                                {act.durationMinutes ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-900 border border-indigo-200">
                                    <span className="material-symbols-outlined text-xs">schedule</span>
                                    Duração: {formatDuration(act.durationMinutes)}
                                  </span>
                                ) : act.inProgress ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-900 text-white animate-pulse">
                                    Dormindo
                                  </span>
                                ) : null}
                              </>
                            )}

                            {/* Mamada Badges */}
                            {act.type === 'mamada' && act.durationMinutes && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-900 border border-rose-200">
                                <span className="material-symbols-outlined text-xs">timer</span>
                                Duração: {formatDuration(act.durationMinutes)}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onEditActivity(act)}
                            className="text-on-surface-variant/60 hover:text-primary transition-colors p-1.5 rounded-full hover:bg-surface-container cursor-pointer"
                            title="Editar Acontecimento"
                          >
                            <span className="material-symbols-outlined text-base">edit</span>
                          </button>
                        </div>
                      </div>

                      <p className="font-body-md text-xs text-on-surface-variant leading-relaxed pt-1.5 border-t border-slate-100">
                        {act.details}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* Floating Action Button (+ Adicionar) */}
      <div className="fixed bottom-20 sm:bottom-24 right-4 sm:right-[calc(50%-280px)] z-30">
        <button
          onClick={onOpenAddModal}
          className="flex items-center justify-center gap-1.5 sm:gap-2 bg-gradient-to-r from-[#3B82F6] to-[#1D4ED8] text-white px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-full shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 active:scale-95 transition-all font-bold cursor-pointer"
        >
          <span
            className="material-symbols-outlined text-lg sm:text-xl"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            add
          </span>
          <span className="font-label-md text-xs sm:text-sm">Adicionar</span>
        </button>
      </div>
    </div>
  );
};
