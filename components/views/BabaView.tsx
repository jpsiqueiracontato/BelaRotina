'use client';

import React, { useState, useRef, useEffect } from 'react';
import { BabyProfile, UserProfile, ActivityItem } from '@/lib/types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  time: string;
  activityCreated?: boolean;
}

interface BabaViewProps {
  profile: BabyProfile;
  userProfile?: UserProfile;
  activities: ActivityItem[];
  onAddActivity?: (newActivity: Omit<ActivityItem, 'id' | 'timestamp'>) => void;
}

export const BabaView: React.FC<BabaViewProps> = ({
  profile,
  userProfile,
  activities,
  onAddActivity,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      text: `Olá, ${userProfile?.userName || 'Mamãe/Papai'}! 🌸 Sou a **Babá Virtual**, sua assistente dedicada para cuidar do(a) fofo(a) **${profile.name}**.\n\nComo posso te ajudar agora? Você pode me fazer perguntas, **falar por voz (botão de microfone 🎙️)** ou me contar acontecimentos como *"A ${profile.name} acabou de dormir"*, e eu irei registrar na rotina automaticamente!`,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('O reconhecimento de voz não é suportado neste navegador. Por favor, utilize o Google Chrome.');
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
        setInput(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Error starting speech recognition:', err);
      setIsListening(false);
    }
  };

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    const userTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    setMessages((prev) => [
      ...prev,
      {
        id: `u_${prev.length + 1}`,
        role: 'user',
        text: query,
        time: userTime,
      },
    ]);

    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      const apiMessages = [
        ...messages.map((m) => ({ role: m.role, content: m.text })),
        { role: 'user', content: query },
      ];

      const res = await fetch('/api/baba', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          babyContext: {
            name: profile.name,
            fullName: profile.fullName,
            ageLabel: profile.ageLabel,
            birthDate: profile.birthDate,
            userName: userProfile?.userName,
            role: userProfile?.role,
            recentActivities: activities.slice(0, 10),
          },
        }),
      });

      const data = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }

      if (data.newActivity && onAddActivity) {
        onAddActivity(data.newActivity);
      }

      const botTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

      setMessages((prev) => [
        ...prev,
        {
          id: `b_${prev.length + 1}`,
          role: 'assistant',
          text: data.text || 'Desculpe, não consegui gerar uma resposta.',
          time: botTime,
          activityCreated: !!data.newActivity,
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${prev.length + 1}`,
          role: 'assistant',
          text: 'Ops! Ocorreu um contratempo para falar com a Babá. Por favor, tente novamente.',
          time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    `A ${profile.name} acabou de dormir`,
    `A ${profile.name} mamou 120ml de leite`,
    `Troquei a fralda da ${profile.name}`,
    `📊 Analise a rotina de ${profile.name} hoje`,
    `🛌 Qual a janela de sono para ${profile.ageLabel}?`,
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-w-2xl mx-auto bg-gradient-to-b from-rose-50/50 via-purple-50/30 to-sky-50/40 rounded-3xl border border-rose-100 shadow-sm overflow-hidden">
      {/* Header Babá Virtual */}
      <div className="p-4 bg-white/80 backdrop-blur-md border-b border-rose-100 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-400 to-indigo-400 p-0.5 shadow-md flex items-center justify-center">
            <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center text-rose-500 overflow-hidden">
              <span className="material-symbols-outlined text-3xl">child_care</span>
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full ring-2 ring-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-headline-md text-base font-bold text-slate-800">
                Babá Virtual
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-100 text-rose-700 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">mic</span> Voz e Texto
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Especialista e registro por voz para {profile.name}
            </p>
          </div>
        </div>

        <div className="text-right hidden sm:block">
          <span className="text-[11px] font-semibold text-slate-500 bg-white/80 px-3 py-1 rounded-full border border-slate-100 shadow-2xs">
            {profile.name} • {profile.ageLabel}
          </span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-2xs ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-none font-medium'
                  : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none shadow-xs'
              }`}
            >
              <div className="whitespace-pre-wrap font-sans">
                {msg.text.split('\n').map((line, idx) => {
                  const parts = line.split(/(\*\*.*?\*\*)/g);
                  return (
                    <p key={idx} className={idx > 0 ? 'mt-1.5' : ''}>
                      {parts.map((part, pIdx) => {
                        if (part.startsWith('**') && part.endsWith('**')) {
                          return (
                            <strong key={pIdx} className="font-bold">
                              {part.slice(2, -2)}
                            </strong>
                          );
                        }
                        return part;
                      })}
                    </p>
                  );
                })}
              </div>

              {msg.activityCreated && (
                <div className="mt-2.5 pt-2 border-t border-rose-100/60 flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl font-semibold">
                  <span className="material-symbols-outlined text-base">check_circle</span>
                  <span>Acontecimento incluído na rotina automaticamente!</span>
                </div>
              )}

              <span
                className={`block text-[10px] mt-1 text-right ${
                  msg.role === 'user' ? 'text-white/70' : 'text-slate-400'
                }`}
              >
                {msg.time}
              </span>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex flex-col items-start">
            <div className="bg-white border border-slate-100 rounded-2xl rounded-bl-none px-4 py-3 shadow-2xs flex items-center gap-2">
              <span className="material-symbols-outlined text-rose-500 animate-spin text-lg">
                autorenew
              </span>
              <span className="text-xs text-slate-500 font-medium">
                Babá Virtual está processando com carinho...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Listening Status Banner */}
      {isListening && (
        <div className="px-4 py-2 bg-rose-500 text-white text-xs font-semibold flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-base animate-ping">mic</span>
            <span>Ouvindo sua voz... Fale agora o que a Isabela fez!</span>
          </div>
          <button
            onClick={toggleListening}
            className="bg-white/20 hover:bg-white/30 text-white px-2 py-0.5 rounded text-[11px]"
          >
            Parar
          </button>
        </div>
      )}

      {/* Quick Prompts Bar */}
      <div className="p-2.5 bg-white/60 backdrop-blur-xs border-t border-rose-100">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-1">
          Atalhos de Voz e Registro Rápido
        </p>
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSend(prompt)}
              className="px-3 py-1.5 bg-white hover:bg-rose-50 text-slate-700 text-xs font-medium rounded-xl border border-rose-100 shrink-0 transition-colors shadow-2xs cursor-pointer active:scale-95 flex items-center gap-1"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 bg-white border-t border-rose-100 flex items-center gap-2"
      >
        {/* Mic Button */}
        <button
          type="button"
          onClick={toggleListening}
          title={isListening ? 'Parar gravação de voz' : 'Falar por voz'}
          className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer shrink-0 ${
            isListening
              ? 'bg-rose-600 text-white animate-bounce shadow-lg shadow-rose-500/40'
              : 'bg-rose-100 hover:bg-rose-200 text-rose-700'
          }`}
        >
          <span className="material-symbols-outlined text-xl">
            {isListening ? 'mic_off' : 'mic'}
          </span>
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            isListening
              ? 'Fale agora...'
              : `Digite ou fale por voz sobre o(a) ${profile.name}...`
          }
          className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-400"
          disabled={isLoading}
        />

        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="w-11 h-11 bg-gradient-to-tr from-rose-500 to-indigo-500 text-white rounded-2xl flex items-center justify-center shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-95 transition-all cursor-pointer shrink-0 active:scale-95"
        >
          <span className="material-symbols-outlined text-xl">send</span>
        </button>
      </form>
    </div>
  );
};
