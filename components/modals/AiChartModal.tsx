'use client';

import React, { useState, useEffect } from 'react';
import { ActivityItem } from '@/lib/types';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  LineChart,
  Line,
} from 'recharts';

interface AiChartModalProps {
  isOpen: boolean;
  onClose: () => void;
  activities: ActivityItem[];
  babyName?: string;
}

interface CustomChartData {
  title: string;
  subtitle: string;
  unit: string;
  chartType: 'bar' | 'line';
  insight: string;
  data: Array<{ label: string; valor: number }>;
}

export const AiChartModal: React.FC<AiChartModalProps> = ({
  isOpen,
  onClose,
  activities,
  babyName,
}) => {
  const [prompt, setPrompt] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedChart, setGeneratedChart] = useState<CustomChartData | null>(null);

  // Suggested quick prompts
  const suggestions = [
    'Amamentação na madrugada nos últimos 7 dias',
    'Total de trocas de fralda por dia da semana',
    'Evolução da duração das sonecas',
    'Quantidade de leite extraído esta semana',
  ];

  const handleCloseModal = () => {
    setPrompt('');
    setIsListening(false);
    setError(null);
    onClose();
  };

  const toggleVoiceRecognition = () => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Reconhecimento de voz não é suportado neste navegador. Digite sua solicitação por texto.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'pt-BR';
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        setPrompt(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (e) {
      console.error('Failed to start speech recognition:', e);
      setIsListening(false);
    }
  };

  const handleGenerateChart = async (queryToUse?: string) => {
    const query = queryToUse || prompt;
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/generate-chart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          activities,
          babyName,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Erro ao gerar o gráfico.');
      }

      setGeneratedChart(data.chart);
    } catch (err: any) {
      setError(err.message || 'Erro ao conectar com a IA.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-100 overflow-hidden my-8">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl text-white">
                auto_awesome
              </span>
            </div>
            <div>
              <h2 className="font-headline-md text-lg font-bold">Gerar Gráfico com IA</h2>
              <p className="text-xs text-purple-100">
                Digite ou fale em voz alta o gráfico que deseja visualizar
              </p>
            </div>
          </div>
          <button
            onClick={handleCloseModal}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-5">
          {/* Input & Voice Controls */}
          <div className="space-y-2">
            <label className="block font-label-md text-xs font-bold uppercase tracking-wider text-slate-500">
              O que você gostaria de analisar?
            </label>
            <div className="relative flex items-center">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleGenerateChart();
                }}
                placeholder='Ex: "Quero um gráfico de mamadas na madrugada nos últimos 7 dias"...'
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-4 pr-24 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all"
              />

              <div className="absolute right-2 flex items-center gap-1">
                {/* Microphone Button */}
                <button
                  type="button"
                  onClick={toggleVoiceRecognition}
                  title={isListening ? 'Ouvindo... Clique para parar' : 'Falar por voz'}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                    isListening
                      ? 'bg-rose-500 text-white animate-pulse ring-4 ring-rose-200'
                      : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                  }`}
                >
                  <span className="material-symbols-outlined text-xl">
                    {isListening ? 'mic' : 'mic_none'}
                  </span>
                </button>

                {/* Submit Button */}
                <button
                  type="button"
                  onClick={() => handleGenerateChart()}
                  disabled={isLoading || !prompt.trim()}
                  className="w-10 h-10 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white flex items-center justify-center transition-all cursor-pointer shadow-xs"
                >
                  <span className="material-symbols-outlined text-xl">send</span>
                </button>
              </div>
            </div>

            {isListening && (
              <p className="text-xs text-rose-600 font-bold flex items-center gap-1.5 animate-pulse pl-1">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                Ouvindo sua voz... Fale agora o gráfico desejado.
              </p>
            )}
          </div>

          {/* Quick Suggestions */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Exemplos rápidos:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setPrompt(s);
                    handleGenerateChart(s);
                  }}
                  className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-purple-50 hover:text-purple-700 text-slate-600 text-xs font-semibold border border-slate-200 transition-colors cursor-pointer text-left"
                >
                  ✨ {s}
                </button>
              ))}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">error</span>
              <span>{error}</span>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="p-8 flex flex-col items-center justify-center space-y-3 text-purple-600 bg-purple-50/50 rounded-2xl border border-purple-100">
              <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
              <p className="text-xs font-bold animate-pulse">
                A IA está processando e estruturando seu gráfico personalizado...
              </p>
            </div>
          )}

          {/* Generated Chart Display */}
          {generatedChart && !isLoading && (
            <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-5 space-y-4 animate-in fade-in duration-300">
              <div className="flex items-start justify-between border-b border-slate-200 pb-3">
                <div>
                  <h3 className="font-bold text-base text-slate-800">
                    {generatedChart.title}
                  </h3>
                  {generatedChart.subtitle && (
                    <p className="text-xs text-slate-500 font-medium">
                      {generatedChart.subtitle}
                    </p>
                  )}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-800 px-2.5 py-1 rounded-full">
                  {generatedChart.unit}
                </span>
              </div>

              {/* Insight Box */}
              {generatedChart.insight && (
                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl text-xs font-semibold flex items-start gap-2">
                  <span className="material-symbols-outlined text-amber-600 text-base shrink-0 mt-0.5">
                    lightbulb
                  </span>
                  <div>
                    <span className="font-bold">Insight da IA: </span>
                    <span>{generatedChart.insight}</span>
                  </div>
                </div>
              )}

              {/* Chart Render */}
              <div className="h-64 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  {generatedChart.chartType === 'line' ? (
                    <LineChart data={generatedChart.data} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: '#64748B', fontWeight: 600 }}
                        axisLine={{ stroke: '#CBD5E1' }}
                        tickLine={false}
                        interval={0}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#64748B', fontWeight: 600 }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-slate-900 text-white text-xs px-3 py-2 rounded-xl shadow-lg">
                                <p className="font-bold border-b border-slate-700 pb-1 mb-1">{label}</p>
                                <p className="font-mono text-purple-300">
                                  {payload[0].value} {generatedChart.unit}
                                </p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="valor"
                        stroke="#8B5CF6"
                        strokeWidth={3}
                        dot={{ fill: '#8B5CF6', r: 5 }}
                        activeDot={{ r: 7 }}
                      />
                    </LineChart>
                  ) : (
                    <BarChart data={generatedChart.data} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: '#64748B', fontWeight: 600 }}
                        axisLine={{ stroke: '#CBD5E1' }}
                        tickLine={false}
                        interval={0}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#64748B', fontWeight: 600 }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-slate-900 text-white text-xs px-3 py-2 rounded-xl shadow-lg">
                                <p className="font-bold border-b border-slate-700 pb-1 mb-1">{label}</p>
                                <p className="font-mono text-purple-300">
                                  {payload[0].value} {generatedChart.unit}
                                </p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="valor" radius={[8, 8, 0, 0]} maxBarSize={45}>
                        {generatedChart.data.map((_, entryIdx) => (
                          <Cell
                            key={`cell-${entryIdx}`}
                            fill={entryIdx % 2 === 0 ? '#8B5CF6' : '#6366F1'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
