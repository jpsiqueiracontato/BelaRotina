import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseClient: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (supabaseClient) return supabaseClient;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return null;
  }

  try {
    supabaseClient = createClient(supabaseUrl, supabaseKey);
    return supabaseClient;
  } catch (err) {
    console.warn('Supabase initialization failed:', err);
    return null;
  }
}

export const SUPABASE_SQL_SCHEMA = `
-- ===================================================
-- SQL SCHEMA FOR BELA ROTINA (SUPABASE)
-- Execute este script no SQL Editor do seu Supabase
-- ===================================================

-- 1. Table: baby_profiles
CREATE TABLE IF NOT EXISTS baby_profiles (
  id TEXT PRIMARY KEY DEFAULT 'default',
  family_id TEXT,
  name TEXT NOT NULL,
  full_name TEXT,
  birth_date TEXT,
  weight NUMERIC,
  height NUMERIC,
  photo_url TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Table: family_members
CREATE TABLE IF NOT EXISTS family_members (
  id TEXT PRIMARY KEY,
  family_id TEXT,
  user_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL,
  is_admin BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'ativo',
  joined_at TEXT,
  avatar_bg TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Table: family_invites
CREATE TABLE IF NOT EXISTS family_invites (
  id TEXT PRIMARY KEY,
  family_id TEXT,
  email TEXT NOT NULL,
  role TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  created_at TEXT,
  invited_by TEXT
);

-- 4. Table: activities
CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,
  family_id TEXT,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  details TEXT,
  time TEXT NOT NULL,
  relative_time TEXT,
  date_str TEXT NOT NULL,
  duration_minutes INT,
  amount_ml INT,
  diaper_type TEXT,
  breast_side TEXT,
  timestamp BIGINT NOT NULL,
  in_progress BOOLEAN DEFAULT FALSE,
  start_date_str TEXT,
  start_time TEXT,
  end_date_str TEXT,
  end_time TEXT,
  feed_type TEXT,
  bottle_milk_type TEXT,
  diaper_condition TEXT,
  poop_level TEXT,
  cry_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Table: milk_bottles
CREATE TABLE IF NOT EXISTS milk_bottles (
  id TEXT PRIMARY KEY,
  family_id TEXT,
  name TEXT,
  milk_type TEXT,
  volume_ml INT NOT NULL,
  location TEXT NOT NULL,
  date_label TEXT NOT NULL,
  timestamp BIGINT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Table: milestones
CREATE TABLE IF NOT EXISTS milestones (
  id TEXT PRIMARY KEY,
  family_id TEXT,
  title TEXT NOT NULL,
  status_text TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  expected_month INT NOT NULL
);

-- Garantir adição de colunas em tabelas existentes sem perda de dados
ALTER TABLE baby_profiles ADD COLUMN IF NOT EXISTS family_id TEXT;
ALTER TABLE family_members ADD COLUMN IF NOT EXISTS family_id TEXT;
ALTER TABLE family_invites ADD COLUMN IF NOT EXISTS family_id TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS family_id TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS duration_minutes INT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS diaper_condition TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS poop_level TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS cry_reason TEXT;
ALTER TABLE milk_bottles ADD COLUMN IF NOT EXISTS family_id TEXT;
ALTER TABLE milestones ADD COLUMN IF NOT EXISTS family_id TEXT;

-- Desabilitar RLS (Row Level Security) para permitir acesso seguro do aplicativo
ALTER TABLE baby_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE family_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE family_invites DISABLE ROW LEVEL SECURITY;
ALTER TABLE activities DISABLE ROW LEVEL SECURITY;
ALTER TABLE milk_bottles DISABLE ROW LEVEL SECURITY;
ALTER TABLE milestones DISABLE ROW LEVEL SECURITY;
`;
