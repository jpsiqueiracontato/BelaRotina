'use client';

import React, { useState, useEffect } from 'react';
import {
  ActivityItem,
  BabyProfile,
  DailyStats,
  Milestone,
  MilkBottle,
  TabType,
  UserProfile,
} from '@/lib/types';
import {
  INITIAL_ACTIVITIES,
  INITIAL_MILESTONES,
  INITIAL_MILK_BOTTLES,
  INITIAL_PROFILE,
  INITIAL_STATS,
  INITIAL_USER_PROFILE,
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
  isSupabaseConfigured,
  loadAppDataFromSupabase,
  syncActivitiesToSupabase,
  syncBabyProfileToSupabase,
  syncFamilyInvitesToSupabase,
  syncFamilyMembersToSupabase,
  syncMilkBottlesToSupabase,
  syncMilestonesToSupabase,
} from '@/lib/supabase-sync';
import { FamilyInvite, FamilyMember } from '@/lib/types';
import { INITIAL_FAMILY_INVITES, INITIAL_FAMILY_MEMBERS, REGISTERED_OTHER_BABIES } from '@/lib/initial-data';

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
        // Restore from localStorage first for fast UI render
        const savedProfile = localStorage.getItem('bela_rotina_profile');
        if (savedProfile) {
          const parsed: BabyProfile = JSON.parse(savedProfile);
          parsed.ageLabel = calculateExactAge(parsed.birthDate);
          setProfile(parsed);
        }

        const savedUserProfile = localStorage.getItem('bela_rotina_user_profile');
        if (savedUserProfile) {
          setUserProfile(JSON.parse(savedUserProfile));
        }

        const savedAuth = localStorage.getItem('bela_rotina_is_authenticated');
        if (savedAuth !== null) {
          setIsAuthenticated(JSON.parse(savedAuth));
        } else {
          setIsAuthenticated(false);
        }

        const savedActivities = localStorage.getItem('bela_rotina_activities');
        if (savedActivities) setActivities(JSON.parse(savedActivities));

        const savedMilk = localStorage.getItem('bela_rotina_milk');
        if (savedMilk) setMilkBottles(JSON.parse(savedMilk));

        const savedMilestones = localStorage.getItem('bela_rotina_milestones');
        if (savedMilestones) setMilestones(JSON.parse(savedMilestones));

        const savedMembers = localStorage.getItem('bela_rotina_family_members');
        if (savedMembers) setFamilyMembers(JSON.parse(savedMembers));

        const savedInvites = localStorage.getItem('bela_rotina_family_invites');
        if (savedInvites) setFamilyInvites(JSON.parse(savedInvites));

        // Attempt Supabase fetch if credentials exist
        if (isSupabaseConfigured()) {
          const supabaseData = await loadAppDataFromSupabase();
          if (supabaseData) {
            if (supabaseData.profile) setProfile((prev) => ({ ...prev, ...supabaseData.profile! }));
            if (supabaseData.familyMembers) setFamilyMembers(supabaseData.familyMembers);
            if (supabaseData.familyInvites) setFamilyInvites(supabaseData.familyInvites);
            if (supabaseData.activities) setActivities(supabaseData.activities);
            if (supabaseData.milkBottles) setMilkBottles(supabaseData.milkBottles);
            if (supabaseData.milestones) setMilestones(supabaseData.milestones);
          }
        }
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
    try {
      localStorage.setItem('bela_rotina_profile', JSON.stringify(profile));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      syncBabyProfileToSupabase(profile);
    }
  }, [profile, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('bela_rotina_user_profile', JSON.stringify(userProfile));
    } catch (e) {}
  }, [userProfile, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('bela_rotina_activities', JSON.stringify(activities));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      syncActivitiesToSupabase(activities);
    }
  }, [activities, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('bela_rotina_milk', JSON.stringify(milkBottles));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      syncMilkBottlesToSupabase(milkBottles);
    }
  }, [milkBottles, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('bela_rotina_milestones', JSON.stringify(milestones));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      syncMilestonesToSupabase(milestones);
    }
  }, [milestones, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('bela_rotina_family_members', JSON.stringify(familyMembers));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      syncFamilyMembersToSupabase(familyMembers);
    }
  }, [familyMembers, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('bela_rotina_family_invites', JSON.stringify(familyInvites));
    } catch (e) {}
    if (isSupabaseConfigured()) {
      syncFamilyInvitesToSupabase(familyInvites);
    }
  }, [familyInvites, isLoaded]);

  const handleManualSupabaseSync = async () => {
    if (!isSupabaseConfigured()) return;
    await Promise.all([
      syncBabyProfileToSupabase(profile),
      syncActivitiesToSupabase(activities),
      syncMilkBottlesToSupabase(milkBottles),
      syncMilestonesToSupabase(milestones),
      syncFamilyMembersToSupabase(familyMembers),
      syncFamilyInvitesToSupabase(familyInvites),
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
    setActivities((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
  };

  const handleFinishActivity = (id: string, updates: Partial<ActivityItem>) => {
    setActivities((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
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

    const code = `CONVITE-${role.toUpperCase().replace('/', '')}-${Math.floor(100 + Math.random() * 900)}`;
    const newInvite: FamilyInvite = {
      id: 'inv_' + Date.now(),
      email,
      role,
      code,
      createdAt: new Date().toLocaleDateString('pt-BR'),
      invitedBy: userProfile.userName || 'Mãe',
    };

    setFamilyInvites((prev) => [newInvite, ...prev]);
    return newInvite;
  };

  const handleAcceptInviteCode = (
    code: string,
    name: string,
    password?: string
  ): boolean => {
    const foundInvite = familyInvites.find(
      (inv) => inv.code.trim().toLowerCase() === code.trim().toLowerCase()
    );

    if (!foundInvite) return false;

    // Create member
    const colors = ['bg-indigo-600', 'bg-rose-500', 'bg-emerald-600', 'bg-amber-600', 'bg-purple-600'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newMember: FamilyMember = {
      id: 'fm_' + Date.now(),
      userName: name || foundInvite.role,
      email: foundInvite.email,
      role: foundInvite.role,
      isAdmin: false,
      status: 'ativo',
      joinedAt: new Date().toLocaleDateString('pt-BR'),
      avatarBg: randomColor,
    };

    setFamilyMembers((prev) => [...prev, newMember]);
    setFamilyInvites((prev) => prev.filter((i) => i.id !== foundInvite.id));

    // Set user profile for logged in user
    setUserProfile({
      userName: name || foundInvite.role,
      email: foundInvite.email,
      role: foundInvite.role,
      password: password || '123456',
      isAdmin: false,
    });

    return true;
  };

  const handleDeleteFamilyMember = (id: string) => {
    setFamilyMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const handleDeleteInvite = (id: string) => {
    setFamilyInvites((prev) => prev.filter((i) => i.id !== id));
  };

  const handleSimulateAcceptInvite = (invite: FamilyInvite) => {
    handleAcceptInviteCode(invite.code, invite.role, '123456');
    setIsAuthenticated(true);
    try {
      localStorage.setItem('bela_rotina_is_authenticated', 'true');
    } catch (e) {}
  };

  // Auth Handlers
  const handleLogin = (
    email: string,
    userName?: string,
    role?: 'Mãe' | 'Pai' | 'Avó/Avô' | 'Babá' | 'Outro Tutor',
    isNewAccount?: boolean
  ) => {
    setIsAuthenticated(true);

    if (isNewAccount) {
      const cleanEmail = email.trim().toLowerCase();
      const newRole = role || 'Mãe';
      const newUserName = userName || 'Tutor';

      const emptyProfile: BabyProfile = {
        name: '',
        fullName: '',
        ageLabel: 'Informe a data de nascimento',
        birthDate: '',
        weight: 0,
        height: 0,
        photoUrl: '',
      };

      const newFamilyMember: FamilyMember = {
        id: 'fm_' + Date.now(),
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
      }));

      setProfile(emptyProfile);
      setActivities([]);
      setMilkBottles([]);
      setMilestones(cleanMilestones);
      setFamilyMembers([newFamilyMember]);
      setFamilyInvites([]);

      setUserProfile({
        userName: newUserName,
        email: cleanEmail,
        role: newRole,
        isAdmin: true,
      });

      try {
        localStorage.setItem('bela_rotina_profile', JSON.stringify(emptyProfile));
        localStorage.setItem('bela_rotina_activities', JSON.stringify([]));
        localStorage.setItem('bela_rotina_milk', JSON.stringify([]));
        localStorage.setItem('bela_rotina_milestones', JSON.stringify(cleanMilestones));
        localStorage.setItem('bela_rotina_family_members', JSON.stringify([newFamilyMember]));
        localStorage.setItem('bela_rotina_family_invites', JSON.stringify([]));
      } catch (e) {}

      if (isSupabaseConfigured()) {
        syncBabyProfileToSupabase(emptyProfile);
        syncActivitiesToSupabase([]);
        syncMilkBottlesToSupabase([]);
        syncMilestonesToSupabase(cleanMilestones);
        syncFamilyMembersToSupabase([newFamilyMember]);
        syncFamilyInvitesToSupabase([]);
      }
    } else {
      // Check if this email matches an existing family member
      const existingMember = familyMembers.find(
        (m) => m.email.toLowerCase() === email.toLowerCase()
      );

      if (existingMember) {
        setUserProfile({
          userName: existingMember.userName,
          email: existingMember.email,
          role: existingMember.role,
          isAdmin: existingMember.isAdmin,
        });
      } else {
        setUserProfile((prev) => ({
          ...prev,
          email,
          ...(userName ? { userName } : {}),
          ...(role ? { role } : {}),
        }));
      }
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
        onSaveUserProfile={(updated) => setUserProfile(updated)}
        initialTab={settingsInitialTab}
      />

      <NotificationModal
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
      />
    </div>
  );
}
