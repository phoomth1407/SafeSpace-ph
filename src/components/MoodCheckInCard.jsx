import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/lib/AuthContext";
import { Flame, Check, Sparkles } from "lucide-react";
import { MoodIllustration } from "@/components/WellnessIllustration";
import { useTranslation } from "@/lib/i18n";

const MOODS = ["great", "good", "okay", "worried", "sad", "stressed", "heavy"];

const FACTORS = ["study", "family", "friends", "sleep", "health", "relationships", "other"];

const DAY_LABELS = {
  th: ["จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส.", "อา."],
  en: ["M", "T", "W", "T", "F", "S", "S"],
};

function getWeekDays() {
  const now = new Date();
  const currentDay = now.getDay(); // 0 is Sunday, 1 is Monday...
  const distanceToMonday = (currentDay + 6) % 7; // Monday = 0
  const monday = new Date(now);
  monday.setDate(now.getDate() - distanceToMonday);

  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = d.toISOString().slice(0, 10);
    days.push({
      dateStr,
      dayNumber: d.getDate(),
      isToday: dateStr === now.toISOString().slice(0, 10),
      isPast: d < new Date(now.getFullYear(), now.getMonth(), now.getDate()),
    });
  }
  return days;
}

export default function MoodCheckInCard() {
  const { t, lang } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const [saving, setSaving] = useState(false);
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const [history, setHistory] = useState(() => {
    try {
      const stored = localStorage.getItem("safespace_mood_history");
      if (stored) return JSON.parse(stored);
      // Migrate legacy single mood if present
      const legacyMood = localStorage.getItem("safespace_mood");
      const legacyFactor = localStorage.getItem("safespace_mood_factor");
      if (legacyMood) {
        return { [todayStr]: { mood: legacyMood, factor: legacyFactor || "" } };
      }
    } catch {}
    return {};
  });

  useEffect(() => {
    let active = true;
    async function loadAccountHistory() {
      if (!isAuthenticated || !user?.id) return;
      const { data, error } = await supabase.from("mood_checkins")
        .select("checkin_date,mood,factor,created_at")
        .eq("user_id", user.id)
        .order("checkin_date", { ascending: false })
        .limit(365);
      if (!active) return;
      if (!error) {
        const accountHistory = Object.fromEntries((data || []).map((item) => [
          item.checkin_date,
          { mood: item.mood, factor: item.factor || "", timestamp: item.created_at ? new Date(item.created_at).getTime() : Date.now() },
        ]));
        setHistory(accountHistory);
        const today = accountHistory[todayStr];
        setMood(today?.mood || "");
        setFactor(today?.factor || "");
        setSaved(Boolean(today?.mood));
        setIsEditing(!today?.mood);
      }
    }
    loadAccountHistory();
    return () => { active = false; };
  }, [isAuthenticated, user?.id, todayStr]);

  const todayEntry = history[todayStr];
  const [mood, setMood] = useState(() => todayEntry?.mood || localStorage.getItem("safespace_mood") || "");
  const [factor, setFactor] = useState(() => todayEntry?.factor || localStorage.getItem("safespace_mood_factor") || "");
  const [saved, setSaved] = useState(() => Boolean(todayEntry?.mood));
  const [isEditing, setIsEditing] = useState(() => !todayEntry?.mood);

  const weekDays = useMemo(() => getWeekDays(), [todayStr]);

  // Calculate current streak
  const streak = useMemo(() => {
    let count = 0;
    const checkDate = new Date();
    // Check backwards day by day
    for (let i = 0; i < 30; i++) {
      const dStr = checkDate.toISOString().slice(0, 10);
      if (history[dStr]?.mood) {
        count++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (i === 0 && !history[dStr]?.mood) {
        // Today not logged yet, check yesterday to continue yesterday's streak
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    return count;
  }, [history]);

  const save = async () => {
    if (!mood || saving) return;
    setSaving(true);
    const updated = { ...history, [todayStr]: { mood, factor, timestamp: Date.now() } };
    try {
      if (isAuthenticated && user?.id) {
        const { error } = await supabase.from("mood_checkins").upsert({
          user_id: user.id,
          checkin_date: todayStr,
          mood,
          factor: factor || null,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id,checkin_date" });
        if (error) throw error;
      } else {
        localStorage.setItem("safespace_mood_history", JSON.stringify(updated));
        localStorage.setItem("safespace_mood", mood);
        if (factor) localStorage.setItem("safespace_mood_factor", factor);
        else localStorage.removeItem("safespace_mood_factor");
      }
      setHistory(updated);
      setSaved(true);
      setIsEditing(false);
      window.dispatchEvent(new CustomEvent("safespace:mood-saved", { detail: { mood } }));
    } catch {
      setSaved(false);
    } finally {
      setSaving(false);
    }
  };

  const dayNames = DAY_LABELS[lang] || DAY_LABELS.th;

  return (
    <section className="daily-check-in" aria-labelledby="daily-mood-title">
      {/* Top Header & Streak */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800/60">
        <div>
          <div className="flex items-center gap-2">
            <h2 id="daily-mood-title" className="text-xl md:text-2xl font-bold">
              {t("mood.title")}
            </h2>
            {saved && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                <Check className="w-3 h-3" />
                {t("mood.saved")}
              </span>
            )}
          </div>
          <p className="mt-1 text-base daily-mood-caption">
            {t("mood.subtitle")}
          </p>
        </div>

        {/* 7-Day Mini Streak Strip */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto bg-slate-50 dark:bg-slate-950/50 px-3 py-1.5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60">
          <div className="flex items-center gap-1 mr-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
            <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
            <span>{streak}</span>
            <span className="text-xs text-slate-400 font-normal">
              {lang === "en" ? "days" : "วัน"}
            </span>
          </div>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mr-1" />
          <div className="flex items-center gap-1">
            {weekDays.map((d, idx) => {
              const hasCheckIn = Boolean(history[d.dateStr]?.mood);
              return (
                <div key={d.dateStr} className="flex flex-col items-center">
                  <span className="text-xs font-medium text-slate-400 mb-0.5">
                    {dayNames[idx]}
                  </span>
                  <div
                    title={`${d.dateStr}${hasCheckIn ? ": " + history[d.dateStr].mood : ""}`}
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-xs transition-all ${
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

      <div className="mood-options" role="group" aria-labelledby="daily-mood-title">
        {MOODS.map((id) => (
          <button
            key={id}
            type="button"
            className="mood-option"
            aria-pressed={mood === id}
            onClick={() => {
              setMood(id);
              setSaved(false);
              setIsEditing(true);
            }}
          >
            <MoodIllustration mood={id} className="mood-picture" />
            <span>{t(`mood.${id}`)}</span>
            {mood === id && <Check className="mood-tick" size={15} aria-hidden="true" />}
          </button>
        ))}
      </div>

      {/* Factor and Save Panel */}
      {mood && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {t("mood.factorTitle")}
            </p>
            {MOODS.includes(mood) && (
              <span className="text-xs text-slate-700 dark:text-slate-300 italic font-medium">
                "{t(`mood.insight.${mood}`)}"
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {FACTORS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={factor === id}
                onClick={() => {
                  setFactor(factor === id ? "" : id);
                  setSaved(false);
                  setIsEditing(true);
                }}
                className={`min-h-10 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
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
                disabled={saving || (saved && !isEditing)}
                className={`mood-save-button min-h-11 px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-all shadow-xs ${
                  saved && !isEditing
                    ? "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-default"
                    : "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:opacity-90 active:scale-95"
                }`}
              >
                {saving ? (lang === "en" ? "Saving…" : "กำลังบันทึก…") : saved && !isEditing ? (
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
