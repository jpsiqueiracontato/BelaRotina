import { getSupabase } from './supabase';
import { ActivityItem, BabyProfile, FamilyInvite, FamilyMember, MilkBottle, Milestone } from './types';
import { calculateExactAge } from './utils';

export function isSupabaseConfigured(): boolean {
  return !!(
    (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL) &&
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY)
  );
}

// Fetch all app data from Supabase
export async function loadAppDataFromSupabase() {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    const [
      { data: profileData },
      { data: membersData },
      { data: invitesData },
      { data: activitiesData },
      { data: bottlesData },
      { data: milestonesData },
    ] = await Promise.all([
      supabase.from('baby_profiles').select('*').single(),
      supabase.from('family_members').select('*'),
      supabase.from('family_invites').select('*'),
      supabase.from('activities').select('*').order('timestamp', { ascending: false }),
      supabase.from('milk_bottles').select('*'),
      supabase.from('milestones').select('*'),
    ]);

    return {
      profile: profileData
        ? {
            name: profileData.name,
            fullName: profileData.full_name || profileData.name,
            birthDate: profileData.birth_date,
            weight: Number(profileData.weight) || 4.2,
            height: Number(profileData.height) || 54,
            photoUrl: profileData.photo_url || '',
            ageLabel: profileData.birth_date ? calculateExactAge(profileData.birth_date) : '',
          }
        : null,

      familyMembers: membersData
        ? membersData.map((m) => ({
            id: m.id,
            userName: m.user_name,
            email: m.email,
            role: m.role,
            isAdmin: m.is_admin,
            status: m.status,
            joinedAt: m.joined_at,
            avatarBg: m.avatar_bg,
          }))
        : null,

      familyInvites: invitesData
        ? invitesData.map((i) => ({
            id: i.id,
            email: i.email,
            role: i.role,
            code: i.code,
            createdAt: i.created_at,
            invitedBy: i.invited_by,
          }))
        : null,

      activities: activitiesData
        ? activitiesData.map((a) => ({
            id: a.id,
            type: a.type,
            title: a.title || '',
            details: a.details || '',
            time: a.time || '',
            relativeTime: a.relative_time || undefined,
            dateStr: a.date_str || new Date().toISOString().split('T')[0],
            durationMinutes: a.duration_minutes || undefined,
            amountMl: a.amount_ml || undefined,
            diaperType: a.diaper_type || undefined,
            breastSide: a.breast_side || undefined,
            timestamp: Number(a.timestamp) || Date.now(),
            inProgress: a.in_progress || false,
            startDateStr: a.start_date_str || undefined,
            startTime: a.start_time || undefined,
            endDateStr: a.end_date_str || undefined,
            endTime: a.end_time || undefined,
            feedType: a.feed_type || undefined,
            bottleMilkType: a.bottle_milk_type || undefined,
            diaperCondition: a.diaper_condition || undefined,
            poopLevel: a.poop_level || undefined,
            cryReason: a.cry_reason || undefined,
          }))
        : null,

      milkBottles: bottlesData
        ? bottlesData.map((b) => ({
            id: b.id,
            name: b.name || undefined,
            milkType: b.milk_type || 'materno',
            volumeMl: Number(b.volume_ml) || 120,
            location: b.location || 'geladeira',
            dateLabel: b.date_label || '',
            timestamp: Number(b.timestamp) || Date.now(),
          }))
        : null,

      milestones: milestonesData
        ? milestonesData.map((m) => ({
            id: m.id,
            title: m.title,
            statusText: m.status_text || 'Pendente',
            completed: m.completed || false,
            expectedMonth: Number(m.expected_month) || 1,
          }))
        : null,
    };
  } catch (err) {
    console.error('Error fetching data from Supabase:', err);
    return null;
  }
}

// Sync Baby Profile
export async function syncBabyProfileToSupabase(profile: BabyProfile) {
  const supabase = getSupabase();
  if (!supabase) return;

  try {
    const { error } = await supabase.from('baby_profiles').upsert(
      {
        id: 'default',
        name: profile.name,
        full_name: profile.fullName,
        birth_date: profile.birthDate,
        weight: profile.weight,
        height: profile.height,
        photo_url: profile.photoUrl,
      },
      { onConflict: 'id' }
    );
    if (error) {
      console.warn('Supabase baby_profiles sync error:', error.message || error);
    }
  } catch (err) {
    console.error('Failed to sync baby profile:', err);
  }
}

// Sync Activities
export async function syncActivitiesToSupabase(activities: ActivityItem[]) {
  const supabase = getSupabase();
  if (!supabase) return;

  try {
    if (activities.length === 0) return;

    const formatted = activities.map((a) => ({
      id: a.id,
      type: a.type,
      title: a.title,
      details: a.details,
      time: a.time,
      relative_time: a.relativeTime || null,
      date_str: a.dateStr,
      duration_minutes: a.durationMinutes || null,
      amount_ml: a.amountMl || null,
      diaper_type: a.diaperType || null,
      breast_side: a.breastSide || null,
      timestamp: a.timestamp,
      in_progress: a.inProgress || false,
      start_date_str: a.startDateStr || null,
      start_time: a.startTime || null,
      end_date_str: a.endDateStr || null,
      end_time: a.endTime || null,
      feed_type: a.feedType || null,
      bottle_milk_type: a.bottleMilkType || null,
      diaper_condition: a.diaperCondition || null,
      poop_level: a.poopLevel || null,
      cry_reason: a.cryReason || null,
    }));

    const { error } = await supabase.from('activities').upsert(formatted, { onConflict: 'id' });
    if (error) {
      console.warn('Supabase activities sync error:', error.message || error);
    }
  } catch (err) {
    console.error('Failed to sync activities:', err);
  }
}

export async function deleteActivityFromSupabase(id: string) {
  const supabase = getSupabase();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('activities').delete().eq('id', id);
    if (error) console.warn('Supabase activity delete error:', error.message || error);
  } catch (err) {
    console.error('Failed to delete activity from Supabase:', err);
  }
}

// Sync Milk Bottles
export async function syncMilkBottlesToSupabase(bottles: MilkBottle[]) {
  const supabase = getSupabase();
  if (!supabase) return;

  try {
    if (bottles.length === 0) return;

    const formatted = bottles.map((b) => ({
      id: b.id,
      name: b.name || null,
      milk_type: b.milkType || 'materno',
      volume_ml: b.volumeMl,
      location: b.location,
      date_label: b.dateLabel,
      timestamp: b.timestamp,
    }));

    const { error } = await supabase.from('milk_bottles').upsert(formatted, { onConflict: 'id' });
    if (error) {
      console.warn('Supabase milk_bottles sync error:', error.message || error);
    }
  } catch (err) {
    console.error('Failed to sync milk bottles:', err);
  }
}

export async function deleteMilkBottleFromSupabase(id: string) {
  const supabase = getSupabase();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('milk_bottles').delete().eq('id', id);
    if (error) console.warn('Supabase milk bottle delete error:', error.message || error);
  } catch (err) {
    console.error('Failed to delete milk bottle from Supabase:', err);
  }
}

// Sync Milestones
export async function syncMilestonesToSupabase(milestones: Milestone[]) {
  const supabase = getSupabase();
  if (!supabase) return;

  try {
    if (milestones.length === 0) return;

    const formatted = milestones.map((m) => ({
      id: m.id,
      title: m.title,
      status_text: m.statusText,
      completed: m.completed,
      expected_month: m.expectedMonth,
    }));

    const { error } = await supabase.from('milestones').upsert(formatted, { onConflict: 'id' });
    if (error) {
      console.warn('Supabase milestones sync error:', error.message || error);
    }
  } catch (err) {
    console.error('Failed to sync milestones:', err);
  }
}

// Sync Family Members
export async function syncFamilyMembersToSupabase(members: FamilyMember[]) {
  const supabase = getSupabase();
  if (!supabase) return;

  try {
    if (members.length === 0) return;

    const formatted = members.map((m) => ({
      id: m.id,
      user_name: m.userName,
      email: m.email,
      role: m.role,
      is_admin: m.isAdmin,
      status: m.status,
      joined_at: m.joinedAt,
      avatar_bg: m.avatarBg || null,
    }));

    const { error } = await supabase.from('family_members').upsert(formatted, { onConflict: 'id' });
    if (error) {
      console.warn('Supabase family_members sync error:', error.message || error);
    }
  } catch (err) {
    console.error('Failed to sync family members:', err);
  }
}

export async function deleteFamilyMemberFromSupabase(id: string, email?: string) {
  const supabase = getSupabase();
  if (!supabase) return;
  try {
    if (id) {
      const { error: err1 } = await supabase.from('family_members').delete().eq('id', id);
      if (err1) console.warn('Supabase delete family member by id error:', err1.message || err1);
    }
    if (email) {
      const clean = email.trim();
      const { error: err2 } = await supabase.from('family_members').delete().ilike('email', clean);
      if (err2) console.warn('Supabase delete family member by email error:', err2.message || err2);
    }
  } catch (err) {
    console.error('Failed to delete family member from Supabase:', err);
  }
}

// Sync Family Invites
export async function syncFamilyInvitesToSupabase(invites: FamilyInvite[]) {
  const supabase = getSupabase();
  if (!supabase) return;

  try {
    if (invites.length === 0) return;

    const formatted = invites.map((i) => ({
      id: i.id,
      email: i.email,
      role: i.role,
      code: i.code,
      created_at: i.createdAt,
      invited_by: i.invitedBy,
    }));

    const { error } = await supabase.from('family_invites').upsert(formatted, { onConflict: 'id' });
    if (error) {
      console.warn('Supabase family_invites sync error:', error.message || error);
    }
  } catch (err) {
    console.error('Failed to sync family invites:', err);
  }
}

export async function deleteFamilyInviteFromSupabase(id: string) {
  const supabase = getSupabase();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('family_invites').delete().eq('id', id);
    if (error) console.warn('Supabase family invite delete error:', error.message || error);
  } catch (err) {
    console.error('Failed to delete family invite from Supabase:', err);
  }
}
