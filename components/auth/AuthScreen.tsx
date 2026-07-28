'use client';

import React, { useState, useEffect } from 'react';
import { FamilyInvite } from '@/lib/types';
import { REGISTERED_OTHER_BABIES } from '@/lib/initial-data';
import { getSupabase } from '@/lib/supabase';

interface AuthScreenProps {
  onLogin: (
    email: string,
    userName?: string,
    role?: 'Mãe' | 'Pai' | 'Avó/Avô' | 'Babá' | 'Outro Tutor',
    isNewAccount?: boolean
  ) => void;
  currentEmail?: string;
  invites?: FamilyInvite[];
  onAcceptInviteCode?: (code: string, name: string, password?: string, email?: string) => boolean;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onLogin,
  currentEmail,
  invites = [],
  onAcceptInviteCode,
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'cadastro'>('login');
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  // Form states
  const [email, setEmail] = useState(currentEmail || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState<'Mãe' | 'Pai' | 'Avó/Avô' | 'Babá' | 'Outro Tutor'>('Mãe');
  const [forgotEmail, setForgotEmail] = useState(currentEmail || '');

  // Optional Invite Code in Cadastro
  const [inviteCodeInput, setInviteCodeInput] = useState('');

  // Messages
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Detect URL parameter ?invite=CODE -> autofill Cadastro invite code
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlInvite = params.get('invite');
      if (urlInvite) {
        const timer = setTimeout(() => {
          setActiveTab('cadastro');
          setInviteCodeInput(urlInvite.toUpperCase());
          setSuccessMessage('Código de convite detectado através do link! Complete o cadastro abaixo para acessar a família.');
        }, 0);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMessage('Por favor, informe um e-mail válido.');
      return;
    }

    if (!password.trim()) {
      setErrorMessage('Por favor, informe sua senha.');
      return;
    }

    setIsLoading(true);

    let loggedUserName: string | undefined = undefined;

    try {
      const supabase = getSupabase();
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: password.trim(),
        });

        if (error) {
          if (error.message.includes('Email not confirmed')) {
            setErrorMessage('Seu e-mail ainda não foi confirmado no Supabase. Verifique sua caixa de entrada/spam.');
            setIsLoading(false);
            return;
          } else if (error.message.includes('Invalid login credentials')) {
            setErrorMessage('E-mail ou senha incorretos.');
            setIsLoading(false);
            return;
          } else {
            console.warn('Supabase Auth warning:', error.message);
          }
        } else if (data?.user?.user_metadata?.user_name) {
          loggedUserName = data.user.user_metadata.user_name;
        }
      }
    } catch (err: unknown) {
      console.warn('Supabase login catch error:', err);
    } finally {
      setIsLoading(false);
    }

    // Success login
    onLogin(cleanEmail, loggedUserName);
  };

  const handleCadastroSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMessage('Por favor, insira um e-mail válido.');
      return;
    }

    if (!password || password.length < 4) {
      setErrorMessage('A senha deve ter pelo menos 4 caracteres.');
      return;
    }

    if (confirmPassword && password !== confirmPassword) {
      setErrorMessage('As senhas digitadas não coincidem.');
      return;
    }

    // Check if email already belongs to another baby account
    const registeredConflict = REGISTERED_OTHER_BABIES.find(
      (acc) => acc.email.toLowerCase() === cleanEmail
    );

    if (registeredConflict) {
      setErrorMessage(
        `O e-mail "${cleanEmail}" já possui uma conta ativa vinculada ao acompanhamento do Bebê ${registeredConflict.babyName}. Não é possível associá-lo a um novo bebê para evitar a sobreposição dos registros de rotina.`
      );
      return;
    }

    // Check invite code and email matching strictly
    let matchedInvite: FamilyInvite | undefined = undefined;

    if (inviteCodeInput.trim()) {
      const cleanCode = inviteCodeInput.trim().toUpperCase();
      const foundByCode = invites.find(
        (inv) => inv.code.trim().toUpperCase() === cleanCode
      );

      if (!foundByCode) {
        setErrorMessage(
          'Código de convite não encontrado ou inválido. Verifique o código de 10 dígitos fornecido pelo tutor que lhe convidou.'
        );
        return;
      }

      if (foundByCode.email.toLowerCase() !== cleanEmail) {
        setErrorMessage(
          `Este código de convite foi gerado exclusivamente para o e-mail "${foundByCode.email}". Por favor, utilize o mesmo e-mail para se cadastrar.`
        );
        return;
      }

      matchedInvite = foundByCode;
    } else {
      // If no code was entered, check if this email has a pending invite
      const pendingForEmail = invites.find(
        (inv) => inv.email.toLowerCase() === cleanEmail
      );

      if (pendingForEmail) {
        setErrorMessage(
          `O e-mail "${cleanEmail}" possui um convite pendente da família. Para aceitar e entrar no Grupo Familiar, insira o Código de Convite de 10 dígitos no campo abaixo.`
        );
        return;
      }
    }

    // If there is a verified matching invite, process invite acceptance
    if (matchedInvite && matchedInvite.code && onAcceptInviteCode) {
      const ok = onAcceptInviteCode(
        matchedInvite.code,
        userName.trim() || matchedInvite.role || 'Tutor',
        password,
        cleanEmail
      );
      if (!ok) {
        setErrorMessage(
          'Erro ao validar convite de família. O e-mail e o código de convite precisam corresponder exatamente.'
        );
        return;
      }
    }

    setIsLoading(true);
    let autoSession = false;

    try {
      const supabase = getSupabase();
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: password,
          options: {
            data: {
              user_name: userName.trim() || matchedInvite?.role || 'Tutor',
            },
          },
        });

        if (error) {
          if (error.message.includes('User already registered')) {
            setErrorMessage('Este e-mail já está cadastrado. Tente fazer login ou recuperar a senha.');
            setIsLoading(false);
            return;
          } else {
            console.warn('Supabase signUp error:', error.message);
            if (error.status && error.status >= 400 && !error.message.includes('rate limit')) {
              setErrorMessage(`Erro no Supabase: ${error.message}`);
              setIsLoading(false);
              return;
            }
          }
        } else if (data?.user) {
          if (data?.session) {
            autoSession = true;
          }
        }
      }
    } catch (err: unknown) {
      console.warn('Supabase signUp catch error:', err);
    } finally {
      setIsLoading(false);
    }

    if (autoSession) {
      setSuccessMessage('Cadastro realizado com sucesso! Acessando sua conta...');
      setTimeout(() => {
        onLogin(cleanEmail, userName.trim() || matchedInvite?.role, matchedInvite?.role || userRole, true);
      }, 800);
      return;
    }

    // Direct email verification link notification
    setSuccessMessage(
      `Cadastro realizado com sucesso! Enviamos um e-mail de confirmação para ${cleanEmail}. Por favor, acesse sua caixa de entrada e clique no link recebido para ativar sua conta.`
    );
    setEmail(cleanEmail);
    setActiveTab('login');
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const cleanEmail = forgotEmail.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMessage('Por favor, digite seu e-mail cadastrado.');
      return;
    }

    setIsLoading(true);
    try {
      const supabase = getSupabase();
      if (supabase) {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail);
        if (error) {
          console.warn('Supabase resetPassword error:', error.message);
        }
      }
    } catch (err: unknown) {
      console.warn('Reset password error:', err);
    } finally {
      setIsLoading(false);
    }

    setSuccessMessage(`Enviamos um e-mail com instruções para redefinir a senha para ${cleanEmail}.`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 sm:p-6 animate-in fade-in duration-300">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8">
        {/* App Logo & Branding */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-tr from-rose-400 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-rose-500/20">
            <span className="material-symbols-outlined text-3xl font-bold">child_care</span>
          </div>
          <h1 className="font-headline-md text-2xl font-bold text-slate-800">
            Rotina do Bebê
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Acompanhe o dia a dia do seu bebê com carinho e praticidade
          </p>
        </div>

        {isForgotPassword ? (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center gap-2 mb-2">
              <button
                type="button"
                onClick={() => {
                  setIsForgotPassword(false);
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">arrow_back</span>
              </button>
              <h2 className="font-headline-md text-lg font-bold text-slate-800">
                Esqueci Minha Senha
              </h2>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Digite seu e-mail cadastrado abaixo para receber um link de redefinição de senha.
            </p>

            {errorMessage && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-base">error</span>
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-emerald-600">check_circle</span>
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleForgotSubmit} className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  E-mail Cadastrado
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-400 text-xl">
                    mail
                  </span>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="seu.email@exemplo.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm transition-all shadow-md shadow-rose-500/20 active:scale-98 cursor-pointer mt-2"
              >
                Enviar Instruções de Recuperação
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsForgotPassword(false);
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
                className="w-full py-2 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer text-center block"
              >
                Voltar para o Login
              </button>
            </form>
          </div>
        ) : (
          /* Login / Cadastro Main Form */
          <div>
            {/* Tabs Header */}
            <div className="flex bg-slate-100 p-1 rounded-2xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('login');
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'login'
                    ? 'bg-white text-slate-800 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('cadastro');
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'cadastro'
                    ? 'bg-white text-slate-800 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Cadastro
              </button>
            </div>

            {/* Error & Success Notifications */}
            {errorMessage && (
              <div className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-base shrink-0">error</span>
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-emerald-600 shrink-0">check_circle</span>
                <span>{successMessage}</span>
              </div>
            )}

            {/* TAB: LOGIN */}
            {activeTab === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    E-mail
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-400 text-xl">
                      mail
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu.email@exemplo.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      Senha
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsForgotPassword(true);
                        setErrorMessage('');
                        setSuccessMessage('');
                      }}
                      className="text-xs font-bold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer"
                    >
                      Esqueci Minha Senha
                    </button>
                  </div>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-400 text-xl">
                      lock
                    </span>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-600 disabled:opacity-60 text-white font-bold text-sm transition-all shadow-md shadow-rose-500/20 active:scale-98 cursor-pointer mt-2 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span>
                      <span>Acessando...</span>
                    </>
                  ) : (
                    <span>Entrar no Aplicativo</span>
                  )}
                </button>
              </form>
            )}

            {/* TAB: CADASTRO */}
            {activeTab === 'cadastro' && (
              <form onSubmit={handleCadastroSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Seu Nome
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-400 text-xl">
                      person
                    </span>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="Ex: João Silva"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Seu Papel na Família
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-400 text-xl pointer-events-none">
                      badge
                    </span>
                    <select
                      value={userRole}
                      onChange={(e) => setUserRole(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium appearance-none cursor-pointer"
                    >
                      <option value="Mãe">Mãe</option>
                      <option value="Pai">Pai</option>
                      <option value="Avó/Avô">Avó / Avô</option>
                      <option value="Babá">Babá</option>
                      <option value="Outro Tutor">Outro Tutor</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-3.5 top-3 text-slate-400 text-xl pointer-events-none">
                      expand_more
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    E-mail
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-400 text-xl">
                      mail
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu.email@exemplo.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Senha
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-400 text-xl">
                      lock
                    </span>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Crie uma senha segura"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Confirmar Senha
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-400 text-xl">
                      lock_reset
                    </span>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repita a senha"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
                      required
                    />
                  </div>
                </div>

                {/* Optional Invite Code field */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      Código de Convite
                    </label>
                    <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-100 px-2 py-0.5 rounded-md">
                      Opcional
                    </span>
                  </div>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-400 text-xl">
                      key
                    </span>
                    <input
                      type="text"
                      value={inviteCodeInput}
                      onChange={(e) => setInviteCodeInput(e.target.value.toUpperCase())}
                      placeholder="Ex: 8F3K9P1M2Q"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm font-mono font-bold tracking-wider text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400 uppercase"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 font-medium">
                    Preencha somente se você recebeu um código de 10 dígitos enviado por outro tutor da família.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-600 disabled:opacity-60 text-white font-bold text-sm transition-all shadow-md shadow-rose-500/20 active:scale-98 cursor-pointer mt-2 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span>
                      <span>Criando conta no Supabase...</span>
                    </>
                  ) : (
                    <span>Criar Conta</span>
                  )}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
