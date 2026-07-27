'use client';

import React, { useState } from 'react';
import { MilkBottle } from '@/lib/types';
import { BabyBottleIcon, GlassJarIcon } from '@/components/icons/BabyIcons';
import { EditMilkBottleModal } from '@/components/modals/EditMilkBottleModal';

interface EstoqueViewProps {
  milkBottles: MilkBottle[];
  onOpenAddMilkModal: () => void;
  onDeleteMilkBottle: (id: string) => void;
  onUpdateMilkBottle?: (id: string, updates: Partial<MilkBottle>) => void;
}

export const EstoqueView: React.FC<EstoqueViewProps> = ({
  milkBottles,
  onOpenAddMilkModal,
  onDeleteMilkBottle,
  onUpdateMilkBottle,
}) => {
  const [editingBottle, setEditingBottle] = useState<MilkBottle | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<'todos' | 'geladeira' | 'congelador'>('todos');

  // Calculate milk totals
  const totalGeladeira = milkBottles
    .filter((b) => b.location === 'geladeira')
    .reduce((acc, b) => acc + b.volumeMl, 0);

  const totalCongelador = milkBottles
    .filter((b) => b.location === 'congelador')
    .reduce((acc, b) => acc + b.volumeMl, 0);

  const totalMilk = totalGeladeira + totalCongelador;

  const filteredBottles = milkBottles.filter((b) => {
    if (selectedFilter === 'geladeira') return b.location === 'geladeira';
    if (selectedFilter === 'congelador') return b.location === 'congelador';
    return true;
  });

  return (
    <div className="flex-grow max-w-3xl mx-auto w-full pb-28 md:pb-12 pt-3 md:pt-6 space-y-6 animate-in fade-in duration-200">
      {/* Title Header */}
      <section className="flex justify-between items-end px-1">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <GlassJarIcon size={32} />
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-2xl md:text-3xl font-extrabold text-primary">
              Estoque de Leite
            </h2>
          </div>
          <p className="font-body-md text-sm text-on-surface-variant">
            Total disponível:{' '}
            <span className="font-bold text-primary text-base">{totalMilk} ml</span>
          </p>
        </div>

        <button
          onClick={onOpenAddMilkModal}
          className="bg-primary text-on-primary font-bold px-4 py-2.5 rounded-full text-xs hover:bg-primary-container transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          Adicionar Vidro
        </button>
      </section>

      {/* Inventory Summary Pills */}
      <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
        <div className="flex-1 min-w-[140px] p-4 bg-sky-50 border border-sky-200 rounded-3xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-500/10 flex items-center justify-center text-sky-700">
            <span
              className="material-symbols-outlined text-xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              kitchen
            </span>
          </div>
          <div>
            <span className="block font-label-sm text-[11px] uppercase tracking-wider font-semibold text-sky-800">
              Geladeira
            </span>
            <span className="block font-headline-md text-lg font-extrabold text-sky-950">
              {totalGeladeira} ml
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-[140px] p-4 bg-indigo-50 border border-indigo-200 rounded-3xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-700">
            <span
              className="material-symbols-outlined text-xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              ac_unit
            </span>
          </div>
          <div>
            <span className="block font-label-sm text-[11px] uppercase tracking-wider font-semibold text-indigo-800">
              Congelador
            </span>
            <span className="block font-headline-md text-lg font-extrabold text-indigo-950">
              {totalCongelador} ml
            </span>
          </div>
        </div>
      </div>

      {/* Recently Stored List Header & Filters */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
          <h3 className="font-label-md text-xs font-bold uppercase tracking-wider text-on-surface-variant flex items-center gap-2">
            <span>Vidros Armazenados</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[11px] font-extrabold">
              {filteredBottles.length}
            </span>
          </h3>

          {/* Location Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            <button
              onClick={() => setSelectedFilter('todos')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedFilter === 'todos'
                  ? 'bg-slate-800 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              Todos ({milkBottles.length})
            </button>
            <button
              onClick={() => setSelectedFilter('geladeira')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                selectedFilter === 'geladeira'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'bg-white text-teal-700 hover:bg-teal-50 border border-teal-200'
              }`}
            >
              <span className="material-symbols-outlined text-sm">kitchen</span>
              Geladeira ({milkBottles.filter((b) => b.location === 'geladeira').length})
            </button>
            <button
              onClick={() => setSelectedFilter('congelador')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                selectedFilter === 'congelador'
                  ? 'bg-indigo-700 text-white shadow-xs'
                  : 'bg-white text-indigo-700 hover:bg-indigo-50 border border-indigo-200'
              }`}
            >
              <span className="material-symbols-outlined text-sm">ac_unit</span>
              Congelador ({milkBottles.filter((b) => b.location === 'congelador').length})
            </button>
          </div>
        </div>

        {filteredBottles.length === 0 ? (
          <div className="bg-white p-8 rounded-3xl text-center text-on-surface-variant border border-surface-container/60 shadow-xs">
            <GlassJarIcon size={44} className="mx-auto mb-2 opacity-40 text-slate-400" />
            <p className="font-bold text-sm text-slate-700">Nenhum vidro encontrado neste filtro.</p>
            <p className="text-xs text-slate-500 mt-1">
              {milkBottles.length === 0
                ? 'Toque no botão "Adicionar Vidro" para cadastrar seu primeiro frasco!'
                : 'Tente alterar o filtro selecionado acima.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredBottles.map((bottle) => {
              const isMaterno = bottle.milkType !== 'aptamil';
              const isGeladeira = bottle.location === 'geladeira';

              return (
                <div
                  key={bottle.id}
                  className={`bg-white rounded-3xl p-4 sm:p-5 border shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative group ${
                    isMaterno ? 'border-rose-100 hover:border-rose-200' : 'border-sky-100 hover:border-sky-200'
                  }`}
                >
                  {/* Top Header inside Card */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      {/* Bottle Visual Icon */}
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border relative ${
                          isMaterno
                            ? 'bg-rose-50 border-rose-200 text-rose-600'
                            : 'bg-sky-50 border-sky-200 text-sky-600'
                        }`}
                      >
                        <BabyBottleIcon size={28} />
                      </div>

                      <div>
                        {/* Title / Name */}
                        <h4 className="font-headline-md text-base font-bold text-slate-900 leading-snug line-clamp-1">
                          {bottle.name || (isMaterno ? 'Leite Materno' : 'Aptamil / Fórmula')}
                        </h4>

                        {/* Date Label */}
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium mt-0.5">
                          <span className="material-symbols-outlined text-xs text-slate-400">schedule</span>
                          <span>{bottle.dateLabel}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 p-1 rounded-2xl shrink-0">
                      <button
                        onClick={() => setEditingBottle(bottle)}
                        className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-600 hover:text-primary hover:bg-white transition-all cursor-pointer"
                        title="Editar Vidro"
                      >
                        <span className="material-symbols-outlined text-base">edit</span>
                      </button>
                      <button
                        onClick={() => onDeleteMilkBottle(bottle.id)}
                        className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                        title="Usar / Remover Vidro"
                      >
                        <span className="material-symbols-outlined text-base">delete</span>
                      </button>
                    </div>
                  </div>

                  {/* Volume Gauge / Highlight */}
                  <div className="my-1.5 p-3 rounded-2xl bg-slate-50/80 border border-slate-100/80 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Volume armazenado</span>
                    <span className="text-xl font-extrabold text-slate-900 flex items-baseline gap-0.5">
                      {bottle.volumeMl} <span className="text-xs font-bold text-slate-500">ml</span>
                    </span>
                  </div>

                  {/* Badges Footer */}
                  <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-100">
                    {/* Milk Type Badge */}
                    <span
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1.5 ${
                        isMaterno
                          ? 'bg-rose-50 text-rose-700 border border-rose-200/60'
                          : 'bg-sky-50 text-sky-700 border border-sky-200/60'
                      }`}
                    >
                      <span className="material-symbols-outlined text-xs">
                        {isMaterno ? 'breastfeeding' : 'baby_changing_station'}
                      </span>
                      {isMaterno ? 'Leite Materno' : 'Aptamil'}
                    </span>

                    {/* Location Badge */}
                    <span
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1.5 ${
                        isGeladeira
                          ? 'bg-teal-50 text-teal-700 border border-teal-200/60'
                          : 'bg-indigo-50 text-indigo-700 border border-indigo-200/60'
                      }`}
                    >
                      <span className="material-symbols-outlined text-xs">
                        {isGeladeira ? 'kitchen' : 'ac_unit'}
                      </span>
                      {isGeladeira ? 'Geladeira' : 'Congelador'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Milk Bottle Modal */}
      <EditMilkBottleModal
        isOpen={!!editingBottle}
        bottle={editingBottle}
        onClose={() => setEditingBottle(null)}
        onSave={(id, updates) => {
          if (onUpdateMilkBottle) {
            onUpdateMilkBottle(id, updates);
          }
          setEditingBottle(null);
        }}
      />

      {/* Conservation Tip Card */}
      <div className="p-5 bg-white rounded-3xl border border-surface-container/60 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="bg-amber-100 p-2.5 rounded-2xl shrink-0 text-amber-700">
            <span className="material-symbols-outlined text-2xl">lightbulb</span>
          </div>
          <div className="space-y-1">
            <h5 className="font-label-md text-sm font-bold text-primary">
              Dica de Conservação
            </h5>
            <p className="font-body-md text-xs text-on-surface-variant leading-relaxed">
              Leite fresco na geladeira dura até 12 horas. No freezer/congelador, pode ser
              conservado por até 15 dias em pote de vidro esterilizado.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
