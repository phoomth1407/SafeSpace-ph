import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { appClient } from "@/api/appClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Mail, Lock, Loader2, CalendarDays, ShieldCheck } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import { safeReturnTo } from "@/lib/authReturnTo";
import { useTranslation } from "@/lib/i18n";

const getAge = (year, month, day, today = new Date()) => {
  if (!year || !month || !day) return null;
  const birth = new Date(year, month - 1, day);
  if (birth.getFullYear() !== year || birth.getMonth() !== month - 1 || birth.getDate() !== day || birth > today) return null;
  let age = today.getFullYear() - year;
  if (today.getMonth() < month - 1 || (today.getMonth() === month - 1 && today.getDate() < day)) age--;
  return age;
};

function SelectField({ label, value, onChange, children }) {
  return (
    <label className="min-w-0 flex-1 space-y-2">
      <span className="block text-sm font-medium">{label}</span>
      <select size={5} value={value} onChange={(e) => onChange(e.target.value)} className="h-32 w-full rounded-xl border border-input bg-background px-2 py-2 text-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-ring">
        {children}
      </select>
    </label>
  );
}

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const emailToVerify = location.state?.emailToVerify;
  const returnTo = safeReturnTo();
  const loginPath = "/login" + (returnTo !== "/" ? "?returnTo=" + encodeURIComponent(returnTo) : "");
  const { t, lang } = useTranslation();
  const en = lang === "en";
  const [today, setToday] = useState(() => new Date());
  const todayYear = today.getFullYear();
  useEffect(() => { const refresh = () => setToday(new Date()); const timer = window.setInterval(refresh, 60_000); return () => window.clearInterval(timer); }, []);
  const [step, setStep] = useState("method");
  const [requestedGoogleFlow] = useState(() => new URLSearchParams(window.location.search).get("method") === "google");
  const [method, setMethod] = useState(null);
  // Start with a valid historical date so the day selector is immediately
  // useful; starting at today's year limited it to only dates up to today.
  const [day, setDay] = useState("1");
  const [month, setMonth] = useState(String(today.getMonth() + 1));
  const [year, setYear] = useState(String(todayYear - 18));
  const [shareRiskScore, setShareRiskScore] = useState(null);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState(() => emailToVerify || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(() => Boolean(emailToVerify));
  const [resending, setResending] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [policyOpen, setPolicyOpen] = useState(false);
  const [policyAccepted, setPolicyAccepted] = useState(false);

  const calendarDays = useMemo(() => new Date(Number(year), Number(month), 0).getDate(), [year, month]);
  const maxDay = Number(year) === todayYear && Number(month) === today.getMonth() + 1 ? Math.min(calendarDays, today.getDate()) : calendarDays;
  const selectedDay = Math.min(Number(day), maxDay);
  const age = getAge(Number(year), Number(month), selectedDay, today);
  const validAge = Number.isInteger(age) && age >= 13 && age <= 120;
  const days = Array.from({ length: maxDay }, (_, i) => i + 1);
  const years = Array.from({ length: 121 }, (_, i) => todayYear - i);
  const months = Array.from({ length: Number(year) === todayYear ? today.getMonth() + 1 : 12 }, (_, i) => i + 1);
  const birthDateValid = age !== null && age >= 0 && age <= 120;

  const begin = (selectedMethod) => {
    setMethod(selectedMethod);
    setError("");
    setPolicyAccepted(false);
    setPolicyOpen(true);
  };

  useEffect(() => {
    // Support existing links that open registration with Google selected.
    if (requestedGoogleFlow) {
      setMethod("google");
      setError("");
      setPolicyAccepted(false);
      setPolicyOpen(true);
    }
  }, [requestedGoogleFlow]);
  const continueAfterPolicy = async () => {
    setPolicyOpen(false);
    setPolicyAccepted(true);
    if (method !== "google") {
      setStep("profile");
      return;
    }

    setLoading(true);
    try {
      await appClient.auth.loginWithProvider("google", safeReturnTo());
    } catch (err) {
      setError(err.message || (en ? "Google sign-in failed." : "เข้าสู่ระบบด้วย Google ไม่สำเร็จ"));
      setLoading(false);
    }
  };
  const closePolicy = () => {
    setPolicyOpen(false);
    setMethod(null);
    setStep("method");
    setPolicyAccepted(false);
  };

  const continueProfile = () => {
    setError("");
    if (!policyAccepted) { setError(en ? "Please accept the SafeSpace Policy first." : "กรุณายอมรับนโยบาย SafeSpace ก่อน"); return; }
    if (!birthDateValid) { setError(en ? "Please select a valid date of birth." : "กรุณาเลือกวันเกิดที่ถูกต้อง"); return; }
    if (!validAge) { setError(en ? "You must be at least 13 years old to create a SafeSpace account." : "คุณต้องมีอายุอย่างน้อย 13 ปีจึงจะสร้างบัญชี SafeSpace ได้"); return; }
    if (shareRiskScore === null) { setError(en ? "Choose Yes or No for sharing assessment risk scores." : "กรุณาเลือก ใช่ หรือ ไม่ สำหรับการแบ่งปันคะแนนความเสี่ยง"); return; }
    setStep("credentials");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    if (!policyAccepted || !validAge || shareRiskScore === null || !/^[A-Za-z0-9_]{3,20}$/.test(username.trim())) { setError(en ? "Complete the policy, username, age, and sharing steps first." : "กรุณาทำขั้นตอนนโยบาย ชื่อผู้ใช้ อายุ และการแบ่งปันให้ครบ"); return; }
    if (password !== confirmPassword) { setError(t("auth.passwordMismatch")); return; }
    setLoading(true);
    try {
      const result = await appClient.auth.register({ email, password, age, shareRiskScore, username: username.trim(), birthDate: `${year}-${String(month).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}` });
      if (result?.session) {
        navigate(returnTo, { replace: true });
        return;
      }
      setPassword("");
      setConfirmPassword("");
      setConfirmationSent(true);
      setShowOtp(true);
    } catch (err) {
      setError(err.message || t("auth.registrationFailed"));
    } finally { setLoading(false); }
  };

  const codeIsValid = /^\d{6}$/.test(otpCode);

  const handleVerify = async (event) => {
    event.preventDefault();
    if (loading || resending || !codeIsValid) return;
    setError("");
    setLoading(true);
    try {
      const result = await appClient.auth.verifyOtp({ email, otpCode });
      if (result.session) navigate(returnTo, { replace: true });
      else navigate(loginPath, { replace: true, state: { emailVerified: true } });
    } catch (err) {
      setError(err.code === "otp_expired" ? t("auth.codeExpired") : err.message || t("auth.codeInvalid"));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (loading || resending) return;
    setError("");
    setResending(true);
    try {
      await appClient.auth.resendOtp(email);
      setOtpCode("");
      setConfirmationSent(true);
    } catch (err) {
      setError(err.message || t("auth.resendFailed"));
    } finally {
      setResending(false);
    }
  };

  if (showOtp) return (
    <AuthLayout icon={Mail} title={t("auth.verifyEmail")} subtitle={email}>
      <p role="status" className="mb-4 text-sm text-muted-foreground">
        {confirmationSent ? t("auth.confirmationSent") : t("auth.verificationHint")}
      </p>
      {error && <div role="alert" className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
      <form onSubmit={handleVerify}>
        <div className="mb-6 flex justify-center">
          <InputOTP maxLength={6} pattern="[0-9]*" aria-label={t("auth.verificationCode")} value={otpCode} onChange={setOtpCode} autoComplete="one-time-code" disabled={loading || resending}>
            <InputOTPGroup>{Array.from({ length: 6 }, (_, i) => <InputOTPSlot key={i} index={i} />)}</InputOTPGroup>
          </InputOTP>
        </div>
        <Button type="submit" className="h-12 w-full font-medium" disabled={loading || resending || !codeIsValid}>
          {loading ? t("auth.verifying") : t("auth.verify")}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        {t("auth.didntReceive")}{" "}
        <button type="button" onClick={handleResend} disabled={loading || resending} className="font-medium text-primary hover:underline disabled:opacity-60">
          {resending ? t("auth.sending") : t("auth.resend")}
        </button>
      </p>
      <Link to={loginPath} className="mt-3 block text-center text-sm font-medium text-primary hover:underline">{t("auth.loginLink")}</Link>
    </AuthLayout>
  );

  const titles = {
    method: en ? "Create your account" : "สร้างบัญชีของคุณ",
    profile: en ? "A few details first" : "ข้อมูลเบื้องต้น",
    credentials: en ? "Create login details" : "สร้างข้อมูลเข้าสู่ระบบ",
  };
  const subtitles = {
    method: en ? "Choose how you want to join SafeSpace." : "เลือกวิธีที่ต้องการสมัครใช้งาน SafeSpace",
    profile: en ? "Choose the name shown in Community and save your birthdate to your account." : "ตั้งชื่อที่จะแสดงในชุมชนและบันทึกวันเกิดไว้กับบัญชีของคุณ",
    credentials: en ? "Use an email address and a secure password." : "ใช้อีเมลและรหัสผ่านที่ปลอดภัย",
  };

  return (
    <AuthLayout icon={step === "method" ? UserPlus : step === "profile" ? CalendarDays : Lock} title={titles[step]} subtitle={subtitles[step]} policyOpen={policyOpen} onPolicyAccept={continueAfterPolicy} persistPolicyAcknowledgement onPolicyClose={closePolicy} footer={<>{t("auth.haveAccount")}{" "}<Link to={loginPath} className="font-medium text-primary hover:underline">{t("auth.loginLink")}</Link></>}>
      {error && <div role="alert" className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
      {step === "method" && <div className="space-y-4">
        <Button variant="outline" className="h-12 w-full text-sm font-medium text-foreground" disabled={loading} onClick={() => begin("google")}>{loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <GoogleIcon className="mr-2 h-5 w-5" />}{t("auth.google")}</Button>
        <div className="relative py-2"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border"/></div><div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-3 text-muted-foreground">{t("auth.or")}</span></div></div>
        <Button className="h-12 w-full font-medium" disabled={loading} onClick={() => begin("email")}><Mail className="mr-2 h-4 w-4"/>{en ? "Create an account with email" : "สร้างบัญชีด้วยอีเมล"}</Button>
      </div>}
      {step === "profile" && <div className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="username">{en ? "Username" : "ชื่อผู้ใช้"}</Label>
          <Input id="username" autoComplete="username" maxLength={20} value={username} onChange={(e) => setUsername(e.target.value)} placeholder={en ? "e.g. calm_cloud" : "เช่น calm_cloud"} className="h-12" required />
          <p className="text-xs text-muted-foreground">{en ? "3–20 letters, numbers, or underscores. You can change it later in Settings." : "ใช้ตัวอักษร ตัวเลข หรือ _ จำนวน 3–20 ตัว เปลี่ยนได้ภายหลังในตั้งค่า"}</p>
        </div>
        <div className="space-y-2">
          <Label>{en ? "Date of birth" : "วันเดือนปีเกิด"}</Label>
          <div className="flex gap-2">
            <SelectField label={en ? "Day" : "วัน"} value={day} onChange={setDay}>{days.map((d) => <option key={d} value={d}>{String(d).padStart(2,"0")}</option>)}</SelectField>
            <SelectField label={en ? "Month" : "เดือน"} value={month} onChange={(next) => { setMonth(next); setDay("1"); }}>{months.map((m) => <option key={m} value={m}>{en ? new Date(2000,m-1,1).toLocaleString("en",{month:"short"}) : new Date(2000,m-1,1).toLocaleString("th",{month:"short"})}</option>)}</SelectField>
            <SelectField label={en ? "Year" : "ปี"} value={year} onChange={(next) => { setYear(next); setMonth(next === String(todayYear) ? String(today.getMonth() + 1) : "1"); setDay("1"); }}>{years.map((y) => <option key={y} value={y}>{y}</option>)}</SelectField>
          </div>
          <p className="text-xs text-muted-foreground">{en ? `Latest selectable date: ${today.toLocaleDateString("en-GB")} · Calculated age: ${birthDateValid ? age : "—"}` : `เลือกวันเกิดได้ถึง: ${today.toLocaleDateString("th-TH")} · อายุที่คำนวณได้: ${birthDateValid ? age : "—"}`}</p>
          <p className="text-xs text-muted-foreground">{en ? "Your birthdate is stored privately with your account so you only need to enter it once. Administrators cannot see it." : "ระบบบันทึกวันเกิดไว้เป็นข้อมูลส่วนตัวในบัญชีเพื่อให้กรอกเพียงครั้งเดียว ผู้ดูแลจะไม่เห็นข้อมูลนี้"}</p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary"/><Label>{en ? "Share assessment risk scores with admins?" : "อนุญาตให้ผู้ดูแลดูคะแนนความเสี่ยงจากแบบประเมินหรือไม่?"}</Label></div>
          <p className="text-xs leading-relaxed text-muted-foreground">{en ? "This shares risk scores and risk levels only—not your answers or written responses. You can change this later." : "จะแบ่งปันเฉพาะคะแนนและระดับความเสี่ยงเท่านั้น ไม่รวมคำตอบหรือข้อความที่คุณเขียน และคุณเปลี่ยนการตั้งค่านี้ภายหลังได้"}</p>
          <div className="grid grid-cols-2 gap-3">
            <Button type="button" variant={shareRiskScore === true ? "default" : "outline"} className="h-11" aria-pressed={shareRiskScore === true} onClick={() => setShareRiskScore(true)}>{en ? "Yes, share" : "ใช่ แบ่งปัน"}</Button>
            <Button type="button" variant={shareRiskScore === false ? "default" : "outline"} className="h-11" aria-pressed={shareRiskScore === false} onClick={() => setShareRiskScore(false)}>{en ? "No, keep private" : "ไม่ แยกเป็นส่วนตัว"}</Button>
          </div>
        </div>
        <Button className="h-12 w-full" disabled={!/^[A-Za-z0-9_]{3,20}$/.test(username.trim()) || !birthDateValid || !validAge || shareRiskScore === null || loading} onClick={continueProfile}>{en ? "Continue" : "ดำเนินการต่อ"}</Button>
        <Button variant="ghost" className="w-full" onClick={() => setStep("method")}>{en ? "Back" : "ย้อนกลับ"}</Button>
      </div>}
      {step === "credentials" && <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2"><Label htmlFor="email">{t("auth.email")}</Label><div className="relative"><Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true"/><Input id="email" type="email" autoComplete="email" autoFocus placeholder="you@example.com" value={email} onChange={(e)=>setEmail(e.target.value)} className="h-12 pl-10" required/></div></div>
        <div className="space-y-2"><Label htmlFor="password">{t("auth.password")}</Label><div className="relative"><Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true"/><Input id="password" type="password" autoComplete="new-password" placeholder="••••••••" value={password} onChange={(e)=>setPassword(e.target.value)} className="h-12 pl-10" aria-describedby="signup-password-requirements" required/></div><p id="signup-password-requirements" className="text-xs text-muted-foreground">{t("auth.passwordRequirements")}</p></div>
        <div className="space-y-2"><Label htmlFor="confirm">{t("auth.confirmPassword")}</Label><div className="relative"><Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true"/><Input id="confirm" type="password" autoComplete="new-password" placeholder="••••••••" value={confirmPassword} onChange={(e)=>setConfirmPassword(e.target.value)} className="h-12 pl-10" required/></div></div>
        <Button type="submit" className="h-12 w-full font-medium" disabled={loading}>{loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/>{t("auth.creating")}</> : (en ? "Create account" : "สร้างบัญชี")}</Button>
        <Button type="button" variant="ghost" className="w-full" onClick={()=>setStep("profile")}>{en ? "Back" : "ย้อนกลับ"}</Button>
      </form>}
    </AuthLayout>
  );
}
