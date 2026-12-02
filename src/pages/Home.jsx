import React, { useState, useMemo, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ClipboardList,
  ArrowRight,
  ShieldCheck,
  Phone,
  ChevronDown,
  ChevronUp,
  Clock,
  History as HistoryIcon,
  Info,
  Sunrise,
  Sun,
  Sunset,
  Moon,
} from "lucide-react";
import StatsDashboard from "@/components/StatsDashboard";
import MoodCheckInCard from "@/components/MoodCheckInCard";
import BreathingExerciseModal from "@/components/BreathingExerciseModal";
import GroundingModal from "@/components/GroundingModal";
import WorryReleaseModal from "@/components/WorryReleaseModal";
import ScenicBackdrop from "@/components/ScenicBackdrop";
import "@/styles/home.css";
import { useTranslation } from "@/lib/i18n";

function SoftWellnessIcon({ variant, className = "h-6 w-6" }) {
  const common = { className, viewBox: "0 0 48 48", fill: "none", xmlns: "http://www.w3.org/2000/svg", "aria-hidden": "true" };
  const stroke = { stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" };
  if (variant === "wind") return <svg {...common}><path d="M6 17h19c4.6 0 7-2.1 7-5.2 0-2.8-2.2-4.8-5-4.8-2.4 0-4.3 1.3-5.1 3.2" {...stroke}/><path d="M6 24h29c4.5 0 7 2 7 5.2 0 2.9-2.2 5-5 5-2.4 0-4.4-1.4-5.1-3.4" {...stroke}/><path d="M6 31h13" {...stroke}/><path d="M34 12.5c1.4 1 2.1 2.4 2.1 4.2" {...stroke} opacity=".45"/><circle cx="39" cy="10" r="2.2" fill="currentColor" opacity=".18"/></svg>;
  if (variant === "leaf") return <svg {...common}><path d="M24 40V17" {...stroke}/><path d="M24 25C17 24 12 19.5 12 12c7.4.1 12 4.1 12 11" fill="currentColor" opacity=".13"/><path d="M24 25C17 24 12 19.5 12 12c7.4.1 12 4.1 12 11Z" {...stroke}/><path d="M24 31c1.5-7 6.5-11 13-10.5-.7 7.3-5.1 11.3-13 12" fill="currentColor" opacity=".13"/><path d="M24 31c1.5-7 6.5-11 13-10.5-.7 7.3-5.1 11.3-13 12Z" {...stroke}/><path d="M17 40h14" {...stroke} opacity=".5"/></svg>;
  if (variant === "sparkle") return <svg {...common}><path d="M24 5l3.6 13.4L41 22l-13.4 3.6L24 39l-3.6-13.4L7 22l13.4-3.6L24 5Z" fill="currentColor" opacity=".12"/><path d="M24 5l3.6 13.4L41 22l-13.4 3.6L24 39l-3.6-13.4L7 22l13.4-3.6L24 5Z" {...stroke}/><path d="M39 31v8M35 35h8" {...stroke}/><circle cx="11" cy="10" r="2.2" fill="currentColor" opacity=".5"/></svg>;
  if (variant === "sound") return <svg {...common}><path d="M7 27h7l8 7V14l-8 7H7v6Z" fill="currentColor" opacity=".12"/><path d="M7 27h7l8 7V14l-8 7H7v6Z" {...stroke}/><path d="M28 20c4 2.6 4 5.4 0 8" {...stroke}/><path d="M34 16c7.5 5 7.5 11 0 16" {...stroke}/><path d="M38 12c10 7.5 10 16.5 0 24" {...stroke} opacity=".35"/><circle cx="10" cy="38" r="2" fill="currentColor" opacity=".25"/></svg>;
  if (variant === "people") return <svg {...common}><circle cx="18" cy="16" r="5.5" fill="currentColor" opacity=".13"/><circle cx="31.5" cy="17.5" r="4.3" fill="currentColor" opacity=".13"/><circle cx="18" cy="16" r="5.5" {...stroke}/><circle cx="31.5" cy="17.5" r="4.3" {...stroke}/><path d="M8 38c.7-7.4 4.2-11.8 10-11.8S27.3 30.6 28 38" {...stroke}/><path d="M28 28.5c5.5-1.6 10 2 11.5 9.5" {...stroke}/><path d="M13 34.5c3.2-1.8 6.9-1.8 10.2 0" {...stroke} opacity=".35"/></svg>;
  if (variant === "shield") return <svg {...common}><path d="M24 5.5 38 11v10.5c0 9.2-5.8 16.1-14 20.5-8.2-4.4-14-11.3-14-20.5V11l14-5.5Z" fill="currentColor" opacity=".11"/><path d="M24 5.5 38 11v10.5c0 9.2-5.8 16.1-14 20.5-8.2-4.4-14-11.3-14-20.5V11l14-5.5Z" {...stroke}/><path d="m16.5 23.5 5.2 5.2 10.1-11" {...stroke}/><path d="M17 12.5c4.7 1.8 9.3 1.8 14 0" {...stroke} opacity=".3"/><circle cx="34.5" cy="12" r="2" fill="currentColor" opacity=".5"/></svg>;
  return <svg {...common}><circle cx="24" cy="24" r="12" {...stroke}/></svg>;
}

const STUDIO_TOOLS = [
  { id: "breathing", icon: "wind", title: "breath.title", en: "Follow a guided breathing rhythm.", th: "ค่อย ๆ หายใจตามจังหวะ" },
  { id: "grounding", icon: "leaf", title: "ground.title", en: "Pause and notice your five senses.", th: "กลับมาอยู่กับปัจจุบันผ่านประสาทสัมผัสทั้งห้า" },
  { id: "thought", icon: "sparkle", title: "worry.title", en: "Put a worry into words.", th: "ลองเขียนสิ่งที่กำลังกังวล" },
  { id: "sounds", icon: "sound", title: "home.ambientSounds", en: "Mix rain, waves and other sounds.", th: "ผสมเสียงฝน คลื่นทะเล และเสียงอื่น ๆ" },
];

function getGreeting(lang) {
  const hour = new Date().getHours();
  if (lang === "en") {
    if (hour >= 5 && hour < 12)
      return { title: "Good morning", icon: Sunrise, message: "Start your day with a calm mind and gentle breath." };
    if (hour >= 12 && hour < 17)
      return { title: "Good afternoon", icon: Sun, message: "Take a pause in your day to check in with yourself." };
    if (hour >= 17 && hour < 21)
      return { title: "Good evening", icon: Sunset, message: "How was your day? Let your body and mind unwind." };
    return { title: "Good night", icon: Moon, message: "Set down the worries of the day and rest gently." };
  } else {
    if (hour >= 5 && hour < 12)
      return { title: "อรุณสวัสดิ์", icon: Sunrise, message: "เริ่มต้นวันใหม่อย่างอ่อนโยนและใจดีกับตัวเองนะ" };
    if (hour >= 12 && hour < 17)
      return { title: "สวัสดีตอนบ่าย", icon: Sun, message: "พักสักนิดระหว่างวัน เพื่อดูแลใจและเติมพลัง" };
    if (hour >= 17 && hour < 21)
      return { title: "สวัสดีตอนเย็น", icon: Sunset, message: "วันนี้เป็นอย่างไรบ้าง? มาผ่อนคลายความเหนื่อยล้ากันนะ" };
    return { title: "ราตรีสวัสดิ์", icon: Moon, message: "คืนนี้วางเรื่องหนักใจลง แล้วพักผ่อนให้สบายใจนะ" };
  }
}

function getFormattedDate(lang) {
  const now = new Date();
  if (lang === "en") {
    return now.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  }
  return now.toLocaleDateString("th-TH", { weekday: "long", day: "numeric", month: "long" });
}

function recommendToolForMood(mood, hour = new Date().getHours()) {
  const night = hour >= 19 || hour < 5;
  if (mood === "worried" || mood === "stressed") return "breathing";
  if (mood === "sad" || mood === "heavy") return night ? "sounds" : "thought";
  if (night) return "sounds";
  if (hour >= 5 && hour < 11) return "grounding";
  return mood === "great" || mood === "good" ? "grounding" : "breathing";
}

export default function Home() {
  const { t, lang } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const spotlightRef = useRef(null);
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [groundingOpen, setGroundingOpen] = useState(false);
  const [worryOpen, setWorryOpen] = useState(false);
  const [showInsights, setShowInsights] = useState(false);
  const [recommendation, setRecommendation] = useState(null);

  const greeting = useMemo(() => getGreeting(lang), [lang]);
  const formattedDate = useMemo(() => getFormattedDate(lang), [lang]);
  const GreetingIcon = greeting.icon;

  const handleOpenSounds = () => {
    window.dispatchEvent(new Event("safespace:open-sounds"));
  };

  const openTool = (toolId) => {
    setRecommendation(null);
    if (toolId === "breathing") setBreathingOpen(true);
    else if (toolId === "grounding") setGroundingOpen(true);
    else if (toolId === "thought") setWorryOpen(true);
    else if (toolId === "sounds") handleOpenSounds();
  };

  useEffect(() => {
    const toolId = location.state?.safeSpaceOpenTool;
    if (!toolId) return;
    setRecommendation(null);
    if (toolId === "breathing") setBreathingOpen(true);
    else if (toolId === "grounding") setGroundingOpen(true);
    else if (toolId === "thought") setWorryOpen(true);
    else if (toolId === "sounds") handleOpenSounds();
    navigate("/", { replace: true, state: null });
  }, [location.state, navigate]);

  useEffect(() => {
    const handleMoodSaved = (event) => {
      const mood = event.detail?.mood;
      if (!mood) return;
      const tool = recommendToolForMood(mood);
      setRecommendation({ mood, tool });
      window.requestAnimationFrame(() => {
        const target = document.querySelector(`[data-tool-id="${tool}"]`);
        target?.scrollIntoView({ behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center", inline: "nearest" });
      });
    };
    window.addEventListener("safespace:mood-saved", handleMoodSaved);
    return () => window.removeEventListener("safespace:mood-saved", handleMoodSaved);
  }, []);

  useEffect(() => {
    if (!recommendation) return undefined;
    let frame = 0;
    const updateSpotlight = () => {
      const target = document.querySelector(`[data-tool-id="${recommendation.tool}"]`);
      const overlay = spotlightRef.current;
      if (!target || !overlay) return;
      const bounds = target.getBoundingClientRect();
      overlay.style.setProperty("--focus-x", `${bounds.left + bounds.width / 2}px`);
      overlay.style.setProperty("--focus-y", `${bounds.top + bounds.height / 2}px`);
      overlay.style.setProperty("--focus-rx", `${bounds.width / 2 + 18}px`);
      overlay.style.setProperty("--focus-ry", `${bounds.height / 2 + 16}px`);
    };
    const scheduleUpdate = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(updateSpotlight);
    };
    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [recommendation]);

  const suggestedTool = STUDIO_TOOLS.find((tool) => tool.id === recommendation?.tool);
  const suggestedToolTitle = suggestedTool ? t(suggestedTool.title) : "";
  const moodTitle = recommendation ? t(`mood.${recommendation.mood}`) : "";

  return (
    <div className="home-page space-y-6 md:space-y-8 max-w-5xl mx-auto pb-6">
      <header className="welcome-landscape">
        <ScenicBackdrop className="welcome-scenery" />
        <div className="welcome-copy">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <GreetingIcon size={18} aria-hidden="true" /> {formattedDate}
          </div>
          <h1>{greeting.title}</h1>
          <p>{greeting.message}</p>
        </div>
        <a href="tel:1323" className="welcome-support">
          <Phone size={16} aria-hidden="true" />
          <span>{lang === "en" ? "Hotline 1323" : "สายด่วนสุขภาพจิต 1323"}</span>
          <span className="support-hours">{lang === "en" ? "Free 24/7" : "โทรฟรี 24 ชม."}</span>
        </a>
      </header>

      <MoodCheckInCard />

      <div className="grid gap-5 md:grid-cols-2">
        <section className="assessment-summary">
          <ClipboardList className="assessment-mark" aria-hidden="true" strokeWidth={1} />
          <div className="relative">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Clock size={16} aria-hidden="true" />
              {lang === "en" ? "21 questions · About 5 minutes" : "21 คำถาม · ประมาณ 5 นาที"}
            </p>
            <h2 className="mt-6 text-3xl font-bold leading-tight">
              {lang === "en" ? "Wellbeing assessment" : "แบบประเมินสุขภาวะ"}
            </h2>
            <p className="mt-3 max-w-sm leading-relaxed">
              {lang === "en"
                ? "Reflect on how you’ve been feeling and explore a next step that fits you."
                : "สำรวจความรู้สึกในช่วงที่ผ่านมา แล้วเลือกวิธีดูแลใจที่เหมาะกับคุณ"}
            </p>
          </div>
          <div className="relative mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/assessment" className="assessment-start">
              {t("home.cta.assessment")}
            </Link>
            <Link to="/history" className="assessment-history">
              <HistoryIcon size={16} aria-hidden="true" /> {t("nav.history")}
            </Link>
          </div>
        </section>

        <section id="self-care-tools" className="studio-panel scroll-mt-24">
          <h2 className="mb-2 text-xl font-bold">
            {lang === "en" ? "Self-care studio" : "สตูดิโอดูแลใจ"}
          </h2>
          {STUDIO_TOOLS.map((tool) => (
            <button
              key={tool.id}
              type="button"
              data-tool-id={tool.id}
              className="studio-tool"
              data-suggested={recommendation?.tool === tool.id}
              onClick={() => openTool(tool.id)}
            >
              <span className="studio-symbol"><SoftWellnessIcon variant={tool.icon} /></span>
              <span>
                <span className="block font-semibold">{t(tool.title)}</span>
                <span className="studio-description">{lang === "en" ? tool.en : tool.th}</span>
              </span>
            </button>
          ))}
        </section>
      </div>

      {/* Secondary App Hub (Community & Resources) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Community Card */}
        <Link
          to="/community"
          className="group relative overflow-hidden rounded-3xl p-5 md:p-6 bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 hover:border-sky-400/50 transition-all hover:shadow-md flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-500/10 text-sky-600 dark:text-sky-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <SoftWellnessIcon variant="people" className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                {lang === "en" ? "Safe & Anonymous" : "ปลอดภัยและไม่ระบุตัวตน"}
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t("home.features.community.title")}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {lang === "en" ? "Share your feelings and support other youth." : "แบ่งปันความรู้สึก และรับฟังกำลังใจจากเพื่อนร่วมทาง"}
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-sky-500 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
        </Link>

        {/* Resources & Hotlines Card */}
        <Link
          to="/resources"
          className="group relative overflow-hidden rounded-3xl p-5 md:p-6 bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-400/50 transition-all hover:shadow-md flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <SoftWellnessIcon variant="shield" className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {lang === "en" ? "24/7 Crisis Support" : "สายด่วนและคำแนะนำ 24 ชม."}
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t("home.features.resources.title")}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {lang === "en" ? "Trusted mental health contacts and self-help guides." : "เบอร์ติดต่อกรมสุขภาพจิตและแหล่งความรู้ดูแลใจ"}
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
        </Link>
      </div>

      {/* Expandable public mental health data. Keep the existing one-tap show/hide entry point. */}
      <section className="overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/70 shadow-[0_18px_55px_-38px_rgba(35,48,90,.35)] backdrop-blur-xl transition-all dark:border-slate-700/70 dark:bg-slate-900/55">
        <button
          type="button"
          onClick={() => setShowInsights(!showInsights)}
          aria-expanded={showInsights}
          className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-white/70 dark:hover:bg-slate-800/50 md:px-6"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 via-indigo-50 to-violet-100 text-indigo-600 shadow-inner dark:from-sky-400/15 dark:via-indigo-400/10 dark:to-violet-400/15 dark:text-sky-200">
              <Info className="h-5 w-5" />
            </div>
            <div>
              <p className="mb-0.5 text-[10px] font-bold uppercase tracking-[.17em] text-indigo-500 dark:text-indigo-300">
                {lang === "en" ? "Understand the bigger picture" : "มองภาพรวมสุขภาพใจ"}
              </p>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 md:text-base">
                {lang === "en" ? "Mental health in Thailand" : "สุขภาพจิตในประเทศไทย"}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {lang === "en" ? "Department of Mental Health data · 2022–2024" : "ข้อมูลกรมสุขภาพจิต · พ.ศ. 2565–2567"}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 rounded-full border border-slate-200/80 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition group-hover:border-indigo-200 group-hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:group-hover:text-indigo-200">
            <span>{showInsights ? (lang === "en" ? "Hide" : "ซ่อน") : (lang === "en" ? "View" : "ดูสถิติ")}</span>
            {showInsights ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        <AnimatePresence>
          {showInsights && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-5 border-t border-slate-200/70 bg-gradient-to-b from-white/65 to-sky-50/35 p-4 dark:border-slate-800/80 dark:from-slate-900/30 dark:to-indigo-950/15 md:space-y-6 md:p-6"
            >
              <div className="flex flex-col gap-2 rounded-2xl border border-indigo-100/80 bg-gradient-to-r from-indigo-50/80 via-white/75 to-sky-50/80 p-4 dark:border-indigo-400/10 dark:from-indigo-400/10 dark:via-slate-900/40 dark:to-sky-400/10 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t("home.why.title")}</h4>
                  <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-400">{t("home.why.subtitle")}</p>
                </div>
                <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[10px] font-semibold text-slate-500 shadow-sm dark:bg-slate-800/80 dark:text-slate-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  {lang === "en" ? "Public data" : "ข้อมูลสาธารณะ"}
                </span>
              </div>
              <StatsDashboard />

              {/* About link */}
              <div className="pt-2 text-center">
                <a
                  href={`${import.meta.env.BASE_URL}about.html`}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-medium underline transition-colors"
                >
                  {t("home.about.button")}
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Modals */}
      <BreathingExerciseModal open={breathingOpen} onClose={() => setBreathingOpen(false)} />
      <GroundingModal open={groundingOpen} onClose={() => setGroundingOpen(false)} />
      <WorryReleaseModal open={worryOpen} onClose={() => setWorryOpen(false)} />

      {recommendation && createPortal(<>
        <div ref={spotlightRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1000] bg-slate-950/45 backdrop-blur-[2px]" style={{ "--focus-x": "50vw", "--focus-y": "50vh", "--focus-rx": "120px", "--focus-ry": "90px", maskImage: "radial-gradient(ellipse var(--focus-rx) var(--focus-ry) at var(--focus-x) var(--focus-y), transparent 0%, transparent 84%, black 100%)", WebkitMaskImage: "radial-gradient(ellipse var(--focus-rx) var(--focus-ry) at var(--focus-x) var(--focus-y), transparent 0%, transparent 84%, black 100%)", maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }} />
        <aside aria-label={lang === "en" ? "Suggested tool" : "เครื่องมือแนะนำ"} className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-1/2 z-[1001] max-h-[min(19rem,calc(100dvh-7rem))] w-[min(23rem,calc(100vw-2rem))] -translate-x-1/2 overflow-y-auto rounded-3xl border border-white/80 bg-white/95 p-5 text-slate-900 shadow-2xl shadow-slate-950/25 backdrop-blur-xl md:bottom-5 dark:border-slate-700 dark:bg-slate-900/95 dark:text-white">
          <p aria-live="polite" className="text-[10px] font-bold uppercase tracking-[.16em] text-violet-600 dark:text-violet-300">{lang === "en" ? "A gentle suggestion" : "คำแนะนำเบา ๆ"}</p>
          <h2 className="mt-1 text-lg font-bold">{suggestedToolTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{lang === "en" ? `You checked in as ${moodTitle}. Based on your mood and the time of day, this tool may feel helpful. It is only a suggestion.` : `คุณบันทึกอารมณ์ว่า “${moodTitle}” จากอารมณ์และช่วงเวลานี้ เครื่องมือนี้อาจเหมาะกับคุณ เป็นเพียงคำแนะนำเท่านั้น`}</p>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{lang === "en" ? "Tap the highlighted tool to open it." : "แตะเครื่องมือที่ไฮไลต์เพื่อเปิดใช้"}</p>
          <button type="button" onClick={() => setRecommendation(null)} className="mt-4 min-h-10 w-full rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200">{lang === "en" ? "Okay, got it" : "เข้าใจแล้ว"}</button>
        </aside>
      </>, document.body)}
    </div>
  );
}
