import { deviceVersion, rememberGuestResult } from "@/lib/devicePrivacy";
import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, Check, Heart, LogIn, UserPlus, Sparkles, Shield, User as UserIcon, ShieldAlert, Home as HomeIcon, GraduationCap, Users as UsersIcon, Apple } from "lucide-react";
import { assessmentCategories } from "@/lib/assessmentQuestions";
import { ASSESSMENT_POLICY_EN, ASSESSMENT_POLICY_TH, ASSESSMENT_POLICY_VERSION } from "@/lib/assessmentPolicy";
import { useAuth } from "@/lib/AuthContext";
import { appClient } from "@/api/appClient";
import { supabase } from "@/lib/supabaseClient";
import { useTranslation } from "@/lib/i18n";
import Mascot from "@/components/Mascot";
import PolicyConsentModal from "@/components/PolicyConsentModal";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const iconMap = { User: UserIcon, ShieldAlert, Home: HomeIcon, GraduationCap, Users: UsersIcon, Apple, Sparkles };

const ageFromBirthDate = (value) => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) return null;
  const today = new Date();
  let age = today.getFullYear() - year;
  if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) age -= 1;
  return age;
};

const localDateString = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

function isValidDraft(draft) {
  if (draft?.consentVersion !== ASSESSMENT_POLICY_VERSION || !["chapter", "questions"].includes(draft.step)) return false;
  const current = assessmentCategories[draft.currentCategory]?.questions.th[draft.currentQuestion];
  if (!current || !draft.answers || typeof draft.answers !== "object" || Array.isArray(draft.answers)) return false;
  return Object.entries(draft.answers).every(([key, index]) => {
    const [category, question] = key.split("-").map(Number);
    return key === `${category}-${question}`
      && Number.isInteger(index)
      && Boolean(assessmentCategories[category]?.questions.th[question]?.options[index]);
  });
}

export default function Assessment({ draftRef }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [choosing, setChoosing] = useState(() => isValidDraft(draftRef.current));

  if (!choosing) return <AssessmentSession draftRef={draftRef} />;
  return (
    <AlertDialog open onOpenChange={(open) => { if (!open) setChoosing(false); }}>
      <AlertDialogContent
        className="w-[calc(100%-2rem)] rounded-2xl"
        onEscapeKeyDown={(event) => {
          event.preventDefault();
          navigate("/", { replace: true });
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{t("assess.resume.title")}</AlertDialogTitle>
          <AlertDialogDescription>{t("assess.resume.description")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction className="border border-input bg-background text-foreground hover:bg-accent" onClick={() => { draftRef.current = null; }}>
            {t("assess.resume.restart")}
          </AlertDialogAction>
          <AlertDialogCancel className="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground">
            {t("assess.resume.continue")}
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function GuestSharingDialog({ lang, initialChoice, onConfirm, onBack }) {
  const [choice, setChoice] = useState(initialChoice);
  return (
    <AlertDialog open onOpenChange={(open) => { if (!open) onBack(); }}>
      <AlertDialogContent
        overlayClassName="z-[1200] bg-slate-950/40 backdrop-blur-md"
        className="z-[1201] max-h-[88dvh] w-[calc(100%_-_2rem)] overflow-y-auto overscroll-contain rounded-2xl p-5"
      >
        <AlertDialogHeader>
          <AlertDialogTitle>
            {lang === "en" ? "Share your risk score with SafeSpace admins?" : "แบ่งปันคะแนนความเสี่ยงกับผู้ดูแล SafeSpace หรือไม่"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {lang === "en" ? "You can take the assessment either way. Choosing No keeps your guest score in this browser." : "คุณทำแบบประเมินได้ทั้งสองกรณี หากเลือกไม่แบ่งปัน คะแนนจะอยู่ในเบราว์เซอร์นี้เท่านั้น"}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <fieldset className="min-w-0 space-y-2">
          <legend className="sr-only">{lang === "en" ? "Score sharing" : "การแบ่งปันคะแนน"}</legend>
          {[true, false].map((value) => (
            <label key={String(value)} className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm font-medium focus-within:ring-2">
              <input type="radio" name="guest-sharing" required value={String(value)}
                checked={choice === value} onChange={() => setChoice(value)}
                className="h-4 w-4 shrink-0 accent-teal-600" />
              {value
                ? (lang === "en" ? "Yes, share my risk score" : "ใช่ แบ่งปันคะแนนความเสี่ยงของฉัน")
                : (lang === "en" ? "No, keep my score private" : "ไม่ เก็บคะแนนของฉันไว้เป็นส่วนตัว")}
            </label>
          ))}
        </fieldset>
        <p className="text-xs leading-relaxed text-muted-foreground">{lang === "en" ? "If you choose Yes, your risk score, risk level, language, date, a random claim-token hash and (if claimed) your account ID are saved. Your answers, name and contact details are not included. You will not see guest history while logged out; if you later sign in on this browser, the score can be added to your account history. SafeSpace administrators can view shared scores." : "หากเลือก “ใช่” ระบบจะบันทึกคะแนน ระดับความเสี่ยง ภาษา วันที่ ค่าแฮชของรหัสเชื่อมโยงแบบสุ่ม และรหัสบัญชีเมื่อเชื่อมโยงแล้ว โดยไม่บันทึกคำตอบ ชื่อ หรือข้อมูลติดต่อ คุณจะไม่เห็นประวัติขณะเป็นผู้เยี่ยมชม แต่หากเข้าสู่ระบบภายหลังจากเบราว์เซอร์นี้ คะแนนอาจถูกเพิ่มในประวัติบัญชี และผู้ดูแล SafeSpace สามารถดูคะแนนที่แบ่งปันได้"}</p>
        <AlertDialogFooter>
          <AlertDialogCancel>{lang === "en" ? "Back" : "กลับ"}</AlertDialogCancel>
          <button type="button" disabled={choice === null} onClick={() => onConfirm(choice)}
            className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-40">
            {lang === "en" ? "Continue" : "ดำเนินการต่อ"}
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function AssessmentSession({ draftRef }) {
  const navigate = useNavigate();
  const { isAuthenticated, user, checkUserAuth } = useAuth();
  const { t, lang } = useTranslation();
  const [draft] = useState(() => isValidDraft(draftRef.current) ? draftRef.current : null);
  const acceptedInTab = draft?.consentVersion === ASSESSMENT_POLICY_VERSION;
  const active = useRef(false);
  useLayoutEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  const [guestMode, setGuestMode] = useState(() => draft?.guestMode || false);
  const [currentCategory, setCurrentCategory] = useState(() => draft?.currentCategory ?? 0);
  const [currentQuestion, setCurrentQuestion] = useState(() => draft?.currentQuestion ?? 0);
  const [answers, setAnswers] = useState(() => draft?.answers ?? {});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [step, setStep] = useState(() => draft?.step ?? "intro");
  const [ageInput, setAgeInput] = useState(() => draft?.ageInput ?? "");
  const [birthDateInput, setBirthDateInput] = useState(user?.birth_date || "");
  const [savingBirthDate, setSavingBirthDate] = useState(false);
  useEffect(() => setBirthDateInput(user?.birth_date || ""), [user?.id, user?.birth_date]);
  useEffect(() => {
    if (isAuthenticated && Number.isInteger(Number(user?.age)) && Number(user.age) >= 13) {
      setAgeInput(String(user.age));
    }
  }, [isAuthenticated, user?.age]);
  const [nationality, setNationality] = useState(() => draft?.nationality ?? "");
  const [hideMali, setHideMali] = useState(false);
  const [privacyAcknowledged, setPrivacyAcknowledged] = useState(acceptedInTab);
  const [sensitiveConsent, setSensitiveConsent] = useState(acceptedInTab);
  const [editingSharing, setEditingSharing] = useState(false);
  const [shareRiskScore, setShareRiskScore] = useState(() => draft?.shareRiskScore ?? null);
  const assessmentPolicyKey = user?.id ? `safespace_assessment_policy_accepted:${user.id}` : null;
  const [policyOpen, setPolicyOpen] = useState(false);
  const [policyAcceptanceLoading, setPolicyAcceptanceLoading] = useState(true);

  useLayoutEffect(() => {
    if (step === "intro" || !sensitiveConsent) return;
    draftRef.current = {
      step, currentCategory, currentQuestion, answers, guestMode, ageInput, nationality, shareRiskScore,
      consentVersion: ASSESSMENT_POLICY_VERSION,
    };
  }, [draftRef, step, currentCategory, currentQuestion, answers, guestMode, ageInput, nationality, shareRiskScore, sensitiveConsent]);

  const showGate = !isAuthenticated && !guestMode;

  const category = assessmentCategories[currentCategory];
  const question = category.questions[lang] || category.questions.th;
  const totalQuestions = assessmentCategories.reduce(
    (sum, c) => sum + (c.questions[lang] || c.questions.th).length,
    0
  );
  const answeredCount = Object.keys(answers).length;
  const progress = (answeredCount / totalQuestions) * 100;

  useEffect(() => {
    let active = true;
    const applyStatus = (accepted) => {
      if (!active) return;
      setSensitiveConsent(accepted);
      setPrivacyAcknowledged(accepted);
      setPolicyOpen(!accepted);
      setPolicyAcceptanceLoading(false);
    };

    async function loadAcceptance() {
      if (acceptedInTab) { applyStatus(true); return; }
      setPolicyAcceptanceLoading(true);
      if (!isAuthenticated || !user?.id) {
        applyStatus(false);
        return;
      }

      const { data, error: readError } = await supabase.from("user_policy_acceptances")
        .select("policy_version").eq("user_id", user.id).eq("policy_key", "assessment").maybeSingle();
      if (!active) return;
      if (!readError && data?.policy_version === ASSESSMENT_POLICY_VERSION) {
        applyStatus(true);
        return;
      }

      // Migrate a same-device acceptance from older app versions into the
      // account record so it carries across browsers and devices.
      try {
        const legacy = JSON.parse(window.localStorage.getItem(assessmentPolicyKey) || "null");
        if (!readError && legacy?.accepted === true && legacy?.sensitiveConsent === true && legacy?.version === ASSESSMENT_POLICY_VERSION) {
          const { error: migrationError } = await supabase.from("user_policy_acceptances").upsert({
            user_id: user.id,
            policy_key: "assessment",
            policy_version: ASSESSMENT_POLICY_VERSION,
            accepted_at: legacy.acceptedAt || new Date().toISOString(),
          }, { onConflict: "user_id,policy_key" });
          if (!migrationError) { applyStatus(true); return; }
        }
      } catch { /* Prompt again if the old local acknowledgement is unavailable. */ }
      applyStatus(false);
    }

    loadAcceptance().catch(() => applyStatus(false));
    return () => { active = false; };
  }, [acceptedInTab, assessmentPolicyKey, isAuthenticated, user?.id]);

  useEffect(() => {
    if (!policyOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [policyOpen]);

  const answerKey = `${currentCategory}-${currentQuestion}`;

  const handleSelect = (optionIndex) => {
    setAnswers((current) => ({ ...current, [answerKey]: optionIndex }));
  };

  const handleNext = () => {
    if (currentQuestion < question.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else if (currentCategory < assessmentCategories.length - 1) {
      setCurrentCategory(currentCategory + 1);
      setCurrentQuestion(0);
      setStep("chapter");
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    } else if (currentCategory > 0) {
      setCurrentCategory(currentCategory - 1);
      setCurrentQuestion(
        (assessmentCategories[currentCategory - 1].questions[lang] || assessmentCategories[currentCategory - 1].questions.th).length - 1
      );
    }
  };

  const isLast =
    currentCategory === assessmentCategories.length - 1 &&
    currentQuestion === question.length - 1;

  const handleSubmit = async () => {
    // Check all questions answered; jump to first unanswered if not
    if (answeredCount < totalQuestions) {
      for (let i = 0; i < assessmentCategories.length; i++) {
        const qs = assessmentCategories[i].questions[lang] || assessmentCategories[i].questions.th;
        for (let q = 0; q < qs.length; q++) {
          if (answers[`${i}-${q}`] === undefined) {
            setCurrentCategory(i);
            setCurrentQuestion(q);
            setError(t("assess.incompleteMsg"));
            return;
          }
        }
      }
    }
    if (!sensitiveConsent) {
      setError(lang === "en" ? "Please review the policy and provide explicit consent before submitting." : "โปรดอ่านนโยบายและให้ความยินยอมโดยชัดแจ้งก่อนส่งแบบประเมิน");
      setStep("intro");
      setPolicyOpen(true);
      return;
    }
    if (loading) return;
    setLoading(true);
    setError(null);
    const submittedDraft = draftRef.current;
    const version = deviceVersion();
    try {
      const answersArray = assessmentCategories.flatMap((item, categoryIndex) =>
        (item.questions[lang] || item.questions.th).map((entry, questionIndex) => ({
          category: item.title[lang] || item.title.th,
          question: entry.q,
          answer: entry.options[answers[`${categoryIndex}-${questionIndex}`]],
        }))
      );

      const res = await appClient.functions.invoke("analyzeAssessment", {
        answers: answersArray,
        language: lang,
        age: isAuthenticated && Number.isInteger(Number(user?.age)) ? Number(user.age) : Number(ageInput),
        nationality: nationality,
        sensitive_data_consent: true,
        consent_version: ASSESSMENT_POLICY_VERSION,
      });
      if (version !== deviceVersion()) return;
      const result = res.data;
      if (result?.error) {
        setError(result.error);
        setLoading(false);
        return;
      }

      if (result.is_guest) {
        if (shareRiskScore === true) {
          const bytes = crypto.getRandomValues(new Uint8Array(32));
          const claimToken = Array.from(bytes).map((byte) => byte.toString(16).padStart(2, "0")).join("");
          try {
            const shared = await appClient.functions.invoke("saveGuestScore", { risk_score: result.risk_score, risk_level: result.risk_level, language: lang, claim_token: claimToken });
            if (shared.data?.error || shared.data?.saved !== true) throw new Error("score_save_failed");
            result.shared_for_history = true;
          } catch {
            result.share_save_failed = true;
          }
        }
      }
      if (version !== deviceVersion()) return;
      if (draftRef.current === submittedDraft || active.current) draftRef.current = null;
      if (!active.current) return;
      if (result.is_guest) navigate("/result", { state: { resultKey: rememberGuestResult(result), isGuest: true } });
      else navigate(`/result/${result.id}`);
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        t("assess.error");
      setError(msg);
      setLoading(false);
    }
  };

  const selected = answers[answerKey];
  const options = question[currentQuestion].options;

  // Login gate for unauthenticated users
  if (showGate) {
    return (
      <div className="assessment-page assessment-gate max-w-md mx-auto flex flex-col items-center justify-center min-h-[60vh]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="assessment-gate-card bg-slate-900/60 rounded-3xl p-8 border border-slate-800 text-center space-y-6 w-full"
        >
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500/80 to-sky-500/80 flex items-center justify-center mx-auto"
          >
            <Heart className="w-8 h-8 text-white" fill="white" />
          </motion.div>

          <div>
            <h2 className="text-xl font-bold text-slate-100">{t("assess.gate.title")}</h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              {t("assess.gate.subtitle")}
            </p>
          </div>

          <div className="space-y-2.5">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/login?returnTo=/assessment")}
              className="w-full flex items-center justify-center gap-2 bg-slate-100 text-slate-900 text-sm font-semibold py-3 rounded-2xl hover:bg-white transition-colors"
            >
              <LogIn className="w-4 h-4" />
              {t("assess.gate.login")}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/register?returnTo=/assessment")}
              className="w-full flex items-center justify-center gap-2 bg-slate-900 text-slate-200 text-sm font-semibold py-3 rounded-2xl border border-slate-700 hover:bg-slate-800 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              {t("assess.gate.register")}
            </motion.button>

            <div className="flex items-center gap-3 py-1">
              <div className="flex-1 h-px bg-slate-800" />
              <span className="text-xs text-slate-600">{t("assess.gate.or")}</span>
              <div className="flex-1 h-px bg-slate-800" />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setGuestMode(true)}
              className="w-full flex items-center justify-center gap-2 text-sm text-slate-400 py-2.5 rounded-2xl hover:bg-slate-800 hover:text-slate-200 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              {t("assess.gate.guest")}
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }


  // Intro step — collect minimal details, then require policy acceptance before the assessment begins
  if (step === "intro") {
    const needsBirthDate = isAuthenticated && !user?.birth_date;
    const effectiveAge = user?.birth_date
      ? ageFromBirthDate(user.birth_date)
      : needsBirthDate
        ? ageFromBirthDate(birthDateInput)
        : Number(ageInput);
    const needsSharingChoice = guestMode && !isAuthenticated && shareRiskScore === null;
    const showSharing = needsSharingChoice || (editingSharing && guestMode && !isAuthenticated);
    const canOpenPolicy = !needsSharingChoice && Number.isInteger(effectiveAge) && effectiveAge >= 13 && effectiveAge <= 120 && Boolean(nationality);
    const latestEligibleBirthDate = new Date();
    latestEligibleBirthDate.setFullYear(latestEligibleBirthDate.getFullYear() - 13);
    const belowMinimumAge = (isAuthenticated && user?.birth_date && effectiveAge < 13) || (needsBirthDate && birthDateInput && effectiveAge < 13) || (!isAuthenticated && ageInput && effectiveAge < 13);

    return (
      <div className="max-w-md mx-auto flex flex-col items-center justify-center min-h-[60vh]">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="assessment-intro-card bg-slate-900/60 rounded-3xl p-8 border border-slate-800 w-full space-y-5">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-bold text-slate-100">{t("assess.intro.title")}</h2>
            <p className="text-sm text-slate-400 leading-relaxed">{t("assess.intro.subtitle")}</p>
            <p className="text-xs text-slate-400">{t("assess.resume.storage")}</p>
          </div>

          {needsBirthDate && (
            <div className="space-y-2">
              <label htmlFor="assessment-birth-date" className="text-sm font-medium text-slate-200">{lang === "en" ? "Date of birth" : "วันเดือนปีเกิด"}</label>
              <input id="assessment-birth-date" type="date" max={localDateString(latestEligibleBirthDate)} value={birthDateInput} onChange={(e) => { setBirthDateInput(e.target.value); setError(null); }} className="w-full text-sm text-slate-200 p-3 rounded-xl bg-slate-800/60 border border-slate-700 focus:outline-none focus:border-slate-600" />
              <p className="text-xs leading-relaxed text-slate-400">{lang === "en" ? "Your birthdate stays private to your account. You must be at least 13 to use the assessment." : "วันเกิดจะเก็บเป็นข้อมูลส่วนตัวของบัญชี และต้องมีอายุอย่างน้อย 13 ปีจึงใช้แบบประเมินได้"}</p>
            </div>
          )}
          {!isAuthenticated && (
            <div className="space-y-2">
              <label htmlFor="assessment-age" className="text-sm font-medium text-slate-200">{t("assess.intro.ageLabel")}</label>
              <input id="assessment-age" type="number" min="13" max="120" value={ageInput} onChange={(e) => { setAgeInput(e.target.value); setError(null); }} placeholder={t("assess.intro.agePlaceholder")} className="w-full text-sm text-slate-200 p-3 rounded-xl bg-slate-800/60 border border-slate-700 focus:outline-none focus:border-slate-600 placeholder:text-slate-500" />
            </div>
          )}
          {isAuthenticated && user?.birth_date && (
            <p className="text-xs text-slate-400">{lang === "en" ? "Age on your account: " + user.age : "อายุในบัญชีของคุณ: " + user.age + " ปี"}</p>
          )}
          {belowMinimumAge && <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{lang === "en" ? "You must be at least 13 years old to use the assessment." : "คุณต้องมีอายุอย่างน้อย 13 ปีจึงจะใช้แบบประเมินได้"}</p>}

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-200">{t("assess.intro.natTitle")}</legend>
            <div className="grid grid-cols-1 gap-2">
              <button aria-pressed={nationality === "thai"} onClick={() => setNationality("thai")} className={"w-full text-left text-sm px-4 py-3 rounded-xl border transition-all " + (nationality === "thai" ? "border-rose-400/60 bg-rose-500/10 text-slate-100 font-medium" : "border-slate-800 text-slate-300 hover:border-slate-700")}>{t("assess.intro.natThai")}</button>
              <button aria-pressed={nationality === "foreigner"} onClick={() => setNationality("foreigner")} className={"w-full text-left text-sm px-4 py-3 rounded-xl border transition-all " + (nationality === "foreigner" ? "border-rose-400/60 bg-rose-500/10 text-slate-100 font-medium" : "border-slate-800 text-slate-300 hover:border-slate-700")}>{t("assess.intro.natForeigner")}</button>
            </div>
          </fieldset>

          {guestMode && !isAuthenticated && (
            <div className="flex items-center justify-between gap-3 rounded-xl border p-3 text-sm">
              <span>{shareRiskScore
                ? (lang === "en" ? "Score sharing on" : "แบ่งปันคะแนน")
                : (lang === "en" ? "Score sharing off" : "ไม่แบ่งปันคะแนน")}</span>
              <button type="button" className="p-2 font-medium underline" onClick={() => setEditingSharing(true)}>
                {lang === "en" ? "Change sharing" : "เปลี่ยนการแบ่งปัน"}
              </button>
            </div>
          )}
          {error && <div className="bg-red-500/10 text-red-400 text-sm p-3 rounded-xl text-center border border-red-500/20">{error}</div>}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={async () => {
              const needsBirthDate = isAuthenticated && !user?.birth_date;
              const effectiveAge = user?.birth_date ? ageFromBirthDate(user.birth_date) : needsBirthDate ? ageFromBirthDate(birthDateInput) : Number(ageInput);
              if (!Number.isInteger(effectiveAge) || effectiveAge < 13 || effectiveAge > 120) {
                setError(needsBirthDate && birthDateInput && effectiveAge < 13
                  ? (lang === "en" ? "You must be at least 13 years old to use the assessment." : "คุณต้องมีอายุอย่างน้อย 13 ปีจึงจะใช้แบบประเมินได้")
                  : t("assess.intro.ageRequired"));
                return;
              }
              if (!nationality || needsSharingChoice) return;
              if (needsBirthDate) {
                if (!birthDateInput) { setError(lang === "en" ? "Enter your date of birth to continue." : "กรุณากรอกวันเดือนปีเกิดเพื่อดำเนินการต่อ"); return; }
                setSavingBirthDate(true);
                try {
                  await appClient.auth.saveMyProfile({ username: user.username, birthDate: birthDateInput });
                  await checkUserAuth();
                } catch (saveError) {
                  setError(saveError?.message || (lang === "en" ? "Could not save your private birthdate. Please try again." : "บันทึกวันเกิดส่วนตัวไม่สำเร็จ กรุณาลองอีกครั้ง"));
                  setSavingBirthDate(false);
                  return;
                }
                setSavingBirthDate(false);
              }
              setError(null);
              if (!privacyAcknowledged) { setPolicyOpen(true); return; }
              setStep("chapter");
            }}
            disabled={!canOpenPolicy || policyAcceptanceLoading || savingBirthDate}
            className="w-full flex items-center justify-center gap-2 bg-slate-100 text-slate-900 text-sm font-semibold py-3 rounded-2xl hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Check className="w-4 h-4" />
            {privacyAcknowledged ? t("assess.intro.start") : (lang === "en" ? "Review policy & continue" : "อ่านนโยบายและดำเนินการต่อ")}
          </motion.button>
        </motion.div>

        {showSharing && (
          <GuestSharingDialog
            lang={lang}
            initialChoice={shareRiskScore}
            onConfirm={(value) => { setShareRiskScore(value); setEditingSharing(false); }}
            onBack={() => {
              setEditingSharing(false);
              if (needsSharingChoice) setGuestMode(false);
            }}
          />
        )}
        <PolicyConsentModal
          open={policyOpen && !showSharing}
          title={lang === "en" ? "Before you start" : "ก่อนเริ่มแบบประเมิน"}
          lang={lang}
          popupContent={
            <div className="space-y-4">
              <p>{lang === "en"
                ? <>The SafeSpace Assessment is a <strong>wellbeing screening and reflection tool</strong>, not a medical diagnosis, treatment service, or professional evaluation. A score, risk level, label, or AI explanation does not prove that you do or do not have a medical condition.</>
                : <>แบบประเมิน SafeSpace เป็น <strong>เครื่องมือคัดกรองและสะท้อนสุขภาวะ</strong> ไม่ใช่การวินิจฉัยโรค การรักษา หรือการประเมินโดยผู้เชี่ยวชาญ คะแนน ระดับความเสี่ยง ป้ายกำกับ หรือคำอธิบายจาก AI ไม่ได้พิสูจน์ว่าคุณมีหรือไม่มีภาวะทางการแพทย์</>}</p>
              <p>{lang === "en" ? "You must be at least 13 years old to create an account; users under 13 may not create one. Whether users aged 13–19 need parent/guardian authorization before sensitive wellbeing data is processed requires legal review; no verified parental-consent flow is currently implemented. The assessment may ask about feelings, thoughts, stress, sleep or daily functioning, relationships, school or home experiences, and other wellbeing topics. It may request your age and broad nationality category for context." : "ผู้ใช้ต้องมีอายุอย่างน้อย 13 ปีจึงจะสร้างบัญชีได้ และผู้ที่อายุต่ำกว่า 13 ปีไม่สามารถสร้างบัญชีได้ ต้องตรวจสอบทางกฎหมายว่าผู้ใช้อายุ 13–19 ปีจำเป็นต้องได้รับความยินยอมจากผู้ปกครองก่อนประมวลผลข้อมูลสุขภาวะที่ละเอียดอ่อนหรือไม่ ปัจจุบันยังไม่มีระบบยืนยันความยินยอมจากผู้ปกครอง แบบประเมินอาจถามเรื่องความรู้สึก ความคิด ความเครียด การนอนหรือการใช้ชีวิต ความสัมพันธ์ ประสบการณ์ที่โรงเรียนหรือที่บ้าน และหัวข้อด้านสุขภาวะอื่น ๆ และอาจถามอายุและกลุ่มสัญชาติแบบกว้าง ๆ เพื่อใช้เป็นบริบท"}</p>
              <p>{lang === "en" ? "Answers can be processed by SafeSpace's analysis function. Depending on configuration, this can use OpenAI or Google Gemini, with local fallback logic when remote AI is unavailable. OpenAI and Google may process information outside Thailand; SafeSpace relies on their standard contractual safeguards." : "คำตอบอาจถูกประมวลผลโดยระบบวิเคราะห์ของ SafeSpace ซึ่งขึ้นอยู่กับการตั้งค่า อาจใช้ OpenAI หรือ Google Gemini และมี logic สำรองภายในเมื่อ AI ภายนอกใช้ไม่ได้ OpenAI และ Google อาจประมวลผลข้อมูลนอกประเทศไทย โดย SafeSpace อาศัยมาตรการคุ้มครองตามสัญญามาตรฐานของผู้ให้บริการ"}</p>
              <p>{lang === "en" ? <>Do not submit passwords, one-time codes, payment information, ID numbers, exact addresses, private contact details, or another person's private information.</> : <>ห้ามส่งรหัสผ่าน รหัสครั้งเดียว ข้อมูลการเงิน เลขประจำตัว ที่อยู่แบบละเอียด ข้อมูลติดต่อส่วนตัว หรือข้อมูลส่วนตัวของผู้อื่น</>}</p>
              <p>{lang === "en" ? <>Privacy contact: <strong>safespacect@gmail.com</strong>. You have the right to complain to the Thai Personal Data Protection Committee (PDPC) at <strong>pdpc.or.th</strong> if you believe your personal data has been mishandled.</> : <>ติดต่อเรื่องความเป็นส่วนตัว: <strong>safespacect@gmail.com</strong> คุณมีสิทธิร้องเรียนต่อสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล (PDPC) ที่ <strong>pdpc.or.th</strong> หากเชื่อว่าข้อมูลส่วนบุคคลของคุณถูกจัดการอย่างไม่เหมาะสม</>}</p>
              <p>{lang === "en" ? "Emergency support in Thailand: 1669 medical emergency; 1323 Department of Mental Health hotline; 1300 MSDHS social assistance line, especially for children and young people." : "ช่องทางฉุกเฉินในประเทศไทย: 1669 เหตุฉุกเฉินทางการแพทย์; 1323 สายด่วนสุขภาพจิต กรมสุขภาพจิต; 1300 สายด่วนช่วยเหลือสังคม พม. โดยเฉพาะเด็กและเยาวชน"}</p>
            </div>
          }
          fullPolicy={lang === "en" ? ASSESSMENT_POLICY_EN : ASSESSMENT_POLICY_TH}
          requiredConsents={[
            { id: "policy", label: lang === "en" ? "I have read and agree to the Assessment Policy." : "ฉันได้อ่านและยอมรับ Assessment Policy" },
            { id: "sensitive", label: lang === "en" ? "I explicitly consent to SafeSpace processing my assessment answers and related wellbeing information for assessment analysis, including configured AI providers that may process information outside Thailand." : "ฉันให้ความยินยอมโดยชัดแจ้งให้ SafeSpace ประมวลผลคำตอบและข้อมูลสุขภาวะที่เกี่ยวข้องเพื่อวิเคราะห์แบบประเมิน รวมถึงผู้ให้บริการ AI ที่ตั้งค่าไว้ซึ่งอาจประมวลผลข้อมูลนอกประเทศไทย" }
          ]}
          onAccept={async () => {
            const acceptedAt = new Date().toISOString();
            if (isAuthenticated && user?.id) {
              const { error: acceptanceError } = await supabase.from("user_policy_acceptances").upsert({
                user_id: user.id,
                policy_key: "assessment",
                policy_version: ASSESSMENT_POLICY_VERSION,
                accepted_at: acceptedAt,
              }, { onConflict: "user_id,policy_key" });
              if (acceptanceError) throw acceptanceError;
              try { window.localStorage.setItem(assessmentPolicyKey, JSON.stringify({ accepted: true, sensitiveConsent: true, version: ASSESSMENT_POLICY_VERSION, acceptedAt })); } catch {}
            }
            setSensitiveConsent(true); setPrivacyAcknowledged(true); setPolicyOpen(false); setError(null);
          }}
          onDecline={() => { setPolicyOpen(false); }}
        />
      </div>
    );
  }

  // Chapter intro step — shown between categories
  if (step === "chapter") {
    const cat = assessmentCategories[currentCategory];
    const Icon = iconMap[cat.icon] || Sparkles;
    const chapterNum = currentCategory + 1;
    const totalChapters = assessmentCategories.length;
    return (
      <div className="max-w-md mx-auto flex flex-col items-center justify-center min-h-[60vh]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="assessment-chapter-card bg-slate-900/60 rounded-3xl p-8 border border-slate-800 w-full text-center space-y-5"
        >
          <div className="text-xs text-slate-500">
            {lang === "en" ? `Chapter ${chapterNum} of ${totalChapters}` : `บทที่ ${chapterNum} จาก ${totalChapters}`}
          </div>
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500/80 to-sky-500/80 flex items-center justify-center mx-auto"
          >
            <Icon className="w-8 h-8 text-white" />
          </motion.div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">{cat.title[lang] || cat.title.th}</h2>
            <p className="text-sm text-slate-400 mt-1">{cat.subtitle[lang] || cat.subtitle.th}</p>
          </div>
          <p className="text-sm text-slate-500 leading-relaxed">{t("assess.chapter.intro")}</p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setStep("questions")}
            className="w-full flex items-center justify-center gap-2 bg-slate-100 text-slate-900 text-sm font-semibold py-3 rounded-2xl hover:bg-white transition-colors"
          >
            <Check className="w-4 h-4" />
            {t("assess.chapter.start")}
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      {/* Guest notice */}
      {guestMode && !isAuthenticated && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-center flex items-center justify-center gap-2"
        >
          <Shield className="w-3.5 h-3.5 text-amber-400" />
          <p className="text-xs text-amber-300">
            {t("assess.guest.notice")}
            <button
              onClick={() => navigate("/login?returnTo=/assessment")}
              className="underline font-medium ml-1"
            >
              {t("assess.guest.notice.login")}
            </button>
          </p>
        </motion.div>
      )}

      {!hideMali && <Mascot milestone={Math.floor(answeredCount / 5)} onHide={() => setHideMali(true)} />}

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            {answeredCount} / {totalQuestions} {t("assess.progress.of")}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-rose-400 to-sky-400 rounded-full"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Category indicator (non-clickable, shows progress only) */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {assessmentCategories.map((cat, i) => {
          const catQs = cat.questions[lang] || cat.questions.th;
          const catAnswered = catQs.reduce((acc, _q, qi) => acc + (answers[`${i}-${qi}`] !== undefined ? 1 : 0), 0);
          const catDone = catAnswered === catQs.length;
          return (
            <span
              key={cat.id}
              className={`text-[10px] px-2 py-1 rounded-full transition-colors flex items-center gap-1 ${
                i === currentCategory
                  ? "bg-slate-100 text-slate-900"
                  : catDone
                    ? "bg-emerald-500/10 text-emerald-300"
                    : "bg-slate-900 text-slate-500"
              }`}
            >
              {cat.title[lang] || cat.title.th}
              {catDone && i !== currentCategory && <Check className="w-2.5 h-2.5" />}
            </span>
          );
        })}
      </div>

      {/* Question card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={answerKey}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="assessment-question-card bg-slate-900/60 rounded-2xl p-6 border border-slate-800"
        >
          <div className="text-xs text-slate-500 mb-1">
            {category.title[lang] || category.title.th} · {category.subtitle[lang] || category.subtitle.th}
          </div>
          <h2 className="text-lg font-semibold text-slate-100 leading-snug mb-3">
            {question[currentQuestion].q}
          </h2>
          <div className="space-y-2">
            {options.map((option, idx) => (
              <motion.button
                key={option}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => handleSelect(idx)}
                disabled={loading}
                aria-pressed={selected === idx}
                className={`w-full text-left text-sm px-4 py-3 rounded-xl border transition-all ${
                  selected === idx
                    ? "border-rose-400/60 bg-rose-500/10 text-slate-100 font-medium"
                    : "border-slate-800 text-slate-300 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{option}</span>
                  {selected === idx && (
                    <Check className="w-4 h-4 text-rose-300" />
                  )}
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {error && (
        <div className="bg-red-500/10 text-red-400 text-sm p-3 rounded-xl text-center border border-red-500/20">
          {error}
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={handlePrev}
          disabled={loading || (currentCategory === 0 && currentQuestion === 0)}
          className="flex items-center gap-1 text-sm text-slate-400 px-4 py-2 rounded-full hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t("assess.prev")}
        </button>

        {isLast ? (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSubmit}
            disabled={selected === undefined || loading}
            className="flex items-center gap-1.5 bg-slate-100 text-slate-900 text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {t("assess.submitting")}
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                {t("assess.submit")}
              </>
            )}
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleNext}
            disabled={selected === undefined}
            className="flex items-center gap-1.5 bg-slate-100 text-slate-900 text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {t("assess.next")}
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        )}
      </div>
    </div>
  );
}

