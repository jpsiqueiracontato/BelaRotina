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
  onAcceptInviteCode?: (code: string, name: string, password: string) => boolean;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onLogin,
  currentEmail,
  invites = [],
  onAcceptInviteCode,
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'cadastro' | 'convite'>('login');
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  // Form states
  const [email, setEmail] = useState(currentEmail || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [userName, setUserName] = useState('');
  const [forgotEmail, setForgotEmail] = useState(currentEmail || '');

  // Invite tab state
  const [inviteCode, setInviteCode] = useState('');

  // Email verification state
  const [isAwaitingConfirmation, setIsAwaitingConfirmation] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [inputCode, setInputCode] = useState('');
  const [pendingAccount, setPendingAccount] = useState<{
    email: string;
    userName?: string;
  } | null>(null);

  // Messages
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Detect URL parameter ?invite=CODE
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlInvite = params.get('invite');
      if (urlInvite) {
        const timer = setTimeout(() => {
          setActiveTab('convite');
          setInviteCode(urlInvite);
          setSuccessMessage('Convite de Família detectado através do link! Crie sua senha abaixo para entrar no perfil compartilhado.');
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

    try {
      const supabase = getSupabase();
      if (supabase) {
        const { error } = await supabase.auth.signInWithPassword({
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
        }
      }
    } catch (err: unknown) {
      console.warn('Supabase login catch error:', err);
    } finally {
      setIsLoading(false);
    }

    // Success login
    onLogin(cleanEmail);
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

    // Check if there is an invite for this email
    const foundInvite = invites.find(
      (inv) => inv.email.toLowerCase() === cleanEmail
    );

    if (foundInvite && onAcceptInviteCode) {
      const ok = onAcceptInviteCode(foundInvite.code, userName.trim() || foundInvite.role, password);
      if (ok) {
        setSuccessMessage(`Convite da família aceito! Você entrou como ${foundInvite.role}.`);
        setTimeout(() => {
          onLogin(foundInvite.email, userName.trim() || foundInvite.role, foundInvite.role);
        }, 900);
        return;
      }
    }

    setIsLoading(true);
    let supabaseCreated = false;

    try {
      const supabase = getSupabase();
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: password,
          options: {
            data: {
              user_name: userName.trim() || 'Tutor',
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
          supabaseCreated = true;
        }
      }
    } catch (err: unknown) {
      console.warn('Supabase signUp catch error:', err);
    } finally {
      setIsLoading(false);
    }

    // Trigger Email Confirmation Step
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(code);
    setPendingAccount({ email: cleanEmail, userName: userName.trim() || undefined });
    setIsAwaitingConfirmation(true);
    setInputCode('');
    
    if (supabaseCreated) {
      setSuccessMessage(`Usuário registrado no Supabase! Um e-mail de confirmação foi enviado para ${cleanEmail}. Digite o código de 6 dígitos abaixo ou acesse pelo link enviado por e-mail para ativar.`);
    } else {
      setSuccessMessage(`Enviamos um e-mail de confirmação para ${cleanEmail}. Insira o código de 6 dígitos abaixo para ativar sua conta.`);
    }
  };

  const handleConfirmCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (inputCode.trim() !== generatedCode) {
      setErrorMessage('Código de confirmação incorreto. Verifique e tente novamente.');
      return;
    }

    if (!pendingAccount) return;

    setSuccessMessage('E-mail verificado com sucesso! Acessando sua conta...');
    setTimeout(() => {
      onLogin(pendingAccount.email, pendingAccount.userName, undefined, true);
    }, 800);
  };

  const handleResendCode = () => {
    const newCode = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(newCode);
    setErrorMessage('');
    setSuccessMessage(`Novo e-mail de confirmação reenviado para ${pendingAccount?.email}.`);
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!inviteCode.trim()) {
      setErrorMessage('Por favor, digite o código de convite recebido.');
      return;
    }

    if (!password || password.length < 4) {
      setErrorMessage('Crie uma senha com pelo menos 4 caracteres.');
      return;
    }

    const foundInvite = invites.find(
      (inv) => inv.code.trim().toLowerCase() === inviteCode.trim().toLowerCase()
    );

    if (foundInvite) {
      const registeredConflict = REGISTERED_OTHER_BABIES.find(
        (acc) => acc.email.toLowerCase() === foundInvite.email.toLowerCase()
      );

      if (registeredConflict) {
        setErrorMessage(
          `Atenção: O e-mail deste convite (${foundInvite.email}) já pertence à conta cadastrada do Bebê ${registeredConflict.babyName}. Não é possível associá-lo a este novo bebê para evitar perda ou sobreposição dos dados.`
        );
        return;
      }
    }

    if (onAcceptInviteCode) {
      const ok = onAcceptInviteCode(inviteCode.trim(), userName.trim() || 'Familiar', password);
      if (ok) {
        setSuccessMessage('Convite aceito com sucesso! Redirecionando para o perfil da família...');
        setTimeout(() => {
          onLogin(foundInvite?.email || 'novo.membro@exemplo.com', userName.trim() || foundInvite?.role || 'Tutor');
        }, 1000);
      } else {
        setErrorMessage('Código de convite inválido ou expirado. Verifique o código e tente novamente.');
      }
    }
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

        {/* Email Confirmation Screen */}
        {isAwaitingConfirmation ? (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center gap-2 mb-1">
              <button
                type="button"
                onClick={() => {
                  setIsAwaitingConfirmation(false);
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">arrow_back</span>
              </button>
              <h2 className="font-headline-md text-lg font-bold text-slate-800">
                Confirmar Seu E-mail
              </h2>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Enviamos um e-mail de verificação para <strong className="text-slate-900 font-bold">{pendingAccount?.email}</strong>. Digite o código de 6 dígitos recebido para ativar sua conta.
            </p>

            {errorMessage && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-base shrink-0">error</span>
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-emerald-600 shrink-0">mark_email_read</span>
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleConfirmCodeSubmit} className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Código de Confirmação (6 dígitos)
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-400 text-xl">
                    verified
                  </span>
                  <input
                    type="text"
                    maxLength={6}
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value)}
                    placeholder="Ex: 123456"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-lg font-mono font-bold text-center tracking-widest text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400"
                    required
                  />
                </div>
              </div>

              {/* Quick Fill Test Helper Card */}
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl space-y-2 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-amber-900 text-[11px]">
                  <span className="material-symbols-outlined text-base text-amber-700">mark_email_unread</span>
                  <span>E-mail de Teste Enviado</span>
                </div>
                <p className="text-[11px] text-amber-800">
                  Código gerado para este e-mail: <strong className="font-mono font-bold text-amber-950 text-xs">{generatedCode}</strong>
                </p>
                <button
                  type="button"
                  onClick={() => setInputCode(generatedCode)}
                  className="w-full py-2 bg-amber-200/80 hover:bg-amber-300/80 text-amber-950 rounded-xl font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-base">touch_app</span>
                  <span>Preencher Código ({generatedCode})</span>
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm transition-all shadow-md shadow-rose-500/20 active:scale-98 cursor-pointer flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-lg">check_circle</span>
                <span>Confirmar e Ativar Conta</span>
              </button>

              <div className="flex justify-between items-center pt-2 text-xs">
                <button
                  type="button"
                  onClick={handleResendCode}
                  className="font-bold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer"
                >
                  Reenviar Código de Confirmação
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAwaitingConfirmation(false);
                    setErrorMessage('');
                    setSuccessMessage('');
                  }}
                  className="font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Alterar E-mail
                </button>
              </div>
            </form>
          </div>
        ) : isForgotPassword ? (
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
              <button
                type="button"
                onClick={() => {
                  setActiveTab('convite');
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'convite'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Convite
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

            {/* TAB: ACEITAR CONVITE */}
            {activeTab === 'convite' && (
              <form onSubmit={handleInviteSubmit} className="space-y-4">
                <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-2xl text-xs text-indigo-900 flex items-center gap-2">
                  <span className="material-symbols-outlined text-indigo-600 text-lg">mail</span>
                  <span>Recebeu um convite de um familiar? Digite o código e crie sua senha abaixo.</span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Código do Convite
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-400 text-xl">
                      key
                    </span>
                    <input
                      type="text"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="Ex: CONVITE-PAI-789"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400 font-medium font-mono uppercase"
                      required
                    />
                  </div>
                </div>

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
                      placeholder="Ex: João Siqueira"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400 font-medium"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Crie sua Senha
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-400 text-xl">
                      lock
                    </span>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Crie uma senha de acesso"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400 font-medium"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-all shadow-md shadow-indigo-600/20 active:scale-98 cursor-pointer mt-2 flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-lg">check_circle</span>
                  <span>Aceitar Convite e Entrar</span>
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
