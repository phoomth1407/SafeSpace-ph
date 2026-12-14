import React, { useState } from "react";
import { Hand, X } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import "./Mascot.css";

function Mali({ waves }) {
  return (
    <svg viewBox="0 0 132 116" aria-hidden="true" fill="#fff9eb" stroke="#523d48"
      strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="67" cy="107" rx="41" ry="5" fill="#283d6521" stroke="none" />
      <g className="mali-walk">
        <g className="mali-tail">
          <path d="M79 88Q102 96 105 77C107 64 123 67 120 80Q115 107 78 101Z" fill="#f5a256" />
          <path d="M108 85l7 4m-14 3 5 5" stroke="#cc763c" strokeWidth="4" />
        </g>
        <ellipse className="mali-foot" cx="53" cy="100" rx="11" ry="8" />
        <ellipse className="mali-foot mali-step" cx="81" cy="100" rx="11" ry="8" />
        <g className="mali-body">
          <path d="M47 63Q33 86 43 96Q66 104 91 96Q99 87 85 61Z" />
          <path d="M47 63Q42 68 43 74Q61 85 89 74L87 62Z" fill="#64cfc4" />
          <path d="M54 76Q53 88 43 90L41 78" fill="#50b0b0" />
          <path d="M87 75Q94 92 83 91Q78 91 77 83" />
          <path d="M66 83C54 77 63 70 66 75C70 70 78 77 66 83" strokeWidth="1.8" fill="#ff8595" />
          <g className="mali-head">
            <path d="M31 33Q27 2 39 10L55 20Q66 17 79 20L95 9Q108 3 103 35C120 64 93 71 67 71C36 71 14 59 31 33Z" />
            <path d="M78 22L96 10Q106 6 101 35Q104 40 104 44C87 46 76 35 78 22Z" fill="#ffb765" stroke="none" />
            <path d="M35 29L35 15L48 23ZM88 22L99 15L98 29Z" fill="#ffa9a8" stroke="none" />
            <g className="mali-eyes" stroke="none" fill="#422f39">
              <ellipse cx="50" cy="46" rx="4.5" ry="6.2" /><ellipse cx="84" cy="46" rx="4.5" ry="6.2" />
              <circle cx="51" cy="44" r="1.7" fill="white" /><circle cx="85" cy="44" r="1.7" fill="white" />
            </g>
            <path d="M64 49Q67 47 70 49L67 52Z" fill="#804652" strokeWidth="1.4" />
            <path d="M60 53Q63 58 67 52Q71 58 74 53" fill="none" strokeWidth="2.5" />
            <ellipse cx="40" cy="54" rx="6.5" ry="3.5" fill="#ffb1ae" stroke="none" />
            <ellipse cx="94" cy="54" rx="6.5" ry="3.5" fill="#ffb1ae" stroke="none" />
            <path d="M23 47L32 49M25 57L32 56M103 49L112 47M103 56L110 58" strokeWidth="2" />
            <path d="M45 24C31 24 33 13 40 14C37 5 49 3 49 12C58 7 60 20 52 20C58 28 45 32 45 24Z" fill="#fffdfa" strokeWidth="2" />
            <circle cx="46" cy="18" r="3.5" fill="#ffbf38" stroke="none" />
          </g>
          <g key={waves} className={waves ? "mali-reply" : "mali-hello"}>
            <g className="mali-paw">
              <path d="M45 74L32 61C25 51 11 60 16 70Q27 89 39 87" />
              <ellipse cx="27" cy="70" rx="5" ry="4" fill="#f58d96" stroke="none" />
              <path d="M20 65v.4M24 62v.4M29 63v.4" stroke="#f58d96" strokeWidth="3.5" />
            </g>
            {waves > 0 && <path className="mali-heart" d="M14 45C-5 34 8 25 14 32C20 25 32 35 14 45Z" fill="#ff808e" strokeWidth="2" />}
          </g>
        </g>
      </g>
    </svg>
  );
}

export default function Mascot({ milestone, onHide }) {
  const { t } = useTranslation();
  const [waves, setWaves] = useState(0);
  const message = t(`mali.message.${(milestone + waves) % 6}`);
  return (
    <div className="mali">
      <button className="mali-button" type="button" aria-label={t("mali.wave")}
        onClick={() => setWaves(count => count + 1)}>
        <span className="mali-note">
          <span>{message}</span>
          <span className="mali-hint"><Hand size={14} aria-hidden="true" />{t("mali.hint")}</span>
        </span>
        <Mali waves={waves} />
      </button>
      <button className="mali-hide" type="button" aria-label={t("mali.hide")} onClick={onHide}><X size={16} /></button>
      <span className="sr-only" role="status" aria-atomic="true">{message}</span>
    </div>
  );
}
