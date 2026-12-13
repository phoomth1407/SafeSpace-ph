import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "@/lib/i18n";
import "./LanguageSelect.css";

const languages = [
  { code: "th", glyph: "ก", name: "ภาษาไทย", subtitle: "Thai" },
  { code: "en", glyph: "Aa", name: "English", subtitle: "ภาษาอังกฤษ" },
];

export default function LanguageSelect() {
  const { lang, setLang } = useTranslation();
  const [selected, setSelected] = useState(lang);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const confirm = () => {
    if (!selected) return;
    setLang(selected);
    // First visits to shared deep links should still land on the requested page.
    if (pathname === "/language") navigate("/", { replace: true });
  };

  return (
    <main className="language-view">
      <div className="welcome-lake" aria-hidden="true">
        <div className="welcome-sun" />
        <div className="welcome-reflection" />
        <div className="welcome-shore" />
        <div className="welcome-shade" />
      </div>
      <div className="welcome-layout">
        <div className="welcome-brand">
          <img alt="" width="72" height="72" src={import.meta.env.BASE_URL + "icons/safespace-icon.svg"} />
          <h1>Safe<em>Space</em></h1>
          <p lang="th">พื้นที่ปลอดภัยสำหรับใจคุณ</p>
          <p lang="en">A calm place for your mind</p>
        </div>
        <section className="language-sheet" aria-labelledby="language-heading">
          <h2 id="language-heading" lang="th">เลือกภาษา</h2>
          <p lang="en">Choose your language</p>
          <div role="group" aria-labelledby="language-heading">
            {languages.map(({ code, name, glyph, subtitle }) => (
              <motion.button type="button" key={code} className="language-option" aria-pressed={selected === code}
                onClick={() => setSelected(code)} whileTap={reduced ? undefined : { scale: .975 }}>
                <span className="language-glyph" aria-hidden="true">{glyph}</span>
                <span lang={code}>{name}<small lang={code === "en" ? "th" : "en"}>{subtitle}</small></span>
                <span className="language-check" aria-hidden="true">
                  {selected === code && <motion.span initial={reduced ? false : { scale: .3 }}
                    animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 340, damping: 16 }}>
                    <Check size={16} strokeWidth={3} />
                  </motion.span>}
                </span>
              </motion.button>
            ))}
          </div>
          <button type="button" className="language-go" disabled={!selected} onClick={confirm}>
            {selected === "en" ? "Continue" : selected === "th" ? "เข้าใช้งาน" : "เข้าใช้งาน · Continue"}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </section>
      </div>
    </main>
  );
}
