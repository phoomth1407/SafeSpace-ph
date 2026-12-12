import React, { useState, useMemo, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ClipboardList,
  ArrowRight,
  Heart,
  ShieldCheck,
  Sparkles,
  Brain,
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
import FloatingOrbs from "@/components/FloatingOrbs";
import MagneticButton from "@/components/MagneticButton";
import ScenicBackdrop from "@/components/ScenicBackdrop";
import { useTranslation } from "@/lib/i18n";

function SoftWellnessIcon({ variant, className = "h-6 w-6" }) {
  /** @type {React.SVGProps<SVGSVGElement>} */
  const common = { className, viewBox: "0 0 48 48", fill: "none", xmlns: "http://www.w3.org/2000/svg", "aria-hidden": "true" };
  /** @type {React.SVGAttributes<SVGElement>} */
  const stroke = { stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" };
  if (variant === "wind") return <svg {...common}><path d="M6 17h19c4.6 0 7-2.1 7-5.2 0-2.8-2.2-4.8-5-4.8-2.4 0-4.3 1.3-5.1 3.2" {...stroke}/><path d="M6 24h29c4.5 0 7 2 7 5.2 0 2.9-2.2 5-5 5-2.4 0-4.4-1.4-5.1-3.4" {...stroke}/><path d="M6 31h13" {...stroke}/><path d="M34 12.5c1.4 1 2.1 2.4 2.1 4.2" {...stroke} opacity=".45"/><circle cx="39" cy="10" r="2.2" fill="currentColor" opacity=".18"/></svg>;
  if (variant === "leaf") return <svg {...common}><path d="M24 40V17" {...stroke}/><path d="M24 25C17 24 12 19.5 12 12c7.4.1 12 4.1 12 11" fill="currentColor" opacity=".13"/><path d="M24 25C17 24 12 19.5 12 12c7.4.1 12 4.1 12 11Z" {...stroke}/><path d="M24 31c1.5-7 6.5-11 13-10.5-.7 7.3-5.1 11.3-13 12" fill="currentColor" opacity=".13"/><path d="M24 31c1.5-7 6.5-11 13-10.5-.7 7.3-5.1 11.3-13 12Z" {...stroke}/><path d="M17 40h14" {...stroke} opacity=".5"/></svg>;
  if (variant === "sparkle") return <svg {...common}><path d="M24 5l3.6 13.4L41 22l-13.4 3.6L24 39l-3.6-13.4L7 22l13.4-3.6L24 5Z" fill="currentColor" opacity=".12"/><path d="M24 5l3.6 13.4L41 22l-13.4 3.6L24 39l-3.6-13.4L7 22l13.4-3.6L24 5Z" {...stroke}/><path d="M39 31v8M35 35h8" {...stroke}/><circle cx="11" cy="10" r="2.2" fill="currentColor" opacity=".5"/></svg>;
  if (variant === "sound") return <svg {...common}><path d="M7 27h7l8 7V14l-8 7H7v6Z" fill="currentColor" opacity=".12"/><path d="M7 27h7l8 7V14l-8 7H7v6Z" {...stroke}/><path d="M28 20c4 2.6 4 5.4 0 8" {...stroke}/><path d="M34 16c7.5 5 7.5 11 0 16" {...stroke}/><path d="M38 12c10 7.5 10 16.5 0 24" {...stroke} opacity=".35"/><circle cx="10" cy="38" r="2" fill="currentColor" opacity=".25"/></svg>;
  if (variant === "people") return <svg {...common}><circle cx="18" cy="16" r="5.5" fill="currentColor" opacity=".13"/><circle cx="31.5" cy="17.5" r="4.3" fill="currentColor" opacity=".13"/><circle cx="18" cy="16" r="5.5" {...stroke}/><circle cx="31.5" cy="17.5" r="4.3" {...stroke}/><path d="M8 38c.7-7.4 4.2-11.8 10-11.8S27.3 30.6 28 38" {...stroke}/><path d="M28 28.5c5.5-1.6 10 2 11.5 9.5" {...stroke}/><path d="M13 34.5c3.2-1.8 6.9-1.8 10.2 0" {...stroke} opacity=".35"/></svg>;
  if (variant === "shield") return <svg {...common}><path d="M24 5.5 38 11v10.5c0 9.2-5.8 16.1-14 20.5-8.2-4.4-14-11.3-14-20.5V11l14-5.5Z" fill="currentColor" opacity=".11"/><path d="M24 5.5 38 11v10.5c0 9.2-5.8 16.1-14 20.5-8.2-4.4-14-11.3-14-20.5V11l14-5.5Z" {...stroke}/><path d="m16.5 23.5 5.2 5.2 10.1-11" {...stroke}/><path d="M17 12.5c4.7 1.8 9.3 1.8 14 0" {...stroke} opacity=".3"/><circle cx="34.5" cy="12" r="2" fill="currentColor" opacity=".5"/></svg>;
  return <svg {...common}><circle cx="24" cy="24" r="12" {...stroke}/></svg>;
}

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
  const studioRef = useRef(null);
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

  const suggestedToolTitle = recommendation?.tool === "breathing" ? t("breath.title")
    : recommendation?.tool === "grounding" ? t("ground.title")
      : recommendation?.tool === "thought" ? t("worry.title")
        : recommendation?.tool === "sounds" ? (lang === "en" ? "Ambient Sounds" : "เสียงบรรยากาศ") : "";
  const moodTitle = recommendation ? t(`mood.${recommendation.mood}`) : "";

  return (
    <div className="home-page space-y-6 md:space-y-8 max-w-5xl mx-auto pb-6">
      {/* App Top Welcome & Emergency Quick Assist Bar */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{formattedDate}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1 text-rose-500 font-semibold">
              <Heart className="w-3 h-3 fill-rose-500" /> SafeSpace
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5 flex items-center gap-2">
            <span>{greeting.title}</span>
            <span className="relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-[1.15rem] bg-gradient-to-br from-white via-sky-50 to-violet-100 text-sky-600 shadow-[0_8px_22px_rgba(59,130,246,.16)] ring-1 ring-white/90 dark:from-sky-300/20 dark:via-indigo-300/10 dark:to-violet-300/20 dark:text-sky-200 dark:ring-white/10" aria-hidden="true">
              <span className="absolute -right-2 -top-2 h-8 w-8 rounded-full bg-sky-200/60 blur-md dark:bg-sky-300/20" />
              <GreetingIcon className="relative z-10 h-[1.35rem] w-[1.35rem]" strokeWidth={1.9} />
            </span>
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {greeting.message}
          </p>
        </div>

        {/* Emergency Hotline Quick Access Pill */}
        <a
          href="tel:1323"
          title={lang === "en" ? "Emergency Hotline 1323" : "สายด่วนสุขภาพจิต 1323"}
          className="self-start sm:self-auto inline-flex items-center gap-2 bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20 text-red-600 dark:text-red-300 border border-red-200/80 dark:border-red-500/20 px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all shadow-xs shrink-0"
        >
          <div className="w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center animate-pulse">
            <Phone className="w-3 h-3" />
          </div>
          <div>
            <div className="text-[11px] leading-tight font-bold">
              {lang === "en" ? "Hotline 1323" : "สายด่วนสุขภาพจิต 1323"}
            </div>
            <div className="text-[10px] text-red-500/80 dark:text-red-300/80 leading-tight">
              {lang === "en" ? "Free 24/7 Support" : "โทรฟรี ปรึกษา 24 ชม."}
            </div>
          </div>
        </a>
      </section>

      {/* Daily Mood & 7-Day Habit Tracker Card */}
      <MoodCheckInCard />

      {/* Main Core Application Dashboard (Bento Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Column: Primary Assessment Hero Hub (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-900/40 dark:bg-slate-900/40 p-6 md:p-8 shadow-xl shadow-slate-950/10 min-h-[360px]">
          <ScenicBackdrop className="absolute inset-0 w-full h-full object-cover opacity-80" />
          <FloatingOrbs />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent pointer-events-none" />

          {/* Top Badge */}
          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 bg-white/10 dark:bg-white/10 text-slate-100 text-xs px-3 py-1 rounded-full border border-white/20 backdrop-blur-md shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-rose-300" />
              <span>{lang === "en" ? "Self-Screening Assessment" : "แบบประเมินสุขภาวะเบื้องต้น"}</span>
            </div>

            <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-3 leading-tight tracking-tight">
              {t("home.title1")}{" "}
              <span className="bg-gradient-to-r from-rose-300 via-purple-300 to-sky-300 bg-clip-text text-transparent">
                {t("home.title2")}
              </span>
            </h2>

            <p className="text-xs md:text-sm text-slate-200/90 mt-2.5 max-w-lg leading-relaxed">
              {lang === "en"
                ? "Answer 21 thoughtful questions in a warm, confidential environment. Receive personalized AI insights and guidance tailored for you."
                : "สำรวจอารมณ์ของคุณผ่านคำถาม 21 ข้อในพื้นที่ที่ปลอดภัย รับผลวิเคราะห์และคำแนะนำเฉพาะบุคคลจาก AI เพื่อเข้าใจตนเองมากยิ่งขึ้น"}
            </p>

            {/* Micro Feature Badges */}
            <div className="flex flex-wrap items-center gap-2 mt-4 text-[11px] font-medium text-slate-200">
              <span className="inline-flex items-center gap-1 bg-slate-900/60 backdrop-blur-sm px-2.5 py-1 rounded-xl border border-white/10">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {lang === "en" ? "100% Anonymous" : "นิรนาม 100%"}
              </span>
              <span className="inline-flex items-center gap-1 bg-slate-900/60 backdrop-blur-sm px-2.5 py-1 rounded-xl border border-white/10">
                <Clock className="w-3.5 h-3.5 text-sky-400" />
                {lang === "en" ? "~5 Minutes" : "~5 นาที"}
              </span>
              <span className="inline-flex items-center gap-1 bg-slate-900/60 backdrop-blur-sm px-2.5 py-1 rounded-xl border border-white/10">
                <Brain className="w-3.5 h-3.5 text-purple-400" />
                {lang === "en" ? "AI Insights" : "วิเคราะห์ด้วย AI"}
              </span>
            </div>
          </div>

          {/* Action Button Row */}
          <div className="relative z-10 flex flex-wrap items-center gap-3 mt-6 pt-4 border-t border-white/15">
            <MagneticButton>
              <Link
                to="/assessment"
                className="group inline-flex items-center gap-2 bg-white text-slate-950 font-bold text-sm px-5 py-3 rounded-2xl hover:bg-slate-100 transition-all shadow-lg hover:shadow-xl active:scale-95"
              >
                <ClipboardList className="w-4 h-4 text-rose-500" />
                {t("home.cta.assessment")}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </MagneticButton>

            <Link
              to="/history"
              className="hero-history-button inline-flex items-center gap-1.5 text-xs px-3.5 py-2.5 rounded-xl backdrop-blur-md border transition-all"
            >
              <HistoryIcon className="w-3.5 h-3.5 text-white/90" />
              <span className="text-white font-semibold">{t("nav.history")}</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Interactive Self-Care Studio (5 cols - 2x2 Grid) */}
        <div ref={studioRef} id="self-care-tools" className="lg:col-span-5 flex flex-col justify-between gap-3 scroll-mt-24">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                {lang === "en" ? "Self-Care Studio" : "สตูดิโอดูแลใจ"}
              </h3>
            </div>
            <span className="text-xs text-slate-400">
              {lang === "en" ? "Quick exercises" : "เครื่องมือด่วน"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 flex-1">
            {/* Tool 1: Guided Breathing */}
            <motion.button
              type="button"
              data-tool-id="breathing"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => openTool("breathing")}
              className={`flex flex-col justify-between p-4 rounded-3xl bg-white dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 hover:border-sky-400/60 dark:hover:border-sky-500/40 text-left transition-all shadow-xs hover:shadow-md group ${recommendation?.tool === "breathing" ? "ring-4 ring-sky-300/90 shadow-xl shadow-sky-900/20" : ""}`}
            >
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-2xl bg-sky-100 dark:bg-sky-500/10 text-sky-600 dark:text-sky-300 flex items-center justify-center p-2 group-hover:scale-110 transition-transform">
                  <SoftWellnessIcon variant="wind" className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-semibold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 px-2 py-0.5 rounded-full border border-sky-500/20">
                  {lang === "en" ? "2 min" : "2 นาที"}
                </span>
              </div>
              <div className="mt-4">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-tight">
                  {t("breath.title")}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {lang === "en" ? "Box & 4-7-8 breathing to calm your nervous system." : "ฝึกหายใจเข้า-ออก ปรับจังหวะชีพจรเพื่อคลายกังวล"}
                </p>
              </div>
            </motion.button>

            {/* Tool 2: Grounding Exercise */}
            <motion.button
              type="button"
              data-tool-id="grounding"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => openTool("grounding")}
              className={`flex flex-col justify-between p-4 rounded-3xl bg-white dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-400/60 dark:hover:border-emerald-500/40 text-left transition-all shadow-xs hover:shadow-md group ${recommendation?.tool === "grounding" ? "ring-4 ring-emerald-300/90 shadow-xl shadow-emerald-900/20" : ""}`}
            >
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 flex items-center justify-center p-2 group-hover:scale-110 transition-transform">
                  <SoftWellnessIcon variant="leaf" className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  5-4-3-2-1
                </span>
              </div>
              <div className="mt-4">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-tight">
                  {t("ground.title")}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {lang === "en" ? "Reconnect with reality through your 5 senses." : "ดึงสติกลับสู่ปัจจุบันผ่านประสาทสัมผัสทั้ง 5"}
                </p>
              </div>
            </motion.button>

            {/* Tool 3: Worry Release */}
            <motion.button
              type="button"
              data-tool-id="thought"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => openTool("thought")}
              className={`flex flex-col justify-between p-4 rounded-3xl bg-white dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 hover:border-violet-400/60 dark:hover:border-violet-500/40 text-left transition-all shadow-xs hover:shadow-md group ${recommendation?.tool === "thought" ? "ring-4 ring-violet-300/90 shadow-xl shadow-violet-900/20" : ""}`}
            >
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-2xl bg-violet-100 dark:bg-violet-500/10 text-violet-600 dark:text-violet-300 flex items-center justify-center p-2 group-hover:scale-110 transition-transform">
                  <SoftWellnessIcon variant="sparkle" className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-semibold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-500/10 px-2 py-0.5 rounded-full border border-violet-500/20">
                  {lang === "en" ? "Let Go" : "ปลดปล่อย"}
                </span>
              </div>
              <div className="mt-4">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-tight">
                  {t("worry.title")}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {lang === "en" ? "Check in, write it out, and choose a gentle way to pause." : "สำรวจใจ เขียนสิ่งที่ค้างอยู่ แล้วเลือกวิธีพักอย่างอ่อนโยน"}
                </p>
              </div>
            </motion.button>

            {/* Tool 4: Ambient Sound Mixer */}
            <motion.button
              type="button"
              data-tool-id="sounds"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => openTool("sounds")}
              className={`flex flex-col justify-between p-4 rounded-3xl bg-white dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 hover:border-amber-400/60 dark:hover:border-amber-500/40 text-left transition-all shadow-xs hover:shadow-md group ${recommendation?.tool === "sounds" ? "ring-4 ring-amber-300/90 shadow-xl shadow-amber-900/20" : ""}`}
            >
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-300 flex items-center justify-center p-2 group-hover:scale-110 transition-transform">
                  <SoftWellnessIcon variant="sound" className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                  Audio
                </span>
              </div>
              <div className="mt-4">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-tight">
                  {lang === "en" ? "Ambient Sounds" : "เสียงบำบัด & ผ่อนคลาย"}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {lang === "en" ? "Rain, ocean waves, singing bowl, and gentle lofi." : "เสียงฝน คลื่นทะเล ขันทิเบต และดนตรี Lo-Fi ผ่อนคลาย"}
                </p>
              </div>
            </motion.button>
          </div>
        </div>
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
