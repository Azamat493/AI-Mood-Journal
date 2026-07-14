"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import Dashboard from "@/components/Dashboard";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Sun, Moon, Globe, Loader2 } from "lucide-react";

export default function Home() {
  const { user, loading } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setAuthLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      if (err.code === "auth/invalid-credential") {
        setError(
          language === "ru"
            ? "Неверная почта или пароль"
            : language === "uz"
              ? "Xato pochta yoki parol"
              : "Invalid email or password",
        );
      } else if (err.code === "auth/email-already-in-use") {
        setError(
          language === "ru"
            ? "Этот Email уже занят"
            : language === "uz"
              ? "Bu Email allaqachon band"
              : "Email already in use",
        );
      } else {
        setError(err.message);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (user) {
    return <Dashboard />;
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 relative">
      <div className="absolute top-4 right-4 flex items-center gap-3 bg-white/5 backdrop-blur-md p-2 rounded-xl border border-slate-200/10 dark:border-slate-800/50">
        <button
          onClick={toggleTheme}
          className="p-2 cursor-pointer hover:bg-slate-200/20 rounded-lg transition-colors"
          title="Toggle Theme"
        >
          {theme === "dark" ? (
            <Sun className="h-5 w-5 text-amber-400" />
          ) : (
            <Moon className="h-5 w-5 text-slate-700" />
          )}
        </button>

        <span className="h-4 w-[1px] bg-slate-300 dark:bg-slate-700" />

        <div className="flex items-center gap-1">
          <Globe className="h-4 w-4 opacity-75 mr-1" />
          {(["ru", "en", "uz"] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`px-2 cursor-pointer py-1 text-xs font-semibold rounded uppercase transition-colors ${
                language === lang
                  ? "bg-indigo-600 text-white"
                  : "hover:bg-slate-200/20 text-slate-600 dark:text-slate-400"
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full max-w-md bg-white dark:bg-slate-900/50 p-8 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-2xl transition-all">
        <h2 className="text-3xl font-extrabold text-center bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-purple-500 mb-2">
          {t.common.appName}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-8">
          {isLogin ? t.auth.login : t.auth.register}
        </p>

        {error && (
          <div className="p-3 mb-4 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1.5 opacity-80">
              {t.auth.email}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
              placeholder="example@mail.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5 opacity-80">
              {t.auth.password}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-3 cursor-pointer bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none flex justify-center items-center"
          >
            {authLoading ? (
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
            ) : isLogin ? (
              t.auth.submitLogin
            ) : (
              t.auth.submitRegister
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          <span className="opacity-75">
            {isLogin ? t.auth.noAccount : t.auth.hasAccount}{" "}
          </span>
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            className="font-bold cursor-pointer text-indigo-500 hover:underline"
          >
            {isLogin ? t.auth.register : t.auth.login}
          </button>
        </div>
      </div>
    </main>
  );
}
