'use client';

import React, { useState } from 'react';
import { MilkBottle } from '@/lib/types';

interface AddMilkBottleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (bottle: Omit<MilkBottle, 'id' | 'timestamp'>) => void;
}

export const AddMilkBottleModal: React.FC<AddMilkBottleModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState<string>('');
  const [milkType, setMilkType] = useState<'materno' | 'aptamil'>('materno');
  const [volumeMl, setVolumeMl] = useState<number>(120);
  const [location, setLocation] = useState<'geladeira' | 'congelador'>('geladeira');
  const [preparedTime, setPreparedTime] = useState<string>(() => {
    const now = new Date();
    const h = now.getHours().toString().padStart(2, '0');
    const m = now.getMinutes().toString().padStart(2, '0');
    return `${h}:${m}`;
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const dateLabel = preparedTime ? `Hoje, às ${preparedTime}` : `Hoje, às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;

    onAdd({
      name: name.trim() || undefined,
      milkType,
      volumeMl,
      location,
      dateLabel,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-surface-dim w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-surface-container">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed-variant">
              <span className="material-symbols-outlined text-xl">water_full</span>
            </div>
            <h2 className="font-headline-md text-xl font-bold text-primary">
              Adicionar Vidro de Leite
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Nome do Vidro */}
          <div>
            <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1.5 font-bold">
              Nome / Identificação do Vidro (Opcional)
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

          {/* Horário de Preparo */}
          <div>
            <label className="block font-label-md text-xs uppercase tracking-wider text-on-surface-variant mb-1.5 font-bold">
              Horário do Preparo / Coleta
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="time"
                  value={preparedTime}
                  onChange={(e) => setPreparedTime(e.target.value)}
                  className="w-full bg-surface-container-low border border-surface-container rounded-2xl p-3 text-sm font-bold text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  const h = now.getHours().toString().padStart(2, '0');
                  const m = now.getMinutes().toString().padStart(2, '0');
                  setPreparedTime(`${h}:${m}`);
                }}
                className="px-3 py-3 rounded-2xl bg-surface-container hover:bg-surface-container-high text-xs font-bold text-slate-700 border border-surface-container cursor-pointer shrink-0"
              >
                Agora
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
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border ${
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

          <div className="p-3 bg-surface-container-low rounded-xl text-xs text-on-surface-variant">
            💡 <strong>Validade:</strong> Leite na geladeira dura até 12 horas. No congelador/freezer dura até 15 dias.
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
              Adicionar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
