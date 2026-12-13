import React, { useRef, useState } from "react";
import { Globe } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// Keep every link in the regular Tab order. Arrows move focus only.
export function moveInNavigation(event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return;
  const items = Array.from(event.currentTarget.querySelectorAll("a[href], button:not(:disabled)"));
  const index = items.indexOf(event.target);
  if (index < 0) return;
  let next;
  switch (event.key) {
    case "Home": next = 0; break;
    case "End": next = items.length - 1; break;
    case "ArrowUp":
    case "ArrowLeft": next = (index + items.length - 1) % items.length; break;
    case "ArrowDown":
    case "ArrowRight": next = (index + 1) % items.length; break;
    default: return;
  }
  event.preventDefault();
  items[next].focus();
}

export function LanguagePicker() {
  const { lang, setLang } = useTranslation();
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  const name = lang === "en" ? "Change language" : "เปลี่ยนภาษา";
  return (
    <div role="group" aria-label={name} className="relative" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button type="button" ref={trigger} aria-expanded={open} aria-label={name} title={name}
        onClick={() => setOpen(!open)}
        onKeyDown={event => {
          if (event.key === "Escape") close();
          if (["ArrowDown", "ArrowUp"].includes(event.key)) {
            event.preventDefault();
            setOpen(true);
            const index = event.key === "ArrowDown" ? 0 : 1;
            requestAnimationFrame(() => trigger.current?.nextElementSibling?.children[index]?.focus());
          }
        }}
        className="flex items-center gap-1 text-xs text-slate-400 px-2.5 py-1.5 rounded-full hover:bg-slate-800 hover:text-slate-200 transition-colors">
        <Globe className="w-3.5 h-3.5" />
        {lang === "en" ? "EN" : "ไทย"}
      </button>
      {open && (
        <div role="group" aria-label={name} className="absolute right-0 mt-1 w-28 bg-slate-900 border border-slate-800 rounded-xl shadow-xl py-1 z-50"
          onKeyDown={event => {
            if (event.key === "Escape") close();
            else moveInNavigation(event);
          }}>
          {["th", "en"].map(code => (
            <button type="button" key={code} lang={code} aria-pressed={code === lang}
              onClick={() => { setLang(code); close(); }}
              className={cn("w-full text-left px-3 py-1.5 text-xs hover:bg-slate-800", lang === code ? "text-rose-300" : "text-slate-300")}>
              {code === "en" ? "English" : "ภาษาไทย"}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
