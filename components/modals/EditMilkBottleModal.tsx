'use client';

import React, { useState, useEffect } from 'react';
import { MilkBottle } from '@/lib/types';

interface EditMilkBottleModalProps {
  isOpen: boolean;
  onClose: () => void;
  bottle: MilkBottle | null;
  onSave: (id: string, updates: Partial<MilkBottle>) => void;
}

export const EditMilkBottleModal: React.FC<EditMilkBottleModalProps> = ({
  isOpen,
  onClose,
  bottle,
  onSave,
}) => {
  const [prevBottleId, setPrevBottleId] = useState<string | null>(null);
  const [name, setName] = useState<string>('');
  const [milkType, setMilkType] = useState<'materno' | 'aptamil'>('materno');
  const [volumeMl, setVolumeMl] = useState<number>(120);
  const [location, setLocation] = useState<'geladeira' | 'congelador'>('geladeira');

  if (bottle && bottle.id !== prevBottleId) {
    setPrevBottleId(bottle.id);
    setName(bottle.name || '');
    setMilkType(bottle.milkType || 'materno');
    setVolumeMl(bottle.volumeMl || 120);
    setLocation(bottle.location || 'geladeira');
  }

  if (!isOpen || !bottle) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    onSave(bottle.id, {
      name: name.trim() || undefined,
      milkType,
      volumeMl,
      location,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-surface-dim w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-surface-container">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-800">
              <span className="material-symbols-outlined text-xl">edit</span>
            </div>
            <h2 className="font-headline-md text-xl font-bold text-primary">
              Editar Vidro do Estoque
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Horário de Preparo Registrado (Inalterado) */}
          <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold flex items-center gap-1.5 text-slate-700">
              <span className="material-symbols-outlined text-lg text-slate-500">schedule</span>
              Horário do Preparo (mantido)
            </span>
            <span className="font-extrabold text-slate-800 bg-white px-2.5 py-1 rounded-xl border border-slate-200 shadow-2xs">
              {bottle.dateLabel}
            </span>
          </div>

          {/* Nome do Vidro */}
          <div>
            <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1.5 font-bold">
              Nome / Identificação do Vidro
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder='Ex: "Vidro #1", "Coleta da Manhã", "Frasco Freezer"...'
              className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-sm font-medium text-primary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Tipo de Leite */}
          <div>
            <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-bold">
              Tipo de Leite
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMilkType('materno')}
                className={`py-3 px-3 rounded-2xl flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                  milkType === 'materno'
                    ? 'bg-rose-100 border-rose-300 text-rose-900 font-bold shadow-xs ring-2 ring-rose-400/30'
                    : 'bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-lg text-rose-600">
                  breastfeeding
                </span>
                <span className="text-xs">Leite Materno</span>
              </button>

              <button
                type="button"
                onClick={() => setMilkType('aptamil')}
                className={`py-3 px-3 rounded-2xl flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                  milkType === 'aptamil'
                    ? 'bg-sky-100 border-sky-300 text-sky-900 font-bold shadow-xs ring-2 ring-sky-400/30'
                    : 'bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-lg text-sky-600">
                  baby_changing_station
                </span>
                <span className="text-xs">Aptamil / Fórmula</span>
              </button>
            </div>
          </div>

          {/* Volume */}
          <div>
            <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1.5 font-bold">
              Volume do Frasco (ml)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={10}
                max={500}
                step={10}
                value={volumeMl}
                onChange={(e) => setVolumeMl(Number(e.target.value))}
                className="flex-1 bg-surface-container-low border border-surface-container rounded-2xl p-3 text-2xl font-bold text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
              <span className="font-headline-md text-xl text-secondary font-bold">ml</span>
            </div>
            {/* Quick volume buttons */}
            <div className="flex gap-2 mt-2">
              {[60, 90, 120, 150, 180, 200].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVolumeMl(v)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                    volumeMl === v
                      ? 'bg-secondary text-white border-secondary'
                      : 'bg-surface-container-low text-on-surface-variant border-surface-container hover:bg-surface-container'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-bold">
              Local de Armazenamento
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setLocation('geladeira')}
                className={`py-3 px-4 rounded-2xl flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                  location === 'geladeira'
                    ? 'bg-secondary-container border-secondary text-on-secondary-container font-bold shadow-xs'
                    : 'bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-lg">kitchen</span>
                <span className="text-xs">Geladeira</span>
              </button>

              <button
                type="button"
                onClick={() => setLocation('congelador')}
                className={`py-3 px-4 rounded-2xl flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                  location === 'congelador'
                    ? 'bg-primary-fixed border-primary text-on-primary-fixed-variant font-bold shadow-xs'
                    : 'bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-lg">ac_unit</span>
                <span className="text-xs">Congelador</span>
              </button>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 rounded-2xl bg-surface-container text-on-surface font-label-md font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3.5 rounded-2xl bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container transition-colors shadow-lg shadow-primary/20 cursor-pointer"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
