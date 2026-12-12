import { MOOD_HISTORY_KEY as HISTORY_KEY } from "@/lib/devicePrivacy";
import React, { useEffect, useMemo, useState } from "react";
import { addDays, format, parseISO, startOfDay, startOfWeek } from "date-fns";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/lib/AuthContext";
import { Smile, Meh, Frown, HeartCrack, CloudRain, SunMedium, Flame, Check, Sparkles } from "lucide-react";
import { MoodIllustration } from "@/components/WellnessIllustration";
import { useTranslation } from "@/lib/i18n";

const MOODS = [
  { id: "great", icon: SunMedium, color: "text-emerald-500 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/20" },
  { id: "good", icon: Smile, color: "text-sky-500 dark:text-sky-300 bg-sky-500/10 border-sky-500/20" },
  { id: "okay", icon: Meh, color: "text-slate-600 dark:text-slate-300 bg-slate-500/10 border-slate-500/20" },
  { id: "worried", icon: CloudRain, color: "text-amber-500 dark:text-amber-300 bg-amber-500/10 border-amber-500/20" },
  { id: "sad", icon: Frown, color: "text-blue-500 dark:text-blue-300 bg-blue-500/10 border-blue-500/20" },
  { id: "stressed", icon: CloudRain, color: "text-orange-500 dark:text-orange-300 bg-orange-500/10 border-orange-500/20" },
  { id: "heavy", icon: HeartCrack, color: "text-rose-500 dark:text-rose-300 bg-rose-500/10 border-rose-500/20" },
];

const FACTORS = ["study", "family", "friends", "sleep", "health", "relationships", "other"];

const DAY_LABELS = {
  th: ["จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส.", "อา."],
  en: ["M", "T", "W", "T", "F", "S", "S"],
};

const localDay = (date) => format(date, "yyyy-MM-dd");

function readGuestHistory(todayStr) {
  const stored = localStorage.getItem(HISTORY_KEY);
  if (stored) {
    try {
      const history = JSON.parse(stored);
      return history && typeof history === "object" && !Array.isArray(history) ? history : {};
    } catch { return {}; }
  }
  const mood = localStorage.getItem("safespace_mood");
  return mood ? { [todayStr]: { mood, factor: localStorage.getItem("safespace_mood_factor") || "" } } : {};
}

function getWeekDays(todayStr) {
  const monday = startOfWeek(parseISO(todayStr), { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, index) => {
    const day = addDays(monday, index);
    const dateStr = localDay(day);
    return { dateStr, dayNumber: day.getDate(), isToday: dateStr === todayStr };
  });
}

export default function MoodCheckInCard() {
  const { user, isAuthenticated } = useAuth();
  const userId = isAuthenticated ? user?.id : null;
  const [todayStr, setTodayStr] = useState(() => localDay(new Date()));

  useEffect(() => {
    let timer;
    function refreshDay() {
      clearTimeout(timer);
      const now = new Date();
      setTodayStr(localDay(now));
      const tomorrow = startOfDay(addDays(now, 1));
      timer = setTimeout(refreshDay, tomorrow.getTime() - now.getTime());
    }
    refreshDay();
    window.addEventListener("focus", refreshDay);
    document.addEventListener("visibilitychange", refreshDay);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", refreshDay);
      document.removeEventListener("visibilitychange", refreshDay);
    };
  }, []);

  return <DailyMoodForm key={`${userId || "guest"}:${todayStr}`} todayStr={todayStr} userId={userId} />;
}

function DailyMoodForm({ todayStr, userId }) {
  const { t, lang } = useTranslation();
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [draft, setDraft] = useState(null);
  const [history, setHistory] = useState(() => {
    if (userId) return {};
    try { return readGuestHistory(todayStr); } catch { return {}; }
  });
  useEffect(() => {
    // Assign an undated legacy guest entry once, so it cannot reappear tomorrow.
    if (userId || !history[todayStr]) return;
    try {
      if (!localStorage.getItem(HISTORY_KEY)) localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch { /* Storage can be unavailable in a private browser. */ }
  }, [history, todayStr, userId]);

  useEffect(() => {
    let active = true;
    async function loadAccountHistory() {
      if (!userId) return;
      const { data, error } = await supabase.from("mood_checkins")
        .select("checkin_date,mood,factor,created_at")
        .eq("user_id", userId)
        .order("checkin_date", { ascending: false })
        .limit(365);
      if (!active) return;
      if (!error) {
        const accountHistory = Object.fromEntries((data || []).map((item) => [
          item.checkin_date,
          { mood: item.mood, factor: item.factor || "", timestamp: item.created_at ? new Date(item.created_at).getTime() : Date.now() },
        ]));
        setHistory((current) => ({ ...accountHistory, ...current }));
      }
    }
    loadAccountHistory();
    return () => { active = false; };
  }, [userId]);

  const todayEntry = history[todayStr];
  const { mood = "", factor = "" } = draft || todayEntry || {};
  const saved = !draft && Boolean(todayEntry?.mood);
  const selected = useMemo(() => MOODS.find((m) => m.id === mood), [mood]);
  const weekDays = useMemo(() => getWeekDays(todayStr), [todayStr]);
  const streak = useMemo(() => {
    let cursor = parseISO(todayStr);
    if (!history[todayStr]?.mood) cursor = addDays(cursor, -1);
    let count = 0;
    while (history[localDay(cursor)]?.mood) {
      count++;
      cursor = addDays(cursor, -1);
    }
    return count;
  }, [history, todayStr]);

  const save = async () => {
    if (!mood || saving) return;
    setSaving(true);
    setSaveFailed(false);
    const entry = { mood, factor, timestamp: Date.now() };
    try {
      if (userId) {
        const { error } = await supabase.from("mood_checkins").upsert({
          user_id: userId,
          checkin_date: todayStr,
          mood,
          factor: factor || null,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id,checkin_date" });
        if (error) throw error;
        setHistory((current) => ({ ...current, [todayStr]: entry }));
      } else {
        const updated = { ...readGuestHistory(todayStr), [todayStr]: entry };
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
        setHistory(updated);
      }
      setDraft(null);
      window.dispatchEvent(new CustomEvent("safespace:mood-saved", { detail: { mood } }));
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  };

  const dayNames = DAY_LABELS[lang] || DAY_LABELS.th;

  return (
    <section className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md rounded-3xl p-5 md:p-6 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-all">
      {/* Top Header & Streak */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800/60">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base md:text-lg font-semibold text-slate-800 dark:text-slate-100">
              {t("mood.title")}
            </h2>
            {saved && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                <Check className="w-3 h-3" />
                {t("mood.saved")}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t("mood.subtitle")}
          </p>
        </div>

        {/* 7-Day Mini Streak Strip */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto bg-slate-50 dark:bg-slate-950/50 px-3 py-1.5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60">
          <div className="flex items-center gap-1 mr-2 text-xs font-semibold text-amber-500 dark:text-amber-400">
            <Flame className="w-4 h-4 fill-amber-500 text-amber-500 animate-pulse" />
            <span>{streak}</span>
            <span className="text-[10px] text-slate-400 font-normal">
              {lang === "en" ? "days" : "วัน"}
            </span>
          </div>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mr-1" />
          <div className="flex items-center gap-1">
            {weekDays.map((d, idx) => {
              const hasCheckIn = Boolean(history[d.dateStr]?.mood);
              return (
                <div key={d.dateStr} className="flex flex-col items-center">
                  <span className="text-[9px] font-medium text-slate-400 mb-0.5">
                    {dayNames[idx]}
                  </span>
                  <div
                    title={`${d.dateStr}${hasCheckIn ? ": " + history[d.dateStr].mood : ""}`}
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] transition-all ${
                      hasCheckIn
                        ? "bg-emerald-500 text-white font-bold shadow-xs"
                        : d.isToday
                        ? "border-2 border-rose-400 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-300 font-bold"
                        : "bg-slate-200/60 dark:bg-slate-800/60 text-slate-400"
                    }`}
                  >
                    {hasCheckIn ? "✓" : d.dayNumber}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mood Selector (Interactive Grid) */}
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mt-4">
        {MOODS.map((item) => {
          const Icon = item.icon;
          const active = mood === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setDraft({ mood: item.id, factor });
                setSaveFailed(false);
              }}
              className={`rounded-2xl border p-2 text-center transition-all ${
                active
                  ? item.color + " ring-2 ring-rose-400/30 scale-[1.03] shadow-sm"
                  : "border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700 hover:scale-[1.01]"
              }`}
              disabled={saving}
              aria-pressed={active}
              aria-label={t(`mood.${item.id}`)}
            >
              <div className="w-9 h-9 mx-auto rounded-xl overflow-hidden">
                <MoodIllustration mood={item.id} className="w-full h-full" />
              </div>
              <div className="mt-1 text-[10px] font-medium text-slate-700 dark:text-slate-200 truncate">
                {t(`mood.${item.id}`)}
              </div>
              <Icon className="w-3 h-3 mx-auto mt-0.5 opacity-60 text-slate-500 dark:text-slate-400" />
            </button>
          );
        })}
      </div>

      {/* Factor and Save Panel */}
      {mood && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {t("mood.factorTitle")}
            </label>
            {selected && (
              <span className="text-xs text-slate-700 dark:text-slate-300 italic font-medium">
                "{t(`mood.insight.${mood}`)}"
              </span>
            )}
          </div>

          {saveFailed && <p role="alert" className="mb-2 text-sm text-red-600 dark:text-red-300">
            {lang === "en" ? "Your check-in couldn’t be saved. Please try again." : "บันทึกความรู้สึกไม่สำเร็จ กรุณาลองอีกครั้ง"}
          </p>}
          <div className="flex flex-wrap items-center gap-1.5">
            {FACTORS.map((id) => (
              <button
                key={id}
                disabled={saving}
                aria-pressed={factor === id}
                type="button"
                onClick={() => {
                  setDraft({ mood, factor: factor === id ? "" : id });
                  setSaveFailed(false);
                }}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                  factor === id
                    ? "bg-rose-500/10 border-rose-400/40 text-rose-600 dark:text-rose-300"
                    : "bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                {t(`mood.factor.${id}`)}
              </button>
            ))}

            <div className="ml-auto mt-2 sm:mt-0 flex items-center gap-2">
              <button
                type="button"
                onClick={save}
                disabled={saving || saved}
                className={`mood-save-button px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs ${
                  saved
                    ? "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-default"
                    : "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:opacity-90 active:scale-95"
                }`}
              >
                {saving ? (lang === "en" ? "Saving…" : "กำลังบันทึก…") : saved ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    {t("mood.saved")}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    {t("mood.save")}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
