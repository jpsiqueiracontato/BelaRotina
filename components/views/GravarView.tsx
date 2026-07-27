'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ActivityItem, BabyProfile } from '@/lib/types';

interface GravarViewProps {
  profile: BabyProfile;
  onAddActivity: (activity: Omit<ActivityItem, 'id' | 'timestamp'>) => void;
  onCancel: () => void;
}

export const GravarView: React.FC<GravarViewProps> = ({
  profile,
  onAddActivity,
  onCancel,
}) => {
  const [isListening, setIsListening] = useState<boolean>(true);
  const [transcript, setTranscript] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition if supported in browser
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        try {
          const rec = new SpeechRecognition();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = 'pt-BR';

          rec.onresult = (event: any) => {
            let currentText = '';
            for (let i = 0; i < event.results.length; i++) {
              currentText += event.results[i][0].transcript;
            }
            if (currentText) {
              setTranscript(currentText);
            }
          };

          rec.onerror = (err: any) => {
            console.log('Speech recognition event:', err);
          };

          rec.onend = () => {
            if (isListening) {
              try {
                rec.start();
              } catch (e) {
                // ignore
              }
            }
          };

          rec.start();
          recognitionRef.current = rec;
        } catch (e) {
          console.log('Speech recognition init error:', e);
        }
      }
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // ignore
        }
      }
    };
  }, [isListening]);

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    } else {
      setIsListening(true);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {}
      }
    }
  };

  const handleProcessAi = async () => {
    const textToProcess = transcript.trim() || `${profile.name} mamou por 15 minutos no peito esquerdo`;
    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/gemini/parse-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: textToProcess }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Erro ao processar voz');
      }

      const parsed = data.data;

      // Add activity
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const mins = now.getMinutes().toString().padStart(2, '0');

      onAddActivity({
        type: parsed.type || 'mamada',
        title: parsed.title || 'Registro por Voz',
        details: parsed.details || textToProcess,
        time: parsed.timestamp || `${hours}:${mins}`,
        relativeTime: 'Registrado por voz',
        dateStr: now.toISOString().split('T')[0],
        durationMinutes: parsed.durationMinutes || undefined,
        amountMl: parsed.amountMl || undefined,
        diaperType: parsed.diaperType || undefined,
        breastSide: parsed.breastSide || undefined,
      });

      setResultMessage(parsed.summary || 'Atividade registrada com sucesso!');
      setTimeout(() => {
        onCancel();
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Falha na conexão com a IA');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#031632] text-white flex flex-col justify-between overflow-hidden p-6 animate-in fade-in duration-300">
      {/* Ambient Glow Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#1a2b48] rounded-full mix-blend-screen filter blur-[100px] opacity-70" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#356668]/30 rounded-full mix-blend-screen filter blur-[120px] opacity-60" />
      </div>

      {/* Main Content Canvas */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full text-center">
        {/* Instructional Text */}
        <div className="mb-6">
          <h2 className="font-headline-lg text-2xl md:text-3xl font-bold mb-2 text-[#d7e2ff]">
            {isListening ? 'Ouvindo...' : 'Pausado'}
          </h2>
          <p className="font-body-lg text-sm md:text-base text-[#b6c7eb] opacity-90 max-w-xs mx-auto leading-relaxed">
            Diga algo como <br />
            <span className="italic font-medium opacity-100 text-white">
              &quot;{profile.name} mamou por 15 minutos&quot;
            </span>
          </p>
        </div>

        {/* Pulsing Microphone */}
        <div className="relative w-48 h-48 flex items-center justify-center my-6">
          {/* Pulse Rings when listening */}
          {isListening && (
            <>
              <div className="absolute inset-0 bg-[#d7e2ff]/20 rounded-full pulse-ring" />
              <div
                className="absolute inset-4 bg-[#d7e2ff]/30 rounded-full pulse-ring"
                style={{ animationDelay: '0.5s' }}
              />
            </>
          )}

          {/* Mic Button */}
          <button
            onClick={toggleListening}
            className={`relative z-20 w-28 h-28 rounded-full flex items-center justify-center shadow-[0px_10px_30px_rgba(26,43,72,0.5)] hover:scale-105 active:scale-95 transition-all cursor-pointer ${
              isListening ? 'bg-[#d7e2ff] text-[#031632]' : 'bg-surface-container text-white opacity-80'
            }`}
          >
            <span
              className="material-symbols-outlined text-[48px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {isListening ? 'mic' : 'mic_off'}
            </span>
          </button>
        </div>

        {/* Waveform Visualization */}
        {isListening && (
          <div className="flex items-center justify-center space-x-2 h-12 my-2">
            <div className="w-1.5 bg-[#b6c7eb] rounded-full wave-bar" />
            <div className="w-1.5 bg-[#b6c7eb] rounded-full wave-bar" />
            <div className="w-1.5 bg-[#b6c7eb] rounded-full wave-bar" />
            <div className="w-1.5 bg-[#b6c7eb] rounded-full wave-bar" />
            <div className="w-1.5 bg-[#b6c7eb] rounded-full wave-bar" />
            <div className="w-1.5 bg-[#b6c7eb] rounded-full wave-bar" />
            <div className="w-1.5 bg-[#b6c7eb] rounded-full wave-bar" />
            <div className="w-1.5 bg-[#b6c7eb] rounded-full wave-bar" />
          </div>
        )}

        {/* Transcript Text Box or Preset Suggestions */}
        <div className="w-full mt-4">
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder={`Aguardando voz ou digite aqui... Ex: "${profile.name} dormiu por 1 hora"`}
            className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-white placeholder-white/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#d7e2ff] min-h-[90px]"
          />

          {/* Quick preset chips */}
          <div className="flex flex-wrap gap-1.5 justify-center mt-2">
            <button
              onClick={() => setTranscript(`${profile.name} mamou por 15 minutos`)}
              className="text-xs px-2.5 py-1 bg-white/10 hover:bg-white/20 rounded-full text-[#d7e2ff]"
            >
              &quot;{profile.name} mamou por 15 minutos&quot;
            </button>
            <button
              onClick={() => setTranscript(`${profile.name} dormiu agora`)}
              className="text-xs px-2.5 py-1 bg-white/10 hover:bg-white/20 rounded-full text-[#d7e2ff]"
            >
              &quot;{profile.name} dormiu agora&quot;
            </button>
            <button
              onClick={() => setTranscript(`Troquei fralda com xixi e coco`)}
              className="text-xs px-2.5 py-1 bg-white/10 hover:bg-white/20 rounded-full text-[#d7e2ff]"
            >
              &quot;Fralda xixi e cocô&quot;
            </button>
          </div>
        </div>

        {/* Feedback messages */}
        {resultMessage && (
          <div className="mt-4 p-3 bg-emerald-500/20 border border-emerald-400 text-emerald-200 rounded-xl text-sm font-semibold animate-in zoom-in-95">
            ✨ {resultMessage}
          </div>
        )}

        {errorMessage && (
          <div className="mt-4 p-3 bg-red-500/20 border border-red-400 text-red-200 rounded-xl text-sm font-medium">
            ⚠️ {errorMessage}
          </div>
        )}
      </main>

      {/* Action Buttons */}
      <div className="relative z-10 w-full max-w-md mx-auto pt-4 pb-2 flex justify-between gap-4">
        <button
          onClick={onCancel}
          className="flex-1 py-4 px-6 rounded-2xl bg-white/10 text-white font-label-md text-base font-semibold text-center hover:bg-white/20 transition-colors backdrop-blur-sm border border-white/10 cursor-pointer"
        >
          Cancelar
        </button>
        <button
          onClick={handleProcessAi}
          disabled={isProcessing}
          className="flex-1 py-4 px-6 rounded-2xl bg-[#d7e2ff] text-[#031632] font-label-md text-base font-bold text-center hover:bg-white transition-colors shadow-lg shadow-[#d7e2ff]/20 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isProcessing ? (
            <>
              <span className="w-4 h-4 border-2 border-[#031632] border-t-transparent rounded-full animate-spin" />
              Processando...
            </>
          ) : (
            'Confirmar'
          )}
        </button>
      </div>
    </div>
  );
};
