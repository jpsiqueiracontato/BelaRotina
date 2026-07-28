export type TabType = 'inicio' | 'agenda' | 'baba' | 'estoque' | 'dados' | 'perfil';

export interface ActivityItem {
  id: string;
  familyId?: string;
  type: 'mamada' | 'sono' | 'fralda' | 'choro' | 'leite' | 'extracao' | 'outro';
  title: string;
  details: string;
  time: string; // e.g. "10:30 AM" or "08:15 AM"
  relativeTime?: string; // e.g. "Há 2 horas" or "Em andamento"
  dateStr: string; // e.g. "2026-07-26"
  durationMinutes?: number;
  amountMl?: number;
  diaperType?: 'xixi' | 'coco' | 'misto';
  breastSide?: 'esquerdo' | 'direito' | 'ambos';
  timestamp: number;
  inProgress?: boolean;
  startDateStr?: string;
  startTime?: string;
  endDateStr?: string;
  endTime?: string;
  feedType?: 'esquerdo' | 'direito' | 'mamadeira';
  bottleMilkType?: 'materno' | 'aptamil';
  diaperCondition?: 'vazia' | 'molhada' | 'suja' | 'misto';
  poopLevel?: '1 - Pouco' | '2 - Médio' | '3 - Muito' | '4 - Bomba';
  cryReason?: 'Fome' | 'Sono' | 'Gases' | 'Cólica' | 'Colo' | 'Calor' | 'Frio' | 'Trocar Fralda';
}

export interface MilkBottle {
  id: string;
  familyId?: string;
  name?: string;
  milkType?: 'materno' | 'aptamil';
  volumeMl: number;
  location: 'geladeira' | 'congelador';
  dateLabel: string; // e.g. "Hoje, às 08:30"
  timestamp: number;
}

export interface Milestone {
  id: string;
  familyId?: string;
  title: string;
  statusText: string;
  completed: boolean;
  expectedMonth: number;
}

export interface FamilyMember {
  id: string;
  familyId?: string;
  userName: string;
  email: string;
  role: 'Mãe' | 'Pai' | 'Avó/Avô' | 'Babá' | 'Outro Tutor';
  isAdmin: boolean;
  status: 'ativo' | 'pendente';
  joinedAt: string;
  avatarBg?: string;
}

export interface FamilyInvite {
  id: string;
  familyId?: string;
  email: string;
  role: 'Mãe' | 'Pai' | 'Avó/Avô' | 'Babá' | 'Outro Tutor';
  code: string;
  createdAt: string;
  invitedBy: string;
}

export interface UserProfile {
  userName: string;
  role: 'Mãe' | 'Pai' | 'Outro Tutor' | 'Avó/Avô' | 'Babá';
  email?: string;
  password?: string;
  isAdmin?: boolean;
  familyId?: string;
}

export interface BabyProfile {
  name: string;
  fullName: string;
  ageLabel: string;
  birthDate: string;
  weight: number; // in kg
  height: number; // in cm
  photoUrl: string;
  familyId?: string;
}

export interface DailyStats {
  sleepAvgHours: string; // e.g. "14h 20m"
  feedingsPerDay: number; // e.g. 6
  feedingDurationTotal: string; // e.g. "2h 45m"
  diapersPerDay: number; // e.g. 8
  diaperMajority: string; // e.g. "Molhada"
  weightGaugeKg: number; // e.g. 5.8 or 6.2
}
