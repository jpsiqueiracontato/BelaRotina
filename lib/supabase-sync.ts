import { getSupabase } from './supabase';
import { ActivityItem, BabyProfile, FamilyInvite, FamilyMember, MilkBottle, Milestone } from './types';
import { calculateExactAge } from './utils';

export function isSupabaseConfigured(): boolean {
  return !!(
    (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL) &&
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY)
  );
}

export function saveUserFamilyMapping(email?: string, familyId?: string) {
  if (typeof window === 'undefined' || !email || !familyId) return;
  const cleanEmail = email.toLowerCase().trim();
  try {
    const mapStr = localStorage.getItem('bela_rotina_user_family_map');
    const map = mapStr ? JSON.parse(mapStr) : {};
    map[cleanEmail] = familyId;
    localStorage.setItem('bela_rotina_user_family_map', JSON.stringify(map));
  } catch (e) {}
}

export function getFamilyId(userProfile?: { email?: string; familyId?: string } | null, email?: string): string {
  if (userProfile?.familyId) return userProfile.familyId;
  const targetEmail = (email || userProfile?.email || '').toLowerCase().trim();
  if (!targetEmail || targetEmail === 'joao_pedro_siqueira@hotmail.com' || targetEmail === 'mariana@exemplo.com') {
    return 'default';
  }

  if (typeof window !== 'undefined') {
    try {
      const mapStr = localStorage.getItem('bela_rotina_user_family_map');
      if (mapStr) {
        const map = JSON.parse(mapStr);
        if (map[targetEmail]) return map[targetEmail];
      }
    } catch (e) {}
  }

  return 'fam_' + targetEmail.replace(/[^a-z0-9]/g, '_');
}

export async function findFamilyIdInSupabase(
  email: string
): Promise<{ familyId: string; role?: string; userName?: string; inviteCode?: string } | null> {
  const supabase = getSupabase();
  if (!supabase || !email) return null;
  const cleanEmail = email.toLowerCase().trim();
  try {
    // 1. Search active family_members table
    const { data: mems } = await supabase
      .from('family_members')
      .select('family_id, role, user_name')
      .ilike('email', cleanEmail)
      .limit(1);

    if (mems && mems.length > 0 && mems[0].family_id) {
      const res = {
        familyId: mems[0].family_id,
        role: mems[0].role,
        userName: mems[0].user_name,
      };
      saveUserFamilyMapping(cleanEmail, res.familyId);
      return res;
    }

    // 2. Search pending family_invites table
    const { data: invs } = await supabase
      .from('family_invites')
      .select('family_id, role, code')
      .ilike('email', cleanEmail)
      .limit(1);

    if (invs && invs.length > 0 && invs[0].family_id) {
      const res = {
        familyId: invs[0].family_id,
        role: invs[0].role,
        inviteCode: invs[0].code,
      };
      saveUserFamilyMapping(cleanEmail, res.familyId);
      return res;
    }
  } catch (err) {
    console.warn('Error finding familyId by email in Supabase:', err);
  }
  return null;
}

// Fetch all app data for a specific familyId from Supabase
export async function loadAppDataFromSupabase(familyId: string = 'default') {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    // 1. Baby Profile
    let profileData: any = null;
    try {
      const { data: profs } = await supabase
        .from('baby_profiles')
        .select('*')
        .or(`id.eq.${familyId},family_id.eq.${familyId}`);
      if (profs && profs.length > 0) {
        profileData = profs[0];
      }
    } catch (e) {
      console.warn('Error fetching baby profile by familyId:', e);
    }

    if (!profileData && familyId === 'default') {
      try {
        const { data: singleProf } = await supabase.from('baby_profiles').select('*').limit(1).maybeSingle();
        profileData = singleProf;
      } catch (e) {}
    }

    // 2. Family Members
    let membersData: any[] | null = null;
    try {
      const { data: mems, error } = await supabase
        .from('family_members')
        .select('*')
        .or(`family_id.eq.${familyId}${familyId === 'default' ? ',family_id.is.null' : ''}`);
      if (!error && mems) {
        membersData = mems;
      } else {
        const { data: fallbackMems } = await supabase.from('family_members').select('*');
        if (familyId === 'default') {
          membersData = fallbackMems;
        } else {
          membersData = fallbackMems ? fallbackMems.filter((m: any) => m.family_id === familyId) : [];
        }
      }
    } catch {
      if (familyId === 'default') {
        const { data: fallbackMems } = await supabase.from('family_members').select('*');
        membersData = fallbackMems;
      }
    }

    // 3. Family Invites
    let invitesData: any[] | null = null;
    try {
      const { data: invs, error } = await supabase
        .from('family_invites')
        .select('*')
        .or(`family_id.eq.${familyId}${familyId === 'default' ? ',family_id.is.null' : ''}`);
      if (!error && invs) {
        invitesData = invs;
      } else {
        const { data: fallbackInvs } = await supabase.from('family_invites').select('*');
        if (familyId === 'default') {
          invitesData = fallbackInvs;
        } else {
          invitesData = fallbackInvs ? fallbackInvs.filter((i: any) => i.family_id === familyId) : [];
        }
      }
    } catch {
      if (familyId === 'default') {
        const { data: fallbackInvs } = await supabase.from('family_invites').select('*');
        invitesData = fallbackInvs;
      }
    }

    // 4. Activities
    let activitiesData: any[] | null = null;
    try {
      const { data: acts, error } = await supabase
        .from('activities')
        .select('*')
        .or(`family_id.eq.${familyId}${familyId === 'default' ? ',family_id.is.null' : ''}`)
        .order('timestamp', { ascending: false });
      if (!error && acts) {
        activitiesData = acts;
      } else {
        const { data: fallbackActs } = await supabase.from('activities').select('*').order('timestamp', { ascending: false });
        if (familyId === 'default') {
          activitiesData = fallbackActs;
        } else {
          activitiesData = fallbackActs ? fallbackActs.filter((a: any) => a.family_id === familyId) : [];
        }
      }
    } catch {
      if (familyId === 'default') {
        const { data: fallbackActs } = await supabase.from('activities').select('*').order('timestamp', { ascending: false });
        activitiesData = fallbackActs;
      }
    }

    // 5. Milk Bottles
    let bottlesData: any[] | null = null;
    try {
      const { data: bts, error } = await supabase
        .from('milk_bottles')
        .select('*')
        .or(`family_id.eq.${familyId}${familyId === 'default' ? ',family_id.is.null' : ''}`);
      if (!error && bts) {
        bottlesData = bts;
      } else {
        const { data: fallbackBts } = await supabase.from('milk_bottles').select('*');
        if (familyId === 'default') {
          bottlesData = fallbackBts;
        } else {
          bottlesData = fallbackBts ? fallbackBts.filter((b: any) => b.family_id === familyId) : [];
        }
      }
    } catch {
      if (familyId === 'default') {
        const { data: fallbackBts } = await supabase.from('milk_bottles').select('*');
        bottlesData = fallbackBts;
      }
    }

    // 6. Milestones
    let milestonesData: any[] | null = null;
    try {
      const { data: mls, error } = await supabase
        .from('milestones')
        .select('*')
        .or(`family_id.eq.${familyId}${familyId === 'default' ? ',family_id.is.null' : ''}`);
      if (!error && mls) {
        milestonesData = mls;
      } else {
        const { data: fallbackMls } = await supabase.from('milestones').select('*');
        if (familyId === 'default') {
          milestonesData = fallbackMls;
        } else {
          milestonesData = fallbackMls ? fallbackMls.filter((m: any) => m.family_id === familyId) : [];
        }
      }
    } catch {
      if (familyId === 'default') {
        const { data: fallbackMls } = await supabase.from('milestones').select('*');
        milestonesData = fallbackMls;
      }
    }

    return {
      profile: profileData
        ? {
            name: profileData.name || '',
            fullName: profileData.full_name || profileData.name || '',
            birthDate: profileData.birth_date || '',
            weight: Number(profileData.weight) || 0,
            height: Number(profileData.height) || 0,
            photoUrl: profileData.photo_url || '',
            ageLabel: profileData.birth_date ? calculateExactAge(profileData.birth_date) : '',
            familyId,
          }
        : null,

      familyMembers: membersData
        ? membersData.map((m: any) => ({
            id: m.id,
            userName: m.user_name,
            email: m.email,
            role: m.role,
            isAdmin: m.is_admin,
            status: m.status,
            joinedAt: m.joined_at,
            avatarBg: m.avatar_bg,
            familyId: m.family_id || familyId,
          }))
        : null,

      familyInvites: invitesData
        ? invitesData.map((i: any) => ({
            id: i.id,
            email: i.email,
            role: i.role,
            code: i.code,
            createdAt: i.created_at,
            invitedBy: i.invited_by,
            familyId: i.family_id || familyId,
          }))
        : null,

      activities: activitiesData
        ? activitiesData.map((a: any) => ({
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
            familyId: a.family_id || familyId,
          }))
        : null,

      milkBottles: bottlesData
        ? bottlesData.map((b: any) => ({
            id: b.id,
            name: b.name || undefined,
            milkType: b.milk_type || 'materno',
            volumeMl: Number(b.volume_ml) || 120,
            location: b.location || 'geladeira',
            dateLabel: b.date_label || '',
            timestamp: Number(b.timestamp) || Date.now(),
            familyId: b.family_id || familyId,
          }))
        : null,

      milestones: milestonesData
        ? milestonesData.map((m: any) => ({
            id: m.id,
            title: m.title,
            statusText: m.status_text || 'Pendente',
            completed: m.completed || false,
            expectedMonth: Number(m.expected_month) || 1,
            familyId: m.family_id || familyId,
          }))
        : null,
    };
  } catch (err) {
    console.error('Error fetching data from Supabase:', err);
    return null;
  }
}

// Fetch invite code across all family invites
export async function fetchInviteByCodeFromSupabase(code: string): Promise<FamilyInvite | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const cleanCode = code.trim().toUpperCase();
    const { data } = await supabase
      .from('family_invites')
      .select('*')
      .ilike('code', cleanCode)
      .maybeSingle();

    if (data) {
      return {
        id: data.id,
        email: data.email,
        role: data.role,
        code: data.code,
        createdAt: data.created_at,
        invitedBy: data.invited_by,
        familyId: data.family_id || 'default',
      };
    }
  } catch (err) {
    console.warn('Error fetching invite by code from Supabase:', err);
  }
  return null;
}

// Sync Baby Profile
export async function syncBabyProfileToSupabase(profile: BabyProfile, familyId: string = 'default') {
  const supabase = getSupabase();
  if (!supabase) return;

  try {
    const { error } = await supabase.from('baby_profiles').upsert(
      {
        id: familyId,
        family_id: familyId,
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
export async function syncActivitiesToSupabase(activities: ActivityItem[], familyId: string = 'default') {
  const supabase = getSupabase();
  if (!supabase) return;

  try {
    if (activities.length === 0) return;

    const formatted = activities.map((a) => ({
      id: a.id,
      family_id: familyId,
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
export async function syncMilkBottlesToSupabase(bottles: MilkBottle[], familyId: string = 'default') {
  const supabase = getSupabase();
  if (!supabase) return;

  try {
    if (bottles.length === 0) return;

    const formatted = bottles.map((b) => ({
      id: b.id,
      family_id: familyId,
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
export async function syncMilestonesToSupabase(milestones: Milestone[], familyId: string = 'default') {
  const supabase = getSupabase();
  if (!supabase) return;

  try {
    if (milestones.length === 0) return;

    const formatted = milestones.map((m) => ({
      id: m.id,
      family_id: familyId,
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
export async function syncFamilyMembersToSupabase(members: FamilyMember[], familyId: string = 'default') {
  const supabase = getSupabase();
  if (!supabase) return;

  try {
    if (members.length === 0) return;

    const formatted = members.map((m) => ({
      id: m.id,
      family_id: familyId,
      user_name: m.userName,
      email: m.email,
      role: m.role,
      is_admin: m.isAdmin,
      status: m.status,
      joined_at: m.joinedAt,
      avatar_bg: m.avatarBg,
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
export async function syncFamilyInvitesToSupabase(invites: FamilyInvite[], familyId: string = 'default') {
  const supabase = getSupabase();
  if (!supabase) return;

  try {
    if (invites.length === 0) return;

    const formatted = invites.map((i) => ({
      id: i.id,
      family_id: familyId,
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
