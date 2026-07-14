"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { signOut } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
} from "firebase/firestore";
import {
  Sun,
  Moon,
  Globe,
  LogOut,
  Send,
  Loader2,
  Calendar,
  Smile,
} from "lucide-react";

interface JournalEntry {
  id: string;
  userId: string;
  text: string;
  moodScore: number;
  emotions: string[];
  themes: string[];
  recommendation: string;
  createdAt: Timestamp;
}

export default function Dashboard() {
  const { user } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [activeEntry, setActiveEntry] = useState<JournalEntry | null>(null);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, "entries"), where("userId", "==", user.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedEntries: JournalEntry[] = [];
      snapshot.forEach((doc) => {
        loadedEntries.push({ id: doc.id, ...doc.data() } as JournalEntry);
      });

      loadedEntries.sort((a, b) => {
        const dateA = a.createdAt?.toDate().getTime() || 0;
        const dateB = b.createdAt?.toDate().getTime() || 0;
        return dateB - dateA;
      });

      setEntries(loadedEntries);
    });

    return () => unsubscribe();
  }, [user]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || loading) return;

    setLoading(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language }),
      });

      const aiResult = await response.json();

      if (aiResult.error) {
        throw new Error(aiResult.error);
      }

      await addDoc(collection(db, "entries"), {
        userId: user?.uid,
        text,
        moodScore: aiResult.moodScore,
        emotions: aiResult.emotions,
        themes: aiResult.themes,
        recommendation: aiResult.recommendation,
        createdAt: Timestamp.now(),
      });

      setText("");
    } catch (err) {
      console.error("Error analyzing entry:", err);
      alert(t.common.error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50">
      <aside className="w-full md:w-80 bg-white dark:bg-slate-900/40 border-b md:border-b-0 md:border-r border-slate-200/60 dark:border-slate-800/60 flex flex-col p-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-purple-500">
            {t.common.appName}
          </h1>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-1.5 cursor-pointer hover:bg-slate-200/30 dark:hover:bg-slate-800/50 rounded-lg transition-colors"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-600" />
              )}
            </button>

            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as any)}
              className="bg-transparent text-xs font-bold border border-slate-200 dark:border-slate-800 rounded px-1 py-0.5 outline-none cursor-pointer"
            >
              <option
                value="ru"
                className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50"
              >
                RU
              </option>
              <option
                value="en"
                className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50"
              >
                EN
              </option>
              <option
                value="uz"
                className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50"
              >
                UZ
              </option>
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[300px] md:max-h-none">
          <h3 className="text-xs font-bold tracking-wider uppercase opacity-50 mb-2">
            {t.dashboard.history}
          </h3>

          {entries.length === 0 ? (
            <p className="text-sm opacity-60 italic">{t.dashboard.noEntries}</p>
          ) : (
            entries.map((entry) => (
              <button
                key={entry.id}
                onClick={() => setActiveEntry(entry)}
                className={`w-full  text-left p-3 rounded-xl border transition-all flex flex-col gap-1.5 ${
                  activeEntry?.id === entry.id
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/15"
                    : "bg-slate-100/50 dark:bg-slate-900/20 hover:bg-slate-100 dark:hover:bg-slate-900/50 border-slate-200/40 dark:border-slate-800/50"
                }`}
              >
                <div className="flex justify-between items-center w-full">
                  <span className="text-xs font-medium flex items-center gap-1 opacity-80">
                    <Calendar className="h-3.5 w-3.5" />
                    {entry.createdAt?.toDate().toLocaleDateString(language, {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                  <span
                    className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                      activeEntry?.id === entry.id
                        ? "bg-white/20"
                        : "bg-indigo-500/10 text-indigo-500 dark:text-indigo-400"
                    }`}
                  >
                    ★ {entry.moodScore}/10
                  </span>
                </div>
                <p className="text-sm line-clamp-2 opacity-90">{entry.text}</p>
              </button>
            ))
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between">
          <div className="truncate pr-2">
            <p className="text-xs opacity-50">User Account</p>
            <p className="text-xs font-semibold truncate max-w-[150px]">
              {user?.email}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors"
            title={t.common.logout}
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 flex flex-col gap-6 max-w-4xl mx-auto w-full">
        <form onSubmit={handleAnalyze} className="flex flex-col gap-4">
          <h2 className="text-xl md:text-2xl font-black">{t.journal.title}</h2>

          <div className="relative group">
            <textarea
              required
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.journal.placeholder}
              className="w-full p-4 bg-white dark:bg-slate-900/20 border border-slate-200 dark:border-slate-800/80 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none text-base shadow-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !text.trim()}
            className="self-end px-6 cursor-pointer py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/10 active:scale-95 transition-all flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                {t.journal.saving}
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                {t.journal.analyze}
              </>
            )}
          </button>
        </form>

        {(activeEntry || (entries.length > 0 && !activeEntry)) && (
          <div className="bg-white dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-6">
            {(() => {
              const displayEntry = activeEntry || entries[0];
              return (
                <>
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-200/60 dark:border-slate-800/60 pb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-indigo-500" />
                      <span className="font-bold text-lg">
                        {displayEntry.createdAt
                          ?.toDate()
                          .toLocaleDateString(language, {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm opacity-60 font-medium">
                        {t.journal.moodScore}:
                      </span>
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-500 rounded-lg font-black text-sm">
                        <Smile className="h-4 w-4" />
                        {displayEntry.moodScore} / 10
                      </div>
                    </div>
                  </div>

                  <div className="text-slate-700 dark:text-slate-300 italic whitespace-pre-wrap leading-relaxed">
                    "{displayEntry.text}"
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <h4 className="text-xs font-black uppercase opacity-50 mb-2">
                        {t.journal.detectedEmotions}
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {displayEntry.emotions?.map((emotion, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 text-xs font-bold bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-lg"
                          >
                            {emotion}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-black uppercase opacity-50 mb-2">
                        {t.journal.keyThemes}
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {displayEntry.themes?.map((theme, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 text-xs font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg"
                          >
                            {theme}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-100/60 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200/30 dark:border-slate-800/30">
                    <h4 className="text-xs font-black uppercase opacity-60 mb-2 text-indigo-500">
                      {t.journal.recommendation}
                    </h4>
                    <p className="text-sm leading-relaxed font-medium">
                      {displayEntry.recommendation}
                    </p>
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </main>
    </div>
  );
}
