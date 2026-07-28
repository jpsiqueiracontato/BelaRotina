'use client';

import React, { useState, useEffect } from 'react';
import {
  ActivityItem,
  BabyProfile,
  DailyStats,
  FamilyInvite,
  FamilyMember,
  Milestone,
  MilkBottle,
  TabType,
  UserProfile,
} from '@/lib/types';
import {
  INITIAL_ACTIVITIES,
  INITIAL_FAMILY_INVITES,
  INITIAL_FAMILY_MEMBERS,
  INITIAL_MILESTONES,
  INITIAL_MILK_BOTTLES,
  INITIAL_PROFILE,
  INITIAL_STATS,
  INITIAL_USER_PROFILE,
  REGISTERED_OTHER_BABIES,
} from '@/lib/initial-data';
import { calculateExactAge } from '@/lib/utils';
import { TopAppBar } from '@/components/TopAppBar';
import { BottomNavBar } from '@/components/BottomNavBar';
import { InicioView } from '@/components/views/InicioView';
import { AgendaView } from '@/components/views/AgendaView';
import { BabaView } from '@/components/views/BabaView';
import { EstoqueView } from '@/components/views/EstoqueView';
import { DadosView } from '@/components/views/DadosView';
import { PerfilView } from '@/components/views/PerfilView';
import { AddActivityModal } from '@/components/modals/AddActivityModal';
import { FinishActiveModal } from '@/components/modals/FinishActiveModal';
import { AddMilkBottleModal } from '@/components/modals/AddMilkBottleModal';
import { AddMilestoneModal } from '@/components/modals/AddMilestoneModal';
import { SettingsModal } from '@/components/modals/SettingsModal';
import { NotificationModal } from '@/components/modals/NotificationModal';
import { EditActivityModal } from '@/components/modals/EditActivityModal';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { ChangeAuthModal } from '@/components/modals/ChangeAuthModal';
import { InviteTutorModal } from '@/components/modals/InviteTutorModal';
import { SupabaseModal } from '@/components/modals/SupabaseModal';
import {
  deleteActivityFromSupabase,
  deleteFamilyInviteFromSupabase,
  deleteFamilyMemberFromSupabase,
  deleteMilkBottleFromSupabase,
  fetchInviteByCodeFromSupabase,
  findFamilyIdInSupabase,
  getFamilyId,
  isSupabaseConfigured,
  loadAppDataFromSupabase,
  saveUserFamilyMapping,
  syncActivitiesToSupabase,
  syncBabyProfileToSupabase,
  syncFamilyInvitesToSupabase,
  syncFamilyMembersToSupabase,
  syncMilkBottlesToSupabase,
  syncMilestonesToSupabase,
} from '@/lib/supabase-sync';

const generate10DigitCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 10; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const ensureUserInMembersList = (
  currUser: UserProfile,
  members: FamilyMember[]
): FamilyMember[] => {
  if (!currUser.email) return members;
  const cleanEmail = currUser.email.toLowerCase();

  const userRole = currUser.role;
  const rawName = currUser.userName || cleanEmail.split('@')[0];
  const formattedName = rawName.charAt(0).toUpperCase() + rawName.slice(1);

  const existsIndex = members.findIndex(
    (m) =>
      m.email.toLowerCase() === cleanEmail ||
      (members.length === 1 && (m.email === '' || m.email === 'mariana@exemplo.com'))
  );

  if (existsIndex === -1) {
    const finalRole = userRole || 'Mãe';
    const newMember: FamilyMember = {
      id: 'fm_' + cleanEmail.replace(/[^a-zA-Z0-9]/g, '_'),
      userName: formattedName,
      email: cleanEmail,
      role: finalRole,
      isAdmin: currUser.isAdmin ?? true,
      status: 'ativo',
      joinedAt: new Date().toLocaleDateString('pt-BR'),
      avatarBg: finalRole === 'Pai' ? 'bg-blue-600' : 'bg-indigo-600',
    };
    return [newMember, ...members];
  } else {
    return members.map((m, idx) => {
      if (idx === existsIndex) {
        const finalRole = userRole || m.role || 'Mãe';
        const finalName = currUser.userName || m.userName || formattedName;
        return {
          ...m,
          userName: finalName,
          email: cleanEmail,
          role: finalRole,
          avatarBg: finalRole === 'Pai' ? 'bg-blue-600' : (m.avatarBg || 'bg-indigo-600'),
        };
      }
      return m;
    });
  }
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('inicio');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isChangeAuthOpen, setIsChangeAuthOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);

  // App State with LocalStorage sync
  const [profile, setProfile] = useState<BabyProfile>(() => {
    // Ensure ageLabel is synchronized with birthDate accurately
    const exactAge = calculateExactAge(INITIAL_PROFILE.birthDate);
    return { ...INITIAL_PROFILE, ageLabel: exactAge };
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);

  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(INITIAL_FAMILY_MEMBERS);
  const [familyInvites, setFamilyInvites] = useState<FamilyInvite[]>(INITIAL_FAMILY_INVITES);

  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [milkBottles, setMilkBottles] = useState<MilkBottle[]>(INITIAL_MILK_BOTTLES);
  const [milestones, setMilestones] = useState<Milestone[]>(INITIAL_MILESTONES);
  const [stats] = useState<DailyStats>(INITIAL_STATS);
  const [isLoaded, setIsLoaded] = useState(false);

  // Modals state
  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);
  const [addActivityType, setAddActivityType] = useState<ActivityItem['type']>('mamada');
  const [hideTypeSelector, setHideTypeSelector] = useState(false);
  const [finishActiveItem, setFinishActiveItem] = useState<ActivityItem | null>(null);
  const [isFinishActiveOpen, setIsFinishActiveOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ActivityItem | null>(null);
  const [isEditActivityOpen, setIsEditActivityOpen] = useState(false);
  const [isAddMilkOpen, setIsAddMilkOpen] = useState(false);
  const [isAddMilestoneOpen, setIsAddMilestoneOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState<'baby' | 'user'>('baby');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Load state from localStorage / Supabase on client mount
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const savedUserProfile = localStorage.getItem('bela_rotina_user_profile');
        let activeUser: UserProfile = savedUserProfile ? JSON.parse(savedUserProfile) : INITIAL_USER_PROFILE;

        const savedAuth = localStorage.getItem('bela_rotina_is_authenticated');
        if (savedAuth !== null) {
          setIsAuthenticated(JSON.parse(savedAuth));
        } else {
          setIsAuthenticated(false);
        }

        // Verify if Supabase has a designated familyId for activeUser's email
        if (isSupabaseConfigured() && activeUser.email) {
          const dbFam = await findFamilyIdInSupabase(activeUser.email);
          if (dbFam?.familyId) {
            activeUser = {
              ...activeUser,
              familyId: dbFam.familyId,
              role: (dbFam.role as any) || activeUser.role,
              userName: dbFam.userName || activeUser.userName,
            };
          }
        }

        const familyId = getFamilyId(activeUser);
        if (activeUser.email) {
          saveUserFamilyMapping(activeUser.email, familyId);
        }

        // Restore from localStorage first for fast UI render
        const savedProfile = localStorage.getItem(`bela_rotina_profile_${familyId}`) || (familyId === 'default' ? localStorage.getItem('bela_rotina_profile') : null);
        if (savedProfile) {
          const parsed: BabyProfile = JSON.parse(savedProfile);
          parsed.ageLabel = calculateExactAge(parsed.birthDate);
          setProfile(parsed);
        }

        setUserProfile(activeUser);

        const savedActivities = localStorage.getItem(`bela_rotina_activities_${familyId}`) || (familyId === 'default' ? localStorage.getItem('bela_rotina_activities') : null);
        if (savedActivities) setActivities(JSON.parse(savedActivities));

        const savedMilk = localStorage.getItem(`bela_rotina_milk_${familyId}`) || (familyId === 'default' ? localStorage.getItem('bela_rotina_milk') : null);
        if (savedMilk) setMilkBottles(JSON.parse(savedMilk));

        const savedMilestones = localStorage.getItem(`bela_rotina_milestones_${familyId}`) || (familyId === 'default' ? localStorage.getItem('bela_rotina_milestones') : null);
        if (savedMilestones) setMilestones(JSON.parse(savedMilestones));

        const savedMembers = localStorage.getItem(`bela_rotina_family_members_${familyId}`) || (familyId === 'default' ? localStorage.getItem('bela_rotina_family_members') : null);
        let loadedMembers: FamilyMember[] = savedMembers ? JSON.parse(savedMembers) : INITIAL_FAMILY_MEMBERS;

        const savedInvites = localStorage.getItem(`bela_rotina_family_invites_${familyId}`) || (familyId === 'default' ? localStorage.getItem('bela_rotina_family_invites') : null);
        if (savedInvites) setFamilyInvites(JSON.parse(savedInvites));

        // Attempt Supabase fetch if credentials exist
        if (isSupabaseConfigured()) {
          const supabaseData = await loadAppDataFromSupabase(familyId);
          if (supabaseData) {
            if (supabaseData.profile) setProfile((prev) => ({ ...prev, ...supabaseData.profile! }));
            if (supabaseData.familyMembers && supabaseData.familyMembers.length > 0) {
              loadedMembers = supabaseData.familyMembers;
            }
            if (supabaseData.familyInvites) setFamilyInvites(supabaseData.familyInvites);
            if (supabaseData.activities) setActivities(supabaseData.activities);
            if (supabaseData.milkBottles) setMilkBottles(supabaseData.milkBottles);
            if (supabaseData.milestones) setMilestones(supabaseData.milestones);
          }
        }

        // If loadedMembers has a member record for activeUser.email, sync activeUser.role and activeUser.userName with it
        if (activeUser.email) {
          const activeEmailClean = activeUser.email.toLowerCase();
          const matchMem = loadedMembers.find(
            (m) => m.email.toLowerCase() === activeEmailClean
          );
          if (matchMem) {
            if (matchMem.role && matchMem.role !== activeUser.role) {
              activeUser = { ...activeUser, role: matchMem.role };
            }
            if (matchMem.userName && matchMem.userName !== activeUser.userName) {
              activeUser = { ...activeUser, userName: matchMem.userName };
            }
            setUserProfile(activeUser);
            try {
              localStorage.setItem('bela_rotina_user_profile', JSON.stringify(activeUser));
            } catch (e) {}
          }
        }

        const finalMembers = ensureUserInMembersList(activeUser, loadedMembers);
        setFamilyMembers(finalMembers);
      } catch (e) {
        console.error('Error restoring data', e);
      } finally {
        setIsLoaded(true);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Save changes to localStorage & Supabase after initial client load
  useEffect(() => {
    if (!isLoaded) return;
    const familyId = getFamilyId(userProfile);
    try {
      localStorage.setItem(`bela_rotina_profile_${familyId}`, JSON.stringify(profile));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      syncBabyProfileToSupabase(profile, familyId);
    }
  }, [profile, userProfile, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('bela_rotina_user_profile', JSON.stringify(userProfile));
    } catch (e) {}
  }, [userProfile, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    const familyId = getFamilyId(userProfile);
    try {
      localStorage.setItem(`bela_rotina_activities_${familyId}`, JSON.stringify(activities));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      syncActivitiesToSupabase(activities, familyId);
    }
  }, [activities, userProfile, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    const familyId = getFamilyId(userProfile);
    try {
      localStorage.setItem(`bela_rotina_milk_${familyId}`, JSON.stringify(milkBottles));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      syncMilkBottlesToSupabase(milkBottles, familyId);
    }
  }, [milkBottles, userProfile, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    const familyId = getFamilyId(userProfile);
    try {
      localStorage.setItem(`bela_rotina_milestones_${familyId}`, JSON.stringify(milestones));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      syncMilestonesToSupabase(milestones, familyId);
    }
  }, [milestones, userProfile, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    const familyId = getFamilyId(userProfile);
    try {
      localStorage.setItem(`bela_rotina_family_members_${familyId}`, JSON.stringify(familyMembers));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      syncFamilyMembersToSupabase(familyMembers, familyId);
    }
  }, [familyMembers, userProfile, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    const familyId = getFamilyId(userProfile);
    try {
      localStorage.setItem(`bela_rotina_family_invites_${familyId}`, JSON.stringify(familyInvites));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      syncFamilyInvitesToSupabase(familyInvites, familyId);
    }
  }, [familyInvites, userProfile, isLoaded]);

  // Real-time background sync with Supabase for multi-tutor mirror view (polls every 4s)
  useEffect(() => {
    if (!isLoaded || !isAuthenticated || !isSupabaseConfigured()) return;
    const familyId = getFamilyId(userProfile);

    const syncInterval = setInterval(async () => {
      try {
        const supabaseData = await loadAppDataFromSupabase(familyId);
        if (supabaseData) {
          if (supabaseData.profile) {
            setProfile((prev) => {
              const merged = { ...prev, ...supabaseData.profile! };
              merged.ageLabel = calculateExactAge(merged.birthDate);
              return JSON.stringify(prev) !== JSON.stringify(merged) ? merged : prev;
            });
          }
          if (supabaseData.familyMembers && supabaseData.familyMembers.length > 0) {
            const synced = ensureUserInMembersList(userProfile, supabaseData.familyMembers);
            setFamilyMembers((prev) => JSON.stringify(prev) !== JSON.stringify(synced) ? synced : prev);
          }
          if (supabaseData.familyInvites) {
            setFamilyInvites((prev) => JSON.stringify(prev) !== JSON.stringify(supabaseData.familyInvites) ? supabaseData.familyInvites! : prev);
          }
          if (supabaseData.activities) {
            setActivities((prev) => JSON.stringify(prev) !== JSON.stringify(supabaseData.activities) ? supabaseData.activities! : prev);
          }
          if (supabaseData.milkBottles) {
            setMilkBottles((prev) => JSON.stringify(prev) !== JSON.stringify(supabaseData.milkBottles) ? supabaseData.milkBottles! : prev);
          }
          if (supabaseData.milestones) {
            setMilestones((prev) => JSON.stringify(prev) !== JSON.stringify(supabaseData.milestones) ? supabaseData.milestones! : prev);
          }
        }
      } catch (err) {
        console.warn('Real-time sync error:', err);
      }
    }, 4000);

    return () => clearInterval(syncInterval);
  }, [isLoaded, isAuthenticated, userProfile]);

  const handleManualSupabaseSync = async () => {
    if (!isSupabaseConfigured()) return;
    const familyId = getFamilyId(userProfile);
    await Promise.all([
      syncBabyProfileToSupabase(profile, familyId),
      syncActivitiesToSupabase(activities, familyId),
      syncMilkBottlesToSupabase(milkBottles, familyId),
      syncMilestonesToSupabase(milestones, familyId),
      syncFamilyMembersToSupabase(familyMembers, familyId),
      syncFamilyInvitesToSupabase(familyInvites, familyId),
    ]);
  };

  // Handlers
  const handleAddActivity = (newAct: Omit<ActivityItem, 'id' | 'timestamp'>) => {
    const item: ActivityItem = {
      ...newAct,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };
    setActivities((prev) => [item, ...prev]);
  };

  const handleDeleteActivity = (id: string) => {
    setActivities((prev) => prev.filter((a) => a.id !== id));
    if (isSupabaseConfigured()) {
      deleteActivityFromSupabase(id);
    }
  };

  const handleAddMilkBottle = (newBottle: Omit<MilkBottle, 'id' | 'timestamp'>) => {
    const bottle: MilkBottle = {
      ...newBottle,
      id: 'm_' + Date.now(),
      timestamp: Date.now(),
    };
    setMilkBottles((prev) => [bottle, ...prev]);
  };

  const handleDeleteMilkBottle = (id: string) => {
    setMilkBottles((prev) => prev.filter((b) => b.id !== id));
    if (isSupabaseConfigured()) {
      deleteMilkBottleFromSupabase(id);
    }
  };

  const handleUpdateMilkBottle = (id: string, updates: Partial<MilkBottle>) => {
    setMilkBottles((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
    );
  };

  const handleToggleMilestone = (id: string) => {
    setMilestones((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              completed: !m.completed,
              statusText: !m.completed ? 'Alcançado recentemente' : 'Pendente',
            }
          : m
      )
    );
  };

  const handleAddMilestone = (newMs: Omit<Milestone, 'id'>) => {
    const ms: Milestone = {
      ...newMs,
      id: 'ms_' + Date.now(),
    };
    setMilestones((prev) => [...prev, ms]);
  };

  const handleOpenAddModal = (type?: ActivityItem['type'], hideSelector = false) => {
    setAddActivityType(type || 'mamada');
    setHideTypeSelector(hideSelector);
    setIsAddActivityOpen(true);
  };

  const handleOpenFinishModal = (activity: ActivityItem) => {
    setFinishActiveItem(activity);
    setIsFinishActiveOpen(true);
  };

  const handleOpenEditActivity = (activity: ActivityItem) => {
    setEditingActivity(activity);
    setIsEditActivityOpen(true);
  };

  const handleSaveEditedActivity = (id: string, updates: Partial<ActivityItem>) => {
    setActivities((prev) => {
      const updated = prev.map((a) => (a.id === id ? { ...a, ...updates } : a));
      if (isSupabaseConfigured()) {
        const familyId = getFamilyId(userProfile);
        syncActivitiesToSupabase(updated, familyId);
      }
      return updated;
    });
  };

  const handleFinishActivity = (id: string, updates: Partial<ActivityItem>) => {
    setActivities((prev) => {
      const updated = prev.map((a) => (a.id === id ? { ...a, ...updates } : a));
      if (isSupabaseConfigured()) {
        const familyId = getFamilyId(userProfile);
        syncActivitiesToSupabase(updated, familyId);
      }
      return updated;
    });
  };

  // Family Management Handlers
  const handleSendInvite = (
    email: string,
    role: 'Mãe' | 'Pai' | 'Avó/Avô' | 'Babá' | 'Outro Tutor'
  ): FamilyInvite => {
    const cleanEmail = email.trim().toLowerCase();

    // 1. Check if email already belongs to another registered baby account
    const registeredConflict = REGISTERED_OTHER_BABIES.find(
      (acc) => acc.email.toLowerCase() === cleanEmail
    );

    if (registeredConflict) {
      throw new Error(
        `O e-mail "${email}" já possui uma conta ativa para o Bebê ${registeredConflict.babyName}. Não é possível associar o mesmo e-mail a duas famílias para evitar sobreposição dos registros.`
      );
    }

    // 2. Check if email is already a member of the current family
    const existingMember = familyMembers.find(
      (m) => m.email.toLowerCase() === cleanEmail
    );
    if (existingMember) {
      throw new Error(
        `O e-mail "${email}" já é um integrante ativo desta família (${existingMember.role}).`
      );
    }

    // 3. Check if email already has a pending invite
    const existingInvite = familyInvites.find(
      (i) => i.email.toLowerCase() === cleanEmail
    );
    if (existingInvite) {
      throw new Error(
        `O e-mail "${email}" já possui um convite pendente (Código: ${existingInvite.code}).`
      );
    }

    const currentFamilyId = getFamilyId(userProfile);
    const code = generate10DigitCode();
    const newInvite: FamilyInvite = {
      id: 'inv_' + Date.now(),
      familyId: currentFamilyId,
      email: cleanEmail,
      role,
      code,
      createdAt: new Date().toLocaleDateString('pt-BR'),
      invitedBy: userProfile.userName || userProfile.role || 'Mãe',
    };

    const updatedInvites = [newInvite, ...familyInvites];
    setFamilyInvites(updatedInvites);

    if (isSupabaseConfigured()) {
      syncFamilyInvitesToSupabase(updatedInvites, currentFamilyId);
    }

    return newInvite;
  };

  const handleAcceptInviteCode = async (
    code: string,
    name: string,
    password?: string,
    userEmail?: string
  ): Promise<boolean> => {
    const cleanCode = code.trim().toUpperCase();
    let foundInvite = familyInvites.find(
      (inv) => inv.code.trim().toUpperCase() === cleanCode
    );

    if (!foundInvite && isSupabaseConfigured()) {
      foundInvite = (await fetchInviteByCodeFromSupabase(cleanCode)) || undefined;
    }

    if (!foundInvite) return false;

    // Strict validation: the registering email must match the invite email
    if (userEmail && foundInvite.email.toLowerCase() !== userEmail.trim().toLowerCase()) {
      return false;
    }

    const targetFamilyId = foundInvite.familyId || 'default';
    const memberEmail = userEmail ? userEmail.trim().toLowerCase() : foundInvite.email.toLowerCase();

    saveUserFamilyMapping(memberEmail, targetFamilyId);

    // Create member
    const colors = ['bg-indigo-600', 'bg-blue-600', 'bg-rose-500', 'bg-emerald-600', 'bg-amber-600', 'bg-purple-600'];
    const randomColor = foundInvite.role === 'Pai' ? 'bg-blue-600' : colors[Math.floor(Math.random() * colors.length)];

    const newMember: FamilyMember = {
      id: 'fm_' + Date.now(),
      familyId: targetFamilyId,
      userName: name || foundInvite.role,
      email: memberEmail,
      role: foundInvite.role,
      isAdmin: false,
      status: 'ativo',
      joinedAt: new Date().toLocaleDateString('pt-BR'),
      avatarBg: randomColor,
    };

    const updatedMembers = [
      ...familyMembers.filter((m) => m.email.toLowerCase() !== memberEmail),
      newMember,
    ];
    setFamilyMembers(updatedMembers);

    const updatedInvites = familyInvites.filter((i) => i.id !== foundInvite.id);
    setFamilyInvites(updatedInvites);

    if (isSupabaseConfigured()) {
      await syncFamilyMembersToSupabase(updatedMembers, targetFamilyId);
      await deleteFamilyInviteFromSupabase(foundInvite.id);

      const supabaseData = await loadAppDataFromSupabase(targetFamilyId);
      if (supabaseData) {
        if (supabaseData.profile) setProfile(supabaseData.profile);
        if (supabaseData.activities) setActivities(supabaseData.activities);
        if (supabaseData.milkBottles) setMilkBottles(supabaseData.milkBottles);
        if (supabaseData.milestones) setMilestones(supabaseData.milestones);
        if (supabaseData.familyMembers) setFamilyMembers(supabaseData.familyMembers);
      }
    }

    // Set user profile for logged in user
    const updatedUserProfile: UserProfile = {
      userName: name || foundInvite.role,
      email: memberEmail,
      role: foundInvite.role,
      password: password || '123456',
      isAdmin: false,
      familyId: targetFamilyId,
    };

    setUserProfile(updatedUserProfile);
    try {
      localStorage.setItem('bela_rotina_user_profile', JSON.stringify(updatedUserProfile));
    } catch (e) {}

    return true;
  };

  const handleDeleteFamilyMember = (id: string) => {
    const familyId = getFamilyId(userProfile);
    const targetMember = familyMembers.find((m) => m.id === id);
    const updated = familyMembers.filter((m) => m.id !== id);
    setFamilyMembers(updated);
    try {
      localStorage.setItem(`bela_rotina_family_members_${familyId}`, JSON.stringify(updated));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      deleteFamilyMemberFromSupabase(id, targetMember?.email);
    }
  };

  const handleDeleteInvite = (id: string) => {
    const familyId = getFamilyId(userProfile);
    const updated = familyInvites.filter((i) => i.id !== id);
    setFamilyInvites(updated);
    try {
      localStorage.setItem(`bela_rotina_family_invites_${familyId}`, JSON.stringify(updated));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      deleteFamilyInviteFromSupabase(id);
    }
  };

  const handleSimulateAcceptInvite = async (invite: FamilyInvite) => {
    await handleAcceptInviteCode(invite.code, invite.role, '123456');
    setIsAuthenticated(true);
    try {
      localStorage.setItem('bela_rotina_is_authenticated', 'true');
    } catch (e) {}
  };

  // Auth Handlers
  const handleLogin = async (
    email: string,
    userName?: string,
    role?: 'Mãe' | 'Pai' | 'Avó/Avô' | 'Babá' | 'Outro Tutor',
    isNewAccount?: boolean
  ) => {
    setIsAuthenticated(true);
    const cleanEmail = email.trim().toLowerCase();

    if (isNewAccount) {
      const newRole = role || 'Mãe';
      const newUserName = userName || 'Tutor';
      const newFamilyId = 'fam_' + cleanEmail.replace(/[^a-z0-9]/g, '_');
      saveUserFamilyMapping(cleanEmail, newFamilyId);

      const emptyProfile: BabyProfile = {
        name: '',
        fullName: '',
        ageLabel: 'Informe a data de nascimento',
        birthDate: '',
        weight: 0,
        height: 0,
        photoUrl: '',
        familyId: newFamilyId,
      };

      const newFamilyMember: FamilyMember = {
        id: 'fm_' + Date.now(),
        familyId: newFamilyId,
        userName: newUserName,
        email: cleanEmail,
        role: newRole,
        isAdmin: true,
        status: 'ativo',
        joinedAt: new Date().toLocaleDateString('pt-BR'),
        avatarBg: 'bg-indigo-600',
      };

      const cleanMilestones = INITIAL_MILESTONES.map((m) => ({
        ...m,
        completed: false,
        familyId: newFamilyId,
      }));

      const newLoggedUserProfile: UserProfile = {
        userName: newUserName,
        email: cleanEmail,
        role: newRole,
        isAdmin: true,
        familyId: newFamilyId,
      };

      setUserProfile(newLoggedUserProfile);
      setProfile(emptyProfile);
      setActivities([]);
      setMilkBottles([]);
      setMilestones(cleanMilestones);
      setFamilyMembers([newFamilyMember]);
      setFamilyInvites([]);

      try {
        localStorage.setItem('bela_rotina_user_profile', JSON.stringify(newLoggedUserProfile));
        localStorage.setItem(`bela_rotina_profile_${newFamilyId}`, JSON.stringify(emptyProfile));
        localStorage.setItem(`bela_rotina_activities_${newFamilyId}`, JSON.stringify([]));
        localStorage.setItem(`bela_rotina_milk_${newFamilyId}`, JSON.stringify([]));
        localStorage.setItem(`bela_rotina_milestones_${newFamilyId}`, JSON.stringify(cleanMilestones));
        localStorage.setItem(`bela_rotina_family_members_${newFamilyId}`, JSON.stringify([newFamilyMember]));
        localStorage.setItem(`bela_rotina_family_invites_${newFamilyId}`, JSON.stringify([]));
      } catch (e) {}

      if (isSupabaseConfigured()) {
        syncBabyProfileToSupabase(emptyProfile, newFamilyId);
        syncActivitiesToSupabase([], newFamilyId);
        syncMilkBottlesToSupabase([], newFamilyId);
        syncMilestonesToSupabase(cleanMilestones, newFamilyId);
        syncFamilyMembersToSupabase([newFamilyMember], newFamilyId);
        syncFamilyInvitesToSupabase([], newFamilyId);
      }
    } else {
      let targetFamilyId = getFamilyId(null, cleanEmail);
      let foundRole: any = role;
      let foundUserName: string | undefined = userName;

      if (isSupabaseConfigured()) {
        const dbFam = await findFamilyIdInSupabase(cleanEmail);
        if (dbFam && dbFam.familyId) {
          targetFamilyId = dbFam.familyId;
          if (dbFam.role) foundRole = dbFam.role;
          if (dbFam.userName) foundUserName = dbFam.userName;

          if (dbFam.inviteCode) {
            deleteFamilyInviteFromSupabase(dbFam.inviteCode);
          }
        }
      }

      saveUserFamilyMapping(cleanEmail, targetFamilyId);

      let loadedProfile: BabyProfile | null = null;
      let loadedMembers: FamilyMember[] = [];
      let loadedInvites: FamilyInvite[] = [];
      let loadedActs: ActivityItem[] = [];
      let loadedBottles: MilkBottle[] = [];
      let loadedMls: Milestone[] = INITIAL_MILESTONES;

      try {
        const savedProf = localStorage.getItem(`bela_rotina_profile_${targetFamilyId}`) || (targetFamilyId === 'default' ? localStorage.getItem('bela_rotina_profile') : null);
        if (savedProf) loadedProfile = JSON.parse(savedProf);

        const savedMems = localStorage.getItem(`bela_rotina_family_members_${targetFamilyId}`) || (targetFamilyId === 'default' ? localStorage.getItem('bela_rotina_family_members') : null);
        if (savedMems) loadedMembers = JSON.parse(savedMems);

        const savedInvs = localStorage.getItem(`bela_rotina_family_invites_${targetFamilyId}`) || (targetFamilyId === 'default' ? localStorage.getItem('bela_rotina_family_invites') : null);
        if (savedInvs) loadedInvites = JSON.parse(savedInvs);

        const savedActs = localStorage.getItem(`bela_rotina_activities_${targetFamilyId}`) || (targetFamilyId === 'default' ? localStorage.getItem('bela_rotina_activities') : null);
        if (savedActs) loadedActs = JSON.parse(savedActs);

        const savedMilk = localStorage.getItem(`bela_rotina_milk_${targetFamilyId}`) || (targetFamilyId === 'default' ? localStorage.getItem('bela_rotina_milk') : null);
        if (savedMilk) loadedBottles = JSON.parse(savedMilk);

        const savedMls = localStorage.getItem(`bela_rotina_milestones_${targetFamilyId}`) || (targetFamilyId === 'default' ? localStorage.getItem('bela_rotina_milestones') : null);
        if (savedMls) loadedMls = JSON.parse(savedMls);
      } catch (e) {}

      if (isSupabaseConfigured()) {
        const supabaseData = await loadAppDataFromSupabase(targetFamilyId);
        if (supabaseData) {
          if (supabaseData.profile) loadedProfile = supabaseData.profile;
          if (supabaseData.familyMembers && supabaseData.familyMembers.length > 0) loadedMembers = supabaseData.familyMembers;
          if (supabaseData.familyInvites) loadedInvites = supabaseData.familyInvites;
          if (supabaseData.activities) loadedActs = supabaseData.activities;
          if (supabaseData.milkBottles) loadedBottles = supabaseData.milkBottles;
          if (supabaseData.milestones) loadedMls = supabaseData.milestones;
        }
      }

      // Check existing user profile in localStorage or loadedMembers
      let existingSavedUser: UserProfile | null = null;
      try {
        const savedUserStr = localStorage.getItem('bela_rotina_user_profile');
        if (savedUserStr) {
          const parsed = JSON.parse(savedUserStr);
          if (parsed.email && parsed.email.toLowerCase() === cleanEmail) {
            existingSavedUser = parsed;
          }
        }
      } catch (e) {}

      const existingMember = loadedMembers.find((m) => m.email.toLowerCase() === cleanEmail);

      const preservedRole = foundRole || existingMember?.role || existingSavedUser?.role || 'Mãe';
      const preservedName = foundUserName || existingMember?.userName || existingSavedUser?.userName || cleanEmail.split('@')[0];
      const formattedName = preservedName.charAt(0).toUpperCase() + preservedName.slice(1);

      const loggedUserProfile: UserProfile = {
        userName: formattedName,
        email: cleanEmail,
        role: preservedRole,
        isAdmin: true,
        familyId: targetFamilyId,
      };

      setUserProfile(loggedUserProfile);

      if (!loadedProfile) {
        loadedProfile = {
          name: '',
          fullName: '',
          ageLabel: 'Informe a data de nascimento',
          birthDate: '',
          weight: 0,
          height: 0,
          photoUrl: '',
          familyId: targetFamilyId,
        };
      } else {
        loadedProfile.ageLabel = calculateExactAge(loadedProfile.birthDate);
      }

      const finalMembers = ensureUserInMembersList(loggedUserProfile, loadedMembers);

      setProfile(loadedProfile);
      setFamilyMembers(finalMembers);
      setFamilyInvites(loadedInvites);
      setActivities(loadedActs);
      setMilkBottles(loadedBottles);
      setMilestones(loadedMls);
    }

    try {
      localStorage.setItem('bela_rotina_is_authenticated', 'true');
    } catch (e) {}
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    try {
      localStorage.setItem('bela_rotina_is_authenticated', 'false');
    } catch (e) {}
  };

  const handleChangeAuth = (newEmail?: string, newPassword?: string) => {
    setUserProfile((prev) => ({
      ...prev,
      ...(newEmail ? { email: newEmail } : {}),
      ...(newPassword ? { password: newPassword } : {}),
    }));

    if (newEmail) {
      setFamilyMembers((prev) =>
        prev.map((m) => (m.email === userProfile.email ? { ...m, email: newEmail } : m))
      );
    }
  };

  if (!isAuthenticated) {
    return (
      <AuthScreen
        onLogin={handleLogin}
        currentEmail={userProfile?.email || 'mariana@exemplo.com'}
        invites={familyInvites}
        onAcceptInviteCode={handleAcceptInviteCode}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#191c1d] flex flex-col font-sans selection:bg-primary-fixed selection:text-on-primary-fixed">
      {/* Top Header App Bar */}
      <TopAppBar
        profile={profile}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenNotifications={() => setIsNotificationOpen(true)}
      />

      {/* Main Body Canvas */}
      <main className="flex-1 flex flex-col px-container-padding">
        {activeTab === 'inicio' && (
          <InicioView
            profile={profile}
            userProfile={userProfile}
            activities={activities}
            setActiveTab={setActiveTab}
            onOpenAddModal={handleOpenAddModal}
            onOpenFinishModal={handleOpenFinishModal}
            onDeleteActivity={handleDeleteActivity}
          />
        )}

        {activeTab === 'agenda' && (
          <AgendaView
            activities={activities}
            onOpenAddModal={() => handleOpenAddModal('mamada', false)}
            onEditActivity={handleOpenEditActivity}
          />
        )}

        {activeTab === 'estoque' && (
          <EstoqueView
            milkBottles={milkBottles}
            onOpenAddMilkModal={() => setIsAddMilkOpen(true)}
            onDeleteMilkBottle={handleDeleteMilkBottle}
            onUpdateMilkBottle={handleUpdateMilkBottle}
          />
        )}

        {activeTab === 'baba' && (
          <BabaView
            profile={profile}
            userProfile={userProfile}
            activities={activities}
            onAddActivity={handleAddActivity}
          />
        )}

        {activeTab === 'dados' && <DadosView activities={activities} stats={stats} />}

        {activeTab === 'perfil' && (
          <PerfilView
            profile={profile}
            userProfile={userProfile}
            milestones={milestones}
            familyMembers={familyMembers}
            familyInvites={familyInvites}
            onToggleMilestone={handleToggleMilestone}
            onOpenAddMilestoneModal={() => setIsAddMilestoneOpen(true)}
            onOpenEditProfileModal={(tab = 'baby') => {
              setSettingsInitialTab(tab);
              setIsSettingsOpen(true);
            }}
            onOpenChangeAuthModal={() => setIsChangeAuthOpen(true)}
            onOpenInviteModal={() => setIsInviteModalOpen(true)}
            onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
            onDeleteFamilyMember={handleDeleteFamilyMember}
            onDeleteInvite={handleDeleteInvite}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Bottom Mobile Navigation Bar */}
      <BottomNavBar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Modals */}
      <SupabaseModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onManualSync={handleManualSupabaseSync}
      />
      <InviteTutorModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        onSendInvite={handleSendInvite}
        onSimulateAcceptInvite={handleSimulateAcceptInvite}
      />
      <ChangeAuthModal
        isOpen={isChangeAuthOpen}
        onClose={() => setIsChangeAuthOpen(false)}
        currentEmail={userProfile?.email || 'mariana@exemplo.com'}
        onSave={handleChangeAuth}
      />
      <AddActivityModal
        isOpen={isAddActivityOpen}
        onClose={() => setIsAddActivityOpen(false)}
        onAdd={handleAddActivity}
        initialType={addActivityType}
        hideTypeSelector={hideTypeSelector}
      />

      <FinishActiveModal
        isOpen={isFinishActiveOpen}
        activity={finishActiveItem}
        onClose={() => setIsFinishActiveOpen(false)}
        onFinish={handleFinishActivity}
      />

      <EditActivityModal
        isOpen={isEditActivityOpen}
        activity={editingActivity}
        onClose={() => setIsEditActivityOpen(false)}
        onSave={handleSaveEditedActivity}
        onDelete={handleDeleteActivity}
      />

      <AddMilkBottleModal
        isOpen={isAddMilkOpen}
        onClose={() => setIsAddMilkOpen(false)}
        onAdd={handleAddMilkBottle}
      />

      <AddMilestoneModal
        isOpen={isAddMilestoneOpen}
        onClose={() => setIsAddMilestoneOpen(false)}
        onAdd={handleAddMilestone}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        babyProfile={profile}
        userProfile={userProfile}
        onSaveBabyProfile={(updated) => setProfile(updated)}
        onSaveUserProfile={(updated) => {
          setUserProfile((prev) => {
            const next = { ...prev, ...updated };
            try {
              localStorage.setItem('bela_rotina_user_profile', JSON.stringify(next));
            } catch (e) {}
            setFamilyMembers((prevMembers) => ensureUserInMembersList(next, prevMembers));
            return next;
          });
        }}
        initialTab={settingsInitialTab}
      />

      <NotificationModal
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
      />
    </div>
  );
}
