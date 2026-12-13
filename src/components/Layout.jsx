import QuickNavigation from "@/components/QuickNavigation";
import { LanguagePicker, moveInNavigation } from "@/components/KeyboardNavigation";
import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import { Home, Users, Phone, History as HistoryIcon, Settings, Pin, LogIn, UserPlus, LogOut, Shield, Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import AmbientSoundPlayer from "@/components/AmbientSoundPlayer";
import { BreathingBackdrop } from "@/components/fx";
import SafeSpacePolicyModal from "@/components/SafeSpacePolicyModal";
import PolicyReaderModal from "@/components/PolicyReaderModal";
import { SAFESPACE_POLICY_EN, SAFESPACE_POLICY_TH } from "@/lib/safespacePolicy";
import { ASSESSMENT_POLICY_EN, ASSESSMENT_POLICY_TH } from "@/lib/assessmentPolicy";
import { COMMUNITY_POLICY_EN, COMMUNITY_POLICY_TH } from "@/lib/communityPolicy";
import { DESKTOP_MODE_EVENT, isMobileDevice, readDesktopMode } from "@/lib/desktopMode";
import ProfileCompletionDialog from "@/components/ProfileCompletionDialog";

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout, user } = useAuth();
  const { t, lang } = useTranslation();
  const { theme, toggle } = useTheme();
  const [desktopMode, setDesktopMode] = useState(readDesktopMode);
  const [mobileDevice] = useState(isMobileDevice);
  const isAdmin = user?.role === "admin";
  const isStaff = isAdmin || user?.role === "tester";
  const pageTheme = location.pathname === "/" ? "ss-page-home" : location.pathname === "/history" ? "ss-page-history" : location.pathname === "/community" ? "ss-page-social" : location.pathname === "/resources" ? "ss-page-resources" : location.pathname === "/assessment" ? "ss-page-assessment" : location.pathname.startsWith("/result") ? "ss-page-result" : location.pathname === "/admin" ? "ss-page-admin" : "ss-page-default";
  const main = useRef(null);
  const previousPath = useRef(location.pathname);
  useEffect(() => {
    if (previousPath.current === location.pathname) return;
    previousPath.current = location.pathname;
    if (!document.querySelector('[aria-modal="true"], [role="dialog"], [role="alertdialog"]')) {
      main.current?.focus({ preventScroll: true });
    }
  }, [location.pathname]);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [readerPolicy, setReaderPolicy] = useState(null);
  const policyDocuments = {
    safe: {
      title: lang === "en" ? "SafeSpace Policy" : "นโยบาย SafeSpace",
      subtitle: lang === "en" ? "Version 1.2 · Last updated: October 2026" : "เวอร์ชัน 1.2 · อัปเดตล่าสุด: ตุลาคม 2569",
      sections: lang === "en" ? SAFESPACE_POLICY_EN : SAFESPACE_POLICY_TH,
    },
    assessment: { title: lang === "en" ? "Assessment Policy" : "นโยบายการประเมิน", sections: lang === "en" ? ASSESSMENT_POLICY_EN : ASSESSMENT_POLICY_TH },
    community: { title: lang === "en" ? "Community Policy" : "นโยบายชุมชน", sections: lang === "en" ? COMMUNITY_POLICY_EN : COMMUNITY_POLICY_TH },
  };

  useEffect(() => {
    const syncDesktopMode = (event) => setDesktopMode(Boolean(event.detail?.enabled));
    const syncStoredPreference = (event) => {
      if (event.key === "safespace_mobile_desktop_mode_v1") setDesktopMode(event.newValue === "true");
    };
    window.addEventListener(DESKTOP_MODE_EVENT, syncDesktopMode);
    window.addEventListener("storage", syncStoredPreference);
    return () => {
      window.removeEventListener(DESKTOP_MODE_EVENT, syncDesktopMode);
      window.removeEventListener("storage", syncStoredPreference);
    };
  }, []);

  useEffect(() => {
    if (!mobileDevice) return undefined;
    const viewport = document.querySelector('meta[name="viewport"]');
    if (!viewport) return undefined;
    viewport.setAttribute("content", desktopMode ? "width=1024, initial-scale=1.0" : "width=device-width, initial-scale=1.0");
  }, [desktopMode, mobileDevice]);

  useEffect(() => () => {
    const viewport = document.querySelector('meta[name="viewport"]');
    viewport?.setAttribute("content", "width=device-width, initial-scale=1.0");
  }, []);

  const navItems = [
    { to: "/", label: t("nav.home"), icon: Home },
    { to: "/history", label: t("nav.history"), icon: HistoryIcon },
    { to: "/community", label: t("nav.community"), icon: Users },
    { to: "/resources", label: t("nav.resources"), icon: Phone },
    { to: "/settings", label: lang === "en" ? "Settings" : "ตั้งค่า", icon: Settings }
  ];

  const navLabel = lang === "en" ? "Main navigation" : "เมนูหลัก";
  const toolkit = { to: "/toolkit", label: lang === "en" ? "Toolkit" : "ชุดเครื่องมือ", icon: Pin };
  const staff = { to: "/admin", label: user?.role === "tester" ? (lang === "en" ? "Tester dashboard" : "แดชบอร์ดผู้ทดสอบ") : t("nav.admin"), icon: Shield };
  const destinations = [...navItems, ...(isStaff ? [staff] : []), toolkit];
  const current = to => location.pathname === to || (to === "/settings" && location.pathname === "/settings/graphics");
  const skipToContent = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    main.current?.focus({ preventScroll: true });
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className={cn("min-h-screen relative overflow-x-clip", theme === "light" && "theme-light", pageTheme)}>
      <button type="button" className="skip-content" onClick={skipToContent}>
        {lang === "en" ? "Skip to main content" : "ข้ามไปยังเนื้อหาหลัก"}
      </button>
      <BreathingBackdrop />
      <header className="site-header sticky top-0 z-40">
        <div className="site-header-inner w-full max-w-none mx-0 px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-2 min-w-0">
          <Link to="/" aria-label="SafeSpace" className="brand-lockup flex items-center gap-2.5 desktop-header-brand">
            <img src={`${import.meta.env.BASE_URL}icons/safespace-icon.svg`} alt="SafeSpace" className="w-9 h-9 rounded-2xl object-cover ring-1 ring-white/15 shadow-lg" />
            <span className="font-semibold tracking-tight text-slate-100 text-sm">SafeSpace<span className="text-rose-500">.</span></span>
          </Link>

          <QuickNavigation links={destinations} focusContent={skipToContent} />

          <div className="header-main flex items-center gap-2 min-w-0 flex-1">
            <nav aria-label={navLabel} onKeyDown={moveInNavigation} className="hidden md:flex lg:hidden items-center gap-1 nav-rail desktop-centered-nav min-w-0 flex-1 justify-center">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = current(item.to);
                return (
                  <Link key={item.to} to={item.to} aria-current={active ? "page" : undefined} title={item.label} className={cn("nav-link flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-all", active ? "nav-link-active" : "text-slate-400 hover:text-slate-100")}>
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
              <Link to="/toolkit" aria-current={current("/toolkit") ? "page" : undefined} title={toolkit.label} className={cn("nav-link flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-all", location.pathname === "/toolkit" ? "nav-link-active" : "text-slate-400 hover:text-slate-100")}><Pin className="w-4 h-4" />{lang === "en" ? "Toolkit" : "ชุดเครื่องมือ"}</Link>
            </nav>
          </div>

          <div className="header-actions flex items-center justify-end gap-1.5 flex-shrink-0 ml-auto">
              <Link to="/settings" aria-current={current("/settings") ? "page" : undefined} aria-label={lang === "en" ? "Settings" : "ตั้งค่า"} title={lang === "en" ? "Settings" : "ตั้งค่า"} className="mobile-settings-link md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 transition-colors">
                <Settings className="w-4 h-4" />
              </Link>
              <button onClick={toggle} aria-label={t("theme.toggle")} title={t("theme.toggle")} className="flex items-center gap-1 text-xs text-slate-400 px-2.5 py-1.5 rounded-full hover:bg-slate-800 hover:text-slate-200 transition-colors">
                {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>

              <LanguagePicker />

              {isAuthenticated ? (
                <div className="flex items-center gap-2 ml-1 pl-2 border-l border-slate-800">
                  {isStaff && (
                    <Link to="/admin" aria-label={staff.label} aria-current={current("/admin") ? "page" : undefined} className={cn("admin-nav-link flex items-center gap-1 text-xs px-3 py-1.5 rounded-full transition-colors", location.pathname === "/admin" ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200")}>
                      <Shield className="w-3.5 h-3.5" /><span className="hidden sm:inline">{user?.role === "tester" ? (lang === "en" ? "Tester" : "ผู้ทดสอบ") : t("nav.admin")}</span>
                    </Link>
                  )}
                  <span className="header-user hidden sm:block text-xs text-slate-500 max-w-[120px] truncate">{user?.full_name || user?.email}</span>
                  <button onClick={handleLogout} className="header-logout flex items-center gap-1 text-xs text-slate-400 px-3 py-1.5 rounded-full hover:bg-slate-800 hover:text-slate-200 transition-colors"><LogOut className="w-3.5 h-3.5" />{t("nav.logout")}</button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 ml-1 pl-2 border-l border-slate-800">
                  <Link to="/login" className="flex items-center gap-1 text-xs text-slate-400 px-3 py-1.5 rounded-full hover:bg-slate-800 hover:text-slate-200 transition-colors"><LogIn className="w-3.5 h-3.5" />{t("nav.login")}</Link>
                  <Link to="/register" className="flex items-center gap-1 text-xs text-slate-900 bg-slate-100 px-3 py-1.5 rounded-full hover:bg-white transition-colors"><UserPlus className="w-3.5 h-3.5" />{t("nav.register")}</Link>
                </div>
              )}
            </div>
        </div>
      </header>

      <aside className="desktop-sidebar hidden lg:flex fixed left-0 top-16 bottom-0 z-30 w-60 overflow-y-auto flex-col border-r border-slate-200/70 dark:border-white/10 bg-white/75 dark:bg-slate-950/70 backdrop-blur-xl px-3 py-5" aria-label={lang === "en" ? "Main navigation" : "เมนูหลัก"}>
        <p className="px-3 pb-3 text-[10px] uppercase tracking-[.18em] font-semibold text-slate-400">{lang === "en" ? "Navigate" : "เมนู"}</p>
        <nav aria-label={navLabel} onKeyDown={moveInNavigation} className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = current(item.to);
            return <Link key={item.to} to={item.to} aria-current={active ? "page" : undefined} title={item.label} className={cn("nav-link flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition-all", active ? "nav-link-active" : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-white/5")}><Icon className="w-[18px] h-[18px]" />{item.label}</Link>;
          })}
          {isStaff && <Link to="/admin" aria-label={staff.label} aria-current={current("/admin") ? "page" : undefined} className={cn("flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition-all", location.pathname === "/admin" ? "nav-link-active" : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-white/5")}><Shield className="w-[18px] h-[18px]" />{user?.role === "tester" ? (lang === "en" ? "Tester dashboard" : "แดชบอร์ดผู้ทดสอบ") : t("nav.admin")}</Link>}
          <Link to="/toolkit" aria-current={current("/toolkit") ? "page" : undefined} title={toolkit.label} className={cn("flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition-all", location.pathname === "/toolkit" ? "nav-link-active" : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-white/5")}><Pin className="w-[18px] h-[18px]" />{lang === "en" ? "Toolkit" : "ชุดเครื่องมือ"}</Link>
        </nav>
        <div className="mt-auto px-3 py-3 text-xs leading-relaxed text-slate-400">{lang === "en" ? "A calm space to care for your mind." : "พื้นที่อ่อนโยนสำหรับดูแลใจ"}</div>
      </aside>

      <nav aria-label={navLabel} onKeyDown={moveInNavigation} className="mobile-nav md:hidden fixed bottom-0 left-0 right-0 z-40">
        <div className="flex items-center justify-around h-16">
          {navItems.filter((item) => item.to !== "/settings").map((item) => {
            const Icon = item.icon;
            const active = current(item.to);
            return <Link key={item.to} to={item.to} aria-current={active ? "page" : undefined} title={item.label} className={cn("flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all", active ? "mobile-nav-active" : "text-slate-500")}><Icon className="w-5 h-5" /><span className="text-[10px] font-medium">{item.label}</span></Link>;
          })}
          <Link to="/toolkit" aria-current={current("/toolkit") ? "page" : undefined} title={toolkit.label} className={cn("flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-2 rounded-xl transition-all", location.pathname === "/toolkit" ? "mobile-nav-active" : "text-slate-500")}><Pin className="w-5 h-5" /><span className="max-w-full truncate text-[10px] font-medium">{lang === "en" ? "Toolkit" : "ชุดเครื่องมือ"}</span></Link>
        </div>
      </nav>

      <AmbientSoundPlayer />

      <main ref={main} tabIndex={-1} aria-label={destinations.find(item => current(item.to))?.label || (lang === "en" ? "Main content" : "เนื้อหาหลัก")} className="page-shell w-full px-4 py-8 md:py-10 pb-24 md:pb-10 lg:ml-[15rem] lg:w-[calc(100%-15rem)]">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>

      <footer className="relative z-[1] w-full px-4 pb-28 md:pb-8 pt-6 lg:ml-[15rem] lg:w-[calc(100%-15rem)]">
        <div className="max-w-6xl mx-auto">
        <div className="border-t border-slate-200/80 dark:border-white/10 pt-8 pb-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div className="space-y-2 max-w-md">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <span className="font-semibold text-slate-800 dark:text-slate-100 text-sm">SafeSpace<span className="text-rose-500">.</span></span>
                <span className="text-xs text-slate-400">·</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{lang === "en" ? "Youth Wellbeing Companion" : "พื้นที่เพื่อสุขภาวะเยาวชน"}</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {lang === "en"
                  ? "SafeSpace is an exploratory wellbeing tool. Results are not medical diagnoses. If you are in immediate distress, please call Hotline 1323 (Free 24/7)."
                  : "SafeSpace เป็นพื้นที่สำรวจสุขภาวะเบื้องต้น ผลลัพธ์มิใช่การวินิจฉัยทางการแพทย์ หากต้องการความช่วยเหลือฉุกเฉิน กรุณาติดต่อสายด่วนสุขภาพจิต 1323 (ฟรี 24 ชม.)"}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-400">
              <Link to="/resources" className="hover:text-rose-500 transition-colors">
                {t("nav.resources")} (1323)
              </Link>
              <span>·</span>
              <Link to="/community" className="hover:text-rose-500 transition-colors">
                {t("nav.community")}
              </Link>
              <span>·</span>
              <a href={`${import.meta.env.BASE_URL}about.html`} className="hover:text-rose-500 transition-colors">
                {lang === "en" ? "About Project" : "เกี่ยวกับโครงการ"}
              </a>
              <span>·</span>
              <button type="button" onClick={() => setReaderPolicy("safe")} className="hover:text-rose-500 transition-colors">{lang === "en" ? "SafeSpace Policy" : "นโยบาย SafeSpace"}</button>
              <span>·</span>
              <button type="button" onClick={() => setReaderPolicy("assessment")} className="hover:text-rose-500 transition-colors">{lang === "en" ? "Assessment Policy" : "นโยบายการประเมิน"}</button>
              <span>·</span>
              <button type="button" onClick={() => setReaderPolicy("community")} className="hover:text-rose-500 transition-colors">{lang === "en" ? "Community Policy" : "นโยบายชุมชน"}</button>
              <span>·</span>
              <Link to="/contact-admin" className="hover:text-rose-500 transition-colors">
                {lang === "en" ? "Contact Admin" : "ติดต่อผู้ดูแล"}
              </Link>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100 dark:border-white/5 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2">
            <span>© {new Date().getFullYear()} SafeSpace by phoomth1407. Non-commercial Attribution License.</span>
            <span>{lang === "en" ? "Take care of your heart every day ❤️" : "ดูแลใจตัวเองในทุกๆ วันนะ ❤️"}</span>
          </div>
        </div>
        </div>
      </footer>

      <PolicyReaderModal open={!!readerPolicy} title={readerPolicy ? policyDocuments[readerPolicy].title : ""} subtitle={readerPolicy ? policyDocuments[readerPolicy].subtitle : ""} sections={readerPolicy ? policyDocuments[readerPolicy].sections : []} lang={lang} onClose={() => setReaderPolicy(null)} />

      <ProfileCompletionDialog />

      <SafeSpacePolicyModal
        open={policyOpen}
        requiresAcceptance={false}
        persistAcknowledgement={false}
        onAccept={() => setPolicyOpen(false)}
        onClose={() => setPolicyOpen(false)}
      />


    </div>
  );
}

