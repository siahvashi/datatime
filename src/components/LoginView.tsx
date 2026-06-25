import React, { useState, useEffect } from 'react';
import { translations, Language } from '../utils/translations';
import { getLocalUser, saveLocalUser, openDB } from '../utils/db';
import { signInWithGoogle } from '../utils/firebase';
import { ShieldAlert, Database, Plus, LogIn, Trash2, Key, User, Cloud } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginViewProps {
  onLoginSuccess: (username: string) => void;
  currentLang: Language;
}

export default function LoginView({ onLoginSuccess, currentLang }: LoginViewProps) {
  const t = translations[currentLang];
  const isRtl = currentLang === 'fa' || currentLang === 'ar';

  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [existingUsers, setExistingUsers] = useState<string[]>([]);

  // Load existing usernames for easy click-to-login
  useEffect(() => {
    loadExistingUsers();
  }, []);

  const loadExistingUsers = async () => {
    try {
      const db = await openDB();
      const transaction = db.transaction('users', 'readonly');
      const store = transaction.objectStore('users');
      const request = store.getAllKeys();
      request.onsuccess = () => {
        setExistingUsers((request.result as string[]) || []);
      };
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const cleanUsername = username.trim();
    if (!cleanUsername || !password) {
      setError(t.fillAllFieldsError);
      return;
    }

    if (isRegister) {
      // Register logic
      try {
        const existing = await getLocalUser(cleanUsername);
        if (existing) {
          setError(t.userExistsError);
          return;
        }

        await saveLocalUser({
          username: cleanUsername,
          password: password,
          createdAt: new Date().toISOString(),
        });

        setSuccess(t.profileCreatedMsg);
        setTimeout(() => {
          onLoginSuccess(cleanUsername);
        }, 800);
      } catch (err) {
        setError('Error creating profile');
      }
    } else {
      // Login logic
      try {
        const user = await getLocalUser(cleanUsername);
        if (!user) {
          setError('Profile not found.');
          return;
        }

        if (user.password !== password) {
          setError(t.passwordError);
          return;
        }

        setSuccess(t.welcomeBackMsg);
        setTimeout(() => {
          onLoginSuccess(cleanUsername);
        }, 800);
      } catch (err) {
        setError('Login error');
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setSuccess('');
    try {
      const user = await signInWithGoogle();
      if (user && user.email) {
        setSuccess(currentLang === 'fa' ? 'با موفقیت از طریق گوگل وارد شدید!' : 'Logged in successfully with Google!');
        setTimeout(() => {
          onLoginSuccess(user.email!);
        }, 800);
      } else {
        setError('No email associated with Google Account');
      }
    } catch (err: any) {
      setError(err.message || 'Google Sign-In failed');
    }
  };

  const handleSelectUser = (name: string) => {
    setUsername(name);
    setIsRegister(false);
  };

  return (
    <div className={`flex flex-col items-center justify-center min-h-[85vh] p-4 ${isRtl ? 'rtl' : 'ltr'}`}>
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden"
      >
        {/* Visual Header Decoration */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-500 via-emerald-500 to-indigo-600" />

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center p-3.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl mb-3 border border-emerald-100/50 dark:border-emerald-900/30">
            <Database className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.appName}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 uppercase font-mono tracking-wider">
            Offline Expiry Control
          </p>
        </div>

        {/* Local Storage Warning Alert */}
        <div className="mb-6 p-4 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-2xl text-amber-800 dark:text-amber-300 text-xs leading-relaxed flex flex-col gap-2">
          <div className="flex gap-3">
            <ShieldAlert className="w-5 h-5 flex-shrink-0 text-amber-600 dark:text-amber-500 mt-0.5" />
            <span>{t.localDataWarning}</span>
          </div>
          <div className="mt-1.5 pt-2 border-t border-amber-200/40 dark:border-amber-900/20 flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold">
            <Cloud className="w-4.5 h-4.5 flex-shrink-0" />
            <span>
              {currentLang === 'fa'
                ? 'با ورود به حساب کاربری، پشتیبان‌گیری خودکار ابری و ذخیره تصاویر در هاست فعال می‌شود.'
                : currentLang === 'es'
                ? 'Inicie sesión para activar la copia de seguridad en la nube y el alojamiento seguro de fotos.'
                : currentLang === 'fr'
                ? 'Connectez-vous pour activer la sauvegarde cloud et l\'hébergement sécurisé de photos.'
                : 'Sign in to activate automatic cloud backup & secure photo hosting.'}
            </span>
          </div>
        </div>

        {/* Existing Local Profiles Section */}
        {existingUsers.length > 0 && !isRegister && (
          <div className="mb-6">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">
              Local Profiles Found:
            </label>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1">
              {existingUsers.map((user) => (
                <button
                  key={user}
                  type="button"
                  onClick={() => handleSelectUser(user)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition duration-200 border ${
                    username === user
                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{user}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t.username}
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. warehouse_A"
                className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t.password}
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Key className="w-4 h-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••"
                className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
          </div>

          {error && (
            <div className="text-xs text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-950/20 p-2.5 rounded-xl border border-red-100 dark:border-red-900/30">
              {error}
            </div>
          )}

          {success && (
            <div className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
              {success}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white font-medium text-sm rounded-xl transition duration-200 shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            {isRegister ? <Plus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
            <span>{isRegister ? t.registerBtn : t.loginBtn}</span>
          </button>
        </form>

        <div className="relative flex py-3.5 items-center">
          <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
          <span className="flex-shrink mx-4 text-slate-400 text-xs font-mono uppercase">Or</span>
          <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="w-full py-2.5 bg-white hover:bg-slate-50 dark:bg-slate-850 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium text-sm rounded-xl transition duration-200 shadow-sm flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.57 15.01 1 12 1 7.35 1 3.39 3.68 1.45 7.61l3.96 3.07C6.35 7.15 8.95 5.04 12 5.04z"
            />
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.46c-.28 1.47-1.11 2.71-2.36 3.55l3.66 2.84c2.14-1.97 3.38-4.88 3.38-8.49z"
            />
            <path
              fill="#FBBC05"
              d="M5.41 14.78A7.05 7.05 0 0 1 5 12c0-.98.17-1.92.48-2.8l-3.96-3.07C.54 8.12 0 9.99 0 12s.54 3.88 1.52 5.87l3.89-3.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.66-2.84c-1.01.68-2.31 1.09-3.96 1.09-3.05 0-5.65-2.11-6.58-4.96l-3.89 3.09C3.39 20.32 7.35 23 12 23z"
            />
          </svg>
          <span className="font-semibold">{currentLang === 'fa' ? 'ورود با حساب گوگل' : 'Continue with Google'}</span>
        </button>

        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs">
          <button
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
              setSuccess('');
            }}
            className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
          >
            {isRegister ? "Already have a profile? Sign In" : t.createProfile}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
