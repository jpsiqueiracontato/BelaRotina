'use client';

import React, { useState, useMemo } from 'react';
import { ActivityItem, DailyStats } from '@/lib/types';
import { formatDateToBR, formatDateToInput } from '@/lib/utils';
import { AiChartModal } from '@/components/modals/AiChartModal';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';

interface DadosViewProps {
  activities: ActivityItem[];
  stats?: DailyStats;
}

type CategoryType = 'todos' | 'sono' | 'mamada' | 'fralda' | 'choro';

export const DadosView: React.FC<DadosViewProps> = ({ activities }) => {
  const todayStr = formatDateToInput(new Date().toISOString().split('T')[0]);

  // Default start date: 7 days ago
  const defaultStartDate = () => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return formatDateToInput(d.toISOString().split('T')[0]);
  };

  const [startDate, setStartDate] = useState<string>(defaultStartDate);
  const [endDate, setEndDate] = useState<string>(todayStr);
  const [activeCategory, setActiveCategory] = useState<CategoryType>('todos');
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [isAiChartOpen, setIsAiChartOpen] = useState<boolean>(false);

  const handleApplyPreset = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - (days - 1));
    setStartDate(formatDateToInput(start.toISOString().split('T')[0]));
    setEndDate(formatDateToInput(end.toISOString().split('T')[0]));
  };

  // Generate array of dates between startDate and endDate
  const dateRange = useMemo(() => {
    const list: string[] = [];
    if (!startDate || !endDate) return list;

    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T23:59:59`);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) return list;

    const curr = new Date(start);
    while (curr <= end) {
      const y = curr.getFullYear();
      const m = String(curr.getMonth() + 1).padStart(2, '0');
      const d = String(curr.getDate()).padStart(2, '0');
      list.push(`${y}-${m}-${d}`);
      curr.setDate(curr.getDate() + 1);
    }
    return list;
  }, [startDate, endDate]);

  // Filter activities within dateRange
  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      const actDate = act.startDateStr || act.dateStr;
      if (!actDate) return true;
      return actDate >= startDate && actDate <= endDate;
    });
  }, [activities, startDate, endDate]);

  // Dynamic Chart 1 to 5 calculations based on activeCategory
  const chartDataSets = useMemo(() => {
    // Helpers for formatting date labels (e.g. "26/07") - Strictly dd/mm without weekday
    const formatDayLabel = (dateIso: string) => {
      const [y, m, d] = dateIso.split('-').map(Number);
      const dayStr = String(d).padStart(2, '0');
      const monthStr = String(m).padStart(2, '0');
      return `${dayStr}/${monthStr}`;
    };

    if (activeCategory === 'todos') {
      // 1. Total Registros por Dia
      const c1Data = dateRange.map((dIso) => {
        const count = filteredActivities.filter((a) => (a.startDateStr || a.dateStr) === dIso).length;
        return { label: formatDayLabel(dIso), valor: count };
      });

      // 2. Distribuição por Categoria
      const c2Counts: Record<string, number> = { Sono: 0, Amamentação: 0, Fralda: 0, Choro: 0, Outro: 0 };
      filteredActivities.forEach((a) => {
        if (a.type === 'sono') c2Counts['Sono']++;
        else if (a.type === 'mamada' || a.type === 'leite') c2Counts['Amamentação']++;
        else if (a.type === 'fralda') c2Counts['Fralda']++;
        else if (a.type === 'choro') c2Counts['Choro']++;
        else c2Counts['Outro']++;
      });
      const c2Data = Object.entries(c2Counts).map(([cat, count]) => ({ label: cat, valor: count }));

      // 3. Registros por Período do Dia
      const periods = { 'Manhã (06h-12h)': 0, 'Tarde (12h-18h)': 0, 'Noite (18h-00h)': 0, 'Madrugada (00h-06h)': 0 };
      filteredActivities.forEach((a) => {
        const timeStr = a.startTime || a.time || '12:00';
        const hour = parseInt(timeStr.split(':')[0], 10) || 12;
        if (hour >= 6 && hour < 12) periods['Manhã (06h-12h)']++;
        else if (hour >= 12 && hour < 18) periods['Tarde (12h-18h)']++;
        else if (hour >= 18) periods['Noite (18h-00h)']++;
        else periods['Madrugada (00h-06h)']++;
      });
      const c3Data = Object.entries(periods).map(([per, val]) => ({ label: per, valor: val }));

      // 4. Média Diária por Dia da Semana
      const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
      const weekCounts = [0, 0, 0, 0, 0, 0, 0];
      const weekDaysFreq = [0, 0, 0, 0, 0, 0, 0];

      dateRange.forEach((dIso) => {
        const [y, m, d] = dIso.split('-').map(Number);
        const wIdx = new Date(y, m - 1, d).getDay();
        weekDaysFreq[wIdx]++;
      });

      filteredActivities.forEach((a) => {
        const dIso = a.startDateStr || a.dateStr;
        if (dIso) {
          const [y, m, d] = dIso.split('-').map(Number);
          const wIdx = new Date(y, m - 1, d).getDay();
          weekCounts[wIdx]++;
        }
      });

      const c4Data = weekDays.map((wd, i) => ({
        label: wd,
        valor: weekDaysFreq[i] > 0 ? Number((weekCounts[i] / weekDaysFreq[i]).toFixed(1)) : weekCounts[i],
      }));

      // 5. Duração Média Geral (Minutos) por Categoria
      const durationSum: Record<string, number> = { Sono: 0, Amamentação: 0, Choro: 0 };
      const durationCount: Record<string, number> = { Sono: 0, Amamentação: 0, Choro: 0 };

      filteredActivities.forEach((a) => {
        const dur = a.durationMinutes || 0;
        if (dur > 0) {
          if (a.type === 'sono') {
            durationSum['Sono'] += dur;
            durationCount['Sono']++;
          } else if (a.type === 'mamada' || a.type === 'leite') {
            durationSum['Amamentação'] += dur;
            durationCount['Amamentação']++;
          } else if (a.type === 'choro') {
            durationSum['Choro'] += dur;
            durationCount['Choro']++;
          }
        }
      });

      const c5Data = Object.keys(durationSum).map((k) => ({
        label: k,
        valor: durationCount[k] > 0 ? Math.round(durationSum[k] / durationCount[k]) : 0,
      }));

      return [
        { title: '1. Total de Registros por Dia', data: c1Data, unit: 'registros', color: '#3B82F6' },
        { title: '2. Distribuição por Categoria', data: c2Data, unit: 'eventos', color: '#2563EB' },
        { title: '3. Atividades por Período do Dia', data: c3Data, unit: 'registros', color: '#1D4ED8' },
        { title: '4. Média Diária por Dia da Semana', data: c4Data, unit: 'média/dia', color: '#60A5FA' },
        { title: '5. Duração Média Geral (Minutos)', data: c5Data, unit: 'minutos', color: '#1E40AF' },
      ];
    }

    if (activeCategory === 'sono') {
      const sonoActs = filteredActivities.filter((a) => a.type === 'sono');

      // 1. Horas de Sono por Dia
      const c1Data = dateRange.map((dIso) => {
        const dayActs = sonoActs.filter((a) => (a.startDateStr || a.dateStr) === dIso);
        const totalMin = dayActs.reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0);
        return { label: formatDayLabel(dIso), valor: Number((totalMin / 60).toFixed(1)) };
      });

      // 2. Quantidade de Sonecas por Dia
      const c2Data = dateRange.map((dIso) => {
        const count = sonoActs.filter((a) => (a.startDateStr || a.dateStr) === dIso).length;
        return { label: formatDayLabel(dIso), valor: count };
      });

      // 3. Duração Média da Soneca (Minutos)
      const c3Data = dateRange.map((dIso) => {
        const dayActs = sonoActs.filter((a) => (a.startDateStr || a.dateStr) === dIso);
        const totalMin = dayActs.reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0);
        const avg = dayActs.length > 0 ? Math.round(totalMin / dayActs.length) : 0;
        return { label: formatDayLabel(dIso), valor: avg };
      });

      // 4. Sono Diurno vs Sono Noturno (Horas)
      let dayHours = 0;
      let nightHours = 0;
      sonoActs.forEach((a) => {
        const timeStr = a.startTime || a.time || '12:00';
        const hour = parseInt(timeStr.split(':')[0], 10) || 12;
        const durHours = (a.durationMinutes || 0) / 60;
        if (hour >= 7 && hour < 19) dayHours += durHours;
        else nightHours += durHours;
      });
      const c4Data = [
        { label: 'Sonecas Diurnas (07h-19h)', valor: Number(dayHours.toFixed(1)) },
        { label: 'Sono Noturno (19h-07h)', valor: Number(nightHours.toFixed(1)) },
      ];

      // 5. Despertares Noturnos por Dia
      const c5Data = dateRange.map((dIso) => {
        const nightAwakenings = sonoActs.filter((a) => {
          if ((a.startDateStr || a.dateStr) !== dIso) return false;
          const timeStr = a.startTime || a.time || '12:00';
          const hour = parseInt(timeStr.split(':')[0], 10) || 12;
          return hour >= 22 || hour < 6;
        }).length;
        return { label: formatDayLabel(dIso), valor: nightAwakenings };
      });

      return [
        { title: '1. Horas Totais de Sono por Dia', data: c1Data, unit: 'horas', color: '#6366F1' },
        { title: '2. Quantidade de Episódios de Sono por Dia', data: c2Data, unit: 'sonecas', color: '#4F46E5' },
        { title: '3. Duração Média da Soneca (Minutos)', data: c3Data, unit: 'minutos', color: '#4338CA' },
        { title: '4. Distribuição: Sono Diurno vs Noturno', data: c4Data, unit: 'horas', color: '#818CF8' },
        { title: '5. Despertares Noturnos por Dia', data: c5Data, unit: 'acordares', color: '#312E81' },
      ];
    }

    if (activeCategory === 'mamada') {
      const feedActs = filteredActivities.filter((a) => a.type === 'mamada' || a.type === 'leite');

      // 1. Total de Mamadas por Dia
      const c1Data = dateRange.map((dIso) => {
        const count = feedActs.filter((a) => (a.startDateStr || a.dateStr) === dIso).length;
        return { label: formatDayLabel(dIso), valor: count };
      });

      // 2. Volume de Leite em Mamadeira (ml) por Dia
      const c2Data = dateRange.map((dIso) => {
        const mlTotal = feedActs
          .filter((a) => (a.startDateStr || a.dateStr) === dIso)
          .reduce((acc, curr) => acc + (curr.amountMl || 0), 0);
        return { label: formatDayLabel(dIso), valor: mlTotal };
      });

      // 3. Duração Média no Peito (Minutos)
      const c3Data = dateRange.map((dIso) => {
        const dayActs = feedActs.filter((a) => (a.startDateStr || a.dateStr) === dIso && a.durationMinutes);
        const totalMin = dayActs.reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0);
        const avg = dayActs.length > 0 ? Math.round(totalMin / dayActs.length) : 0;
        return { label: formatDayLabel(dIso), valor: avg };
      });

      // 4. Tipo de Alimentação
      const feedTypes: Record<string, number> = { 'Peito Esquerdo': 0, 'Peito Direito': 0, Mamadeira: 0 };
      feedActs.forEach((a) => {
        if (a.feedType === 'esquerdo' || a.breastSide === 'esquerdo') feedTypes['Peito Esquerdo']++;
        else if (a.feedType === 'direito' || a.breastSide === 'direito') feedTypes['Peito Direito']++;
        else if (a.feedType === 'mamadeira' || a.amountMl) feedTypes['Mamadeira']++;
        else feedTypes['Peito Esquerdo']++;
      });
      const c4Data = Object.entries(feedTypes).map(([k, v]) => ({ label: k, valor: v }));

      // 5. Mamadas por Período do Dia
      const periods = { Manhã: 0, Tarde: 0, Noite: 0, Madrugada: 0 };
      feedActs.forEach((a) => {
        const timeStr = a.startTime || a.time || '12:00';
        const hour = parseInt(timeStr.split(':')[0], 10) || 12;
        if (hour >= 6 && hour < 12) periods['Manhã']++;
        else if (hour >= 12 && hour < 18) periods['Tarde']++;
        else if (hour >= 18) periods['Noite']++;
        else periods['Madrugada']++;
      });
      const c5Data = Object.entries(periods).map(([k, v]) => ({ label: k, valor: v }));

      return [
        { title: '1. Total de Mamadas por Dia', data: c1Data, unit: 'mamadas', color: '#F43F5E' },
        { title: '2. Volume Total de Leite (ml) por Dia', data: c2Data, unit: 'ml', color: '#E11D48' },
        { title: '3. Duração Média da Mamada (Minutos)', data: c3Data, unit: 'minutos', color: '#BE123C' },
        { title: '4. Distribuição por Forma de Mamada', data: c4Data, unit: 'sessões', color: '#FB7185' },
        { title: '5. Frequência de Mamadas por Período', data: c5Data, unit: 'mamadas', color: '#881337' },
      ];
    }

    if (activeCategory === 'fralda') {
      const diaperActs = filteredActivities.filter((a) => a.type === 'fralda');

      // 1. Total de Trocas por Dia
      const c1Data = dateRange.map((dIso) => {
        const count = diaperActs.filter((a) => (a.startDateStr || a.dateStr) === dIso).length;
        return { label: formatDayLabel(dIso), valor: count };
      });

      // 2. Condição / Conteúdo da Fralda
      const conds: Record<string, number> = { Xixi: 0, Cocô: 0, Misto: 0, Vazia: 0 };
      diaperActs.forEach((a) => {
        if (a.diaperCondition === 'suja' || a.diaperType === 'coco') conds['Cocô']++;
        else if (a.diaperCondition === 'misto' || a.diaperType === 'misto') conds['Misto']++;
        else if (a.diaperCondition === 'vazia') conds['Vazia']++;
        else conds['Xixi']++;
      });
      const c2Data = Object.entries(conds).map(([k, v]) => ({ label: k, valor: v }));

      // 3. Nível de Cocô Registrado
      const poopLevels: Record<string, number> = { Pouco: 0, Médio: 0, Muito: 0, Bomba: 0 };
      diaperActs.forEach((a) => {
        if (a.poopLevel) {
          if (a.poopLevel.includes('Pouco')) poopLevels['Pouco']++;
          else if (a.poopLevel.includes('Médio')) poopLevels['Médio']++;
          else if (a.poopLevel.includes('Muito')) poopLevels['Muito']++;
          else if (a.poopLevel.includes('Bomba')) poopLevels['Bomba']++;
        }
      });
      const c3Data = Object.entries(poopLevels).map(([k, v]) => ({ label: k, valor: v }));

      // 4. Trocas por Período do Dia
      const periods = { Manhã: 0, Tarde: 0, Noite: 0, Madrugada: 0 };
      diaperActs.forEach((a) => {
        const timeStr = a.startTime || a.time || '12:00';
        const hour = parseInt(timeStr.split(':')[0], 10) || 12;
        if (hour >= 6 && hour < 12) periods['Manhã']++;
        else if (hour >= 12 && hour < 18) periods['Tarde']++;
        else if (hour >= 18) periods['Noite']++;
        else periods['Madrugada']++;
      });
      const c4Data = Object.entries(periods).map(([k, v]) => ({ label: k, valor: v }));

      // 5. Intervalo Médio entre Trocas (Horas)
      const c5Data = dateRange.map((dIso) => {
        const dayCount = diaperActs.filter((a) => (a.startDateStr || a.dateStr) === dIso).length;
        const avgInterval = dayCount > 0 ? Number((24 / dayCount).toFixed(1)) : 0;
        return { label: formatDayLabel(dIso), valor: avgInterval };
      });

      return [
        { title: '1. Total de Trocas de Fralda por Dia', data: c1Data, unit: 'trocas', color: '#0EA5E9' },
        { title: '2. Tipos de Fralda Trocadas', data: c2Data, unit: 'trocas', color: '#0284C7' },
        { title: '3. Volume/Nível de Cocô Registrado', data: c3Data, unit: 'ocorrências', color: '#0369A1' },
        { title: '4. Trocas de Fralda por Período do Dia', data: c4Data, unit: 'trocas', color: '#38BDF8' },
        { title: '5. Intervalo Médio entre Trocas (Horas)', data: c5Data, unit: 'horas', color: '#075985' },
      ];
    }

    // Default 'choro'
    const cryActs = filteredActivities.filter((a) => a.type === 'choro');

    // 1. Episódios de Choro por Dia
    const c1Data = dateRange.map((dIso) => {
      const count = cryActs.filter((a) => (a.startDateStr || a.dateStr) === dIso).length;
      return { label: formatDayLabel(dIso), valor: count };
    });

    // 2. Duração Total de Choro por Dia (Minutos)
    const c2Data = dateRange.map((dIso) => {
      const dayActs = cryActs.filter((a) => (a.startDateStr || a.dateStr) === dIso);
      const totalMin = dayActs.reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0);
      return { label: formatDayLabel(dIso), valor: totalMin };
    });

    // 3. Principais Motivos de Choro
    const reasons: Record<string, number> = { Fome: 0, Sono: 0, Gases: 0, Cólica: 0, Colo: 0, Fralda: 0 };
    cryActs.forEach((a) => {
      if (a.cryReason) {
        if (a.cryReason === 'Fome') reasons['Fome']++;
        else if (a.cryReason === 'Sono') reasons['Sono']++;
        else if (a.cryReason === 'Gases') reasons['Gases']++;
        else if (a.cryReason === 'Cólica') reasons['Cólica']++;
        else if (a.cryReason === 'Colo') reasons['Colo']++;
        else if (a.cryReason === 'Trocar Fralda') reasons['Fralda']++;
      } else {
        reasons['Fome']++;
      }
    });
    const c3Data = Object.entries(reasons).map(([k, v]) => ({ label: k, valor: v }));

    // 4. Choro por Período do Dia
    const periods = { Manhã: 0, Tarde: 0, Noite: 0, Madrugada: 0 };
    cryActs.forEach((a) => {
      const timeStr = a.startTime || a.time || '12:00';
      const hour = parseInt(timeStr.split(':')[0], 10) || 12;
      if (hour >= 6 && hour < 12) periods['Manhã']++;
      else if (hour >= 12 && hour < 18) periods['Tarde']++;
      else if (hour >= 18) periods['Noite']++;
      else periods['Madrugada']++;
    });
    const c4Data = Object.entries(periods).map(([k, v]) => ({ label: k, valor: v }));

    // 5. Duração Média por Crise de Choro (Minutos)
    const c5Data = dateRange.map((dIso) => {
      const dayActs = cryActs.filter((a) => (a.startDateStr || a.dateStr) === dIso && a.durationMinutes);
      const totalMin = dayActs.reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0);
      const avg = dayActs.length > 0 ? Math.round(totalMin / dayActs.length) : 0;
      return { label: formatDayLabel(dIso), valor: avg };
    });

    return [
      { title: '1. Episódios de Choro por Dia', data: c1Data, unit: 'episódios', color: '#F59E0B' },
      { title: '2. Duração Total de Choro (Minutos)', data: c2Data, unit: 'minutos', color: '#D97706' },
      { title: '3. Principais Motivos de Choro', data: c3Data, unit: 'ocorrências', color: '#B45309' },
      { title: '4. Choro por Período do Dia', data: c4Data, unit: 'crises', color: '#FBBF24' },
      { title: '5. Duração Média por Crise (Minutos)', data: c5Data, unit: 'minutos', color: '#78350F' },
    ];
  }, [activeCategory, dateRange, filteredActivities]);

  return (
    <div className="flex-grow max-w-4xl mx-auto w-full pb-28 md:pb-12 pt-3 md:pt-6 space-y-6 animate-in fade-in duration-200">
      {/* Header with Title and Buttons */}
      <section className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-1">
        <div>
          <h2 className="font-headline-lg-mobile md:font-headline-lg text-2xl md:text-3xl font-extrabold text-primary">
            Gráficos e Estatísticas
          </h2>
          <p className="font-body-md text-xs md:text-sm text-on-surface-variant mt-0.5">
            Período: <span className="font-bold text-primary">{formatDateToBR(startDate)}</span> até{' '}
            <span className="font-bold text-primary">{formatDateToBR(endDate)}</span> ({dateRange.length} dias)
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setIsAiChartOpen(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white font-bold text-xs shadow-xs hover:shadow-md hover:scale-[1.01] active:scale-95 transition-all cursor-pointer"
            title="Gerar Gráfico Personalizado com IA"
          >
            <span className="material-symbols-outlined text-lg">bar_chart</span>
            <span className="material-symbols-outlined text-xs">auto_awesome</span>
            <span>Gerar Gráfico</span>
          </button>

          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-2xl transition-all cursor-pointer font-bold text-xs shadow-2xs ${
              isFilterOpen
                ? 'bg-primary text-white ring-2 ring-primary/20'
                : 'bg-white border border-surface-container/80 text-primary hover:bg-surface-container-low'
            }`}
            title="Filtrar Período"
          >
            <span className="material-symbols-outlined text-lg">tune</span>
            <span className="hidden sm:inline">Período de Análise</span>
            <span className="sm:hidden">Período</span>
          </button>
        </div>
      </section>

      {/* Filter Panel */}
      {isFilterOpen && (
        <div className="bg-white p-5 rounded-3xl border border-blue-200 shadow-md space-y-4 animate-in slide-in-from-top-2 duration-200">
          <div className="flex justify-between items-center pb-2 border-b border-surface-container">
            <h3 className="font-label-md text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base text-blue-600">
                date_range
              </span>
              Filtrar Gráficos por Período
            </h3>
            <button
              onClick={() => setIsFilterOpen(false)}
              className="text-on-surface-variant/60 hover:text-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-label-md text-xs font-bold text-on-surface-variant mb-1">
                Data Inicial
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-sm font-semibold text-primary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block font-label-md text-xs font-bold text-on-surface-variant mb-1">
                Data Final
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-sm font-semibold text-primary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div className="flex items-center gap-2 pt-1 overflow-x-auto no-scrollbar">
            <span className="text-xs font-medium text-on-surface-variant shrink-0">Atalhos:</span>
            {[
              { label: 'Últimos 7 dias', days: 7 },
              { label: 'Últimos 15 dias', days: 15 },
              { label: 'Últimos 30 dias', days: 30 },
            ].map((preset) => (
              <button
                key={preset.days}
                onClick={() => handleApplyPreset(preset.days)}
                className="px-3 py-1.5 bg-surface-container rounded-full text-xs font-bold text-primary hover:bg-primary/10 transition-colors shrink-0 cursor-pointer active:scale-95"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Category Filter Bar */}
      <section className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'todos', label: 'Todos Os Registros' },
          { id: 'sono', label: 'Sono' },
          { id: 'mamada', label: 'Amamentação' },
          { id: 'fralda', label: 'Fralda' },
          { id: 'choro', label: 'Choro' },
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id as CategoryType)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              activeCategory === cat.id
                ? 'bg-primary text-on-primary shadow-xs ring-2 ring-primary/20 scale-102'
                : 'bg-white border border-surface-container/80 text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </section>

      {/* 5 Bar Charts Container */}
      <section className="space-y-6">
        {chartDataSets.map((chart, index) => {
          const hasData = chart.data.some((d) => d.valor > 0);

          return (
            <div
              key={index}
              className="bg-white rounded-3xl border border-surface-container/70 shadow-2xs p-5 hover:shadow-xs transition-shadow"
            >
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
                <h3 className="font-headline-md text-sm md:text-base font-bold text-slate-800">
                  {chart.title}
                </h3>
                <span className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full uppercase tracking-wider">
                  {chart.unit}
                </span>
              </div>

              {!hasData ? (
                <div className="h-48 flex flex-col items-center justify-center text-slate-400 text-center p-4">
                  <span className="material-symbols-outlined text-3xl mb-1 text-slate-300">
                    bar_chart_off
                  </span>
                  <p className="text-xs font-semibold">Sem registros no período selecionado</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Adicione ocorrências nesta categoria para ver o gráfico.
                  </p>
                </div>
              ) : (
                <div className="h-60 sm:h-64 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chart.data} margin={{ top: 10, right: 10, left: -20, bottom: 15 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: '#64748B', fontWeight: 600 }}
                        axisLine={{ stroke: '#E2E8F0' }}
                        tickLine={false}
                        interval={0}
                        dy={4}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#64748B', fontWeight: 600 }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip
                        cursor={{ fill: '#F8FAFC' }}
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-slate-900 text-white text-xs px-3 py-2 rounded-xl shadow-lg border border-slate-700">
                                <p className="font-bold border-b border-slate-700 pb-1 mb-1">{label}</p>
                                <p className="font-mono text-sky-300">
                                  {payload[0].value} {chart.unit}
                                </p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="valor" radius={[8, 8, 0, 0]} maxBarSize={42}>
                        {chart.data.map((entry, entryIdx) => (
                          <Cell key={`cell-${entryIdx}`} fill={chart.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* AI Chart Generator Modal */}
      <AiChartModal
        isOpen={isAiChartOpen}
        onClose={() => setIsAiChartOpen(false)}
        activities={activities}
      />
    </div>
  );
};
