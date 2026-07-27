import { ActivityItem, BabyProfile, DailyStats, Milestone, MilkBottle, UserProfile } from './types';

export const INITIAL_USER_PROFILE: UserProfile = {
  userName: 'Mariana',
  role: 'Mãe',
  email: 'mariana@exemplo.com',
  password: '123456',
  isAdmin: true,
};

export const REGISTERED_OTHER_BABIES = [
  {
    email: 'outrabebe@exemplo.com',
    userName: 'Camila',
    babyName: 'Lucas Gabriel',
    role: 'Mãe',
  },
  {
    email: 'gabriel.pai@exemplo.com',
    userName: 'Gabriel Santos',
    babyName: 'Helena',
    role: 'Pai',
  },
];

export const INITIAL_FAMILY_MEMBERS = [
  {
    id: 'fm1',
    userName: 'Mariana',
    email: 'mariana@exemplo.com',
    role: 'Mãe' as const,
    isAdmin: true,
    status: 'ativo' as const,
    joinedAt: '08/07/2026',
    avatarBg: 'bg-rose-500',
  },
];

export const INITIAL_FAMILY_INVITES = [
  {
    id: 'inv1',
    email: 'pai.joao@exemplo.com',
    role: 'Pai' as const,
    code: 'CONVITE-PAI-789',
    createdAt: '25/07/2026',
    invitedBy: 'Mariana',
  },
];

export const INITIAL_PROFILE: BabyProfile = {
  name: 'Isabela',
  fullName: 'Isabela dos Santos Siqueira',
  ageLabel: '18 dias',
  birthDate: '08/07/2026',
  weight: 3.8,
  height: 52,
  photoUrl:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDO8n64213rJu8Y31-HWgOA7Dm5shvYg9zjXHpUOzAVxR6n4mHaUaKf8sy14Hn0x3s9wMK7UgowigfdWoJrtqv_p00cWZw7cCPl3Bs1_F-YBykWSVsj-K6j1Bc0jrKfPgMc-kVNLEaQwx-qwyJrpw_cIBC4cacujHXedAqXH7legwmzMOuH0k9dlA4JGDDGLDGu1-p2MGBfZpBVHfXxabBvOh14tvNTdwqhZttc8JFrvAXIoFs5drmaBj0Efr5Iyw8L9qfiDjkbtx8',
};

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: '1',
    type: 'mamada',
    title: 'Amamentação (Peito Esquerdo)',
    details: 'Peito esquerdo. Amamentou bem por 20 minutos.',
    time: '10:30 AM',
    relativeTime: 'Há 2 horas',
    dateStr: '2026-07-26',
    durationMinutes: 20,
    breastSide: 'esquerdo',
    timestamp: Date.now() - 2 * 60 * 60 * 1000,
  },
  {
    id: '2',
    type: 'sono',
    title: 'Acordou',
    details: 'Noite tranquila, acordou sorrindo. Dormiu por 8h 15m.',
    time: '08:15 AM',
    relativeTime: 'Dormiu por 1h 20m',
    dateStr: '2026-07-26',
    durationMinutes: 495,
    timestamp: Date.now() - 4 * 60 * 60 * 1000,
  },
  {
    id: '3',
    type: 'fralda',
    title: 'Fralda Suja (Xixi e Cocô)',
    details: 'Troca de fralda completa sem assaduras.',
    time: '06:45 AM',
    relativeTime: 'Pela manhã',
    dateStr: '2026-07-26',
    diaperType: 'misto',
    timestamp: Date.now() - 6 * 60 * 60 * 1000,
  },
  {
    id: '4',
    type: 'mamada',
    title: 'Amamentação',
    details: 'Peito direito. Amamentou bem.',
    time: '08:00 AM',
    dateStr: '2026-07-26',
    durationMinutes: 20,
    breastSide: 'direito',
    timestamp: Date.now() - 5 * 60 * 60 * 1000,
  },
  {
    id: '5',
    type: 'sono',
    title: 'Acordou da Soneca',
    details: 'Soneca matinal tranquila na cama.',
    time: '07:30 AM',
    dateStr: '2026-07-26',
    durationMinutes: 75,
    timestamp: Date.now() - 5.5 * 60 * 60 * 1000,
  },
];

export const INITIAL_MILK_BOTTLES: MilkBottle[] = [
  {
    id: 'm1',
    volumeMl: 120,
    location: 'geladeira',
    dateLabel: 'Hoje, às 08:30',
    timestamp: Date.now() - 2 * 60 * 60 * 1000,
  },
  {
    id: 'm2',
    volumeMl: 200,
    location: 'congelador',
    dateLabel: 'Ontem, às 21:15',
    timestamp: Date.now() - 14 * 60 * 60 * 1000,
  },
  {
    id: 'm3',
    volumeMl: 150,
    location: 'congelador',
    dateLabel: 'Ontem, às 14:00',
    timestamp: Date.now() - 21 * 60 * 60 * 1000,
  },
  {
    id: 'm4',
    volumeMl: 180,
    location: 'congelador',
    dateLabel: '22 de Mai, 10:20',
    timestamp: Date.now() - 48 * 60 * 60 * 1000,
  },
];

export const INITIAL_MILESTONES: Milestone[] = [
  {
    id: 'ms1',
    title: 'Primeiro Sorriso',
    statusText: 'Alcançado há 2 semanas',
    completed: true,
    expectedMonth: 3,
  },
  {
    id: 'ms2',
    title: 'Segurar a cabeça firme',
    statusText: 'Esperado para este mês',
    completed: false,
    expectedMonth: 3,
  },
  {
    id: 'ms3',
    title: 'Rolar de bruços para as costas',
    statusText: 'Esperado em breve',
    completed: false,
    expectedMonth: 3,
  },
  {
    id: 'ms4',
    title: 'Acompanhar objetos com o olhar',
    statusText: 'Alcançado este mês',
    completed: true,
    expectedMonth: 3,
  },
  {
    id: 'ms5',
    title: 'Emitir balbucios e sons curtos',
    statusText: 'Esperado em breve',
    completed: false,
    expectedMonth: 3,
  },
];

export const INITIAL_STATS: DailyStats = {
  sleepAvgHours: '14h 20m',
  feedingsPerDay: 6,
  feedingDurationTotal: '2h 45m',
  diapersPerDay: 8,
  diaperMajority: 'Molhada',
  weightGaugeKg: 5.8,
};
