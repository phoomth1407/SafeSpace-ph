import React, { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import { ArrowRight, ClipboardList, Languages, Mail, Search, SlidersHorizontal, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "@/lib/i18n";

const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K";

export default function QuickNavigation({ links, focusContent }) {
  const { lang } = useTranslation();
  const en = lang === "en";
  const [open, setOpen] = useState(false);
  const previous = useRef(null);
  const destination = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const title = en ? "Quick jump" : "ไปยังหน้า";
  const pages = [
    ...links,
    { to: "/assessment", icon: ClipboardList, label: en ? "Assessment" : "แบบประเมิน" },
    { to: "/settings/graphics", icon: SlidersHorizontal, label: en ? "Advanced graphics" : "กราฟิกขั้นสูง" },
    { to: "/language", icon: Languages, label: en ? "Choose language" : "เลือกภาษา" },
    { to: "/contact-admin", icon: Mail, label: en ? "Contact Admin" : "ติดต่อผู้ดูแล" },
  ];

  useEffect(() => {
    const onShortcut = event => {
      if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey) return;
      if (!(event.ctrlKey || event.metaKey) || (event.code !== "KeyK" && event.key.toLowerCase() !== "k")) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable ||
        target.closest("input, textarea, select, [role=textbox], [role=combobox]"))) return;
      if (document.querySelector('#preloader, [aria-modal="true"], [role="dialog"], [role="alertdialog"], dialog[open]')) return;
      event.preventDefault();
      previous.current = document.activeElement;
      setOpen(true);
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);

  const go = to => {
    destination.current = to;
    setOpen(false);
    if (to !== pathname) navigate(to);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger type="button" aria-label={title} title={`${title} (${shortcut})`}
        aria-keyshortcuts="Control+k Meta+k"
        className="quick-jump flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300/70 bg-white/70 text-xs font-medium text-slate-700 hover:bg-sky-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10">
        <Search aria-hidden="true" className="h-4 w-4" />
        <span className="hidden lg:inline">{title}</span>
        <kbd aria-hidden="true" className="hidden rounded-md border border-slate-300/80 px-1.5 py-0.5 font-sans text-[11px] dark:border-white/20 lg:inline">{shortcut}</kbd>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[400] bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Content
          onCloseAutoFocus={event => {
            if (destination.current) {
              event.preventDefault();
              if (destination.current === pathname) focusContent();
            } else if (previous.current?.isConnected) {
              event.preventDefault();
              previous.current.focus({ preventScroll: true });
            }
            destination.current = null;
            previous.current = null;
          }}
          className="fixed left-1/2 top-1/2 z-[401] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-white/10 dark:bg-slate-900 dark:text-white">
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <Command label={title} loop vimBindings={false}>
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 dark:border-white/10">
              <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-violet-500" />
              <Command.Input placeholder={en ? "Search pages…" : "ค้นหาหน้า…"}
                className="my-2 h-12 min-w-0 flex-1 rounded-xl px-2 bg-transparent text-base outline-none placeholder:text-slate-500 dark:placeholder:text-slate-400" />
              <Dialog.Close aria-label={en ? "Close quick jump" : "ปิดเมนูไปยังหน้า"}
                className="grid h-9 w-9 place-items-center rounded-full hover:bg-slate-100 dark:hover:bg-white/10">
                <X aria-hidden="true" className="h-4 w-4" />
              </Dialog.Close>
            </div>
            <Command.List className="max-h-[min(29rem,calc(100dvh-9rem))] overflow-y-auto overscroll-contain p-2">
              <Command.Empty className="p-5 text-center text-sm">{en ? "No matching pages" : "ไม่พบหน้าที่ตรงกัน"}</Command.Empty>
              {pages.map(({ to, label, icon: Icon }) => (
                <Command.Item key={to} value={to} keywords={[label, to === "/" ? "home" : to.slice(1)]} onSelect={() => go(to)}
                  className="group flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm data-[selected=true]:bg-violet-100 data-[selected=true]:text-violet-900 dark:data-[selected=true]:bg-violet-400/20 dark:data-[selected=true]:text-violet-100">
                  <Icon aria-hidden="true" className="h-4 w-4" />
                  {label}
                  <ArrowRight aria-hidden="true" className="ml-auto h-4 w-4 opacity-0 group-data-[selected=true]:opacity-100" />
                </Command.Item>
              ))}
            </Command.List>
          </Command>
          <Dialog.Description className="border-t border-slate-200 px-5 py-3 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">
            {en ? "↑ ↓ Move    ·    Enter Open    ·    Esc Close" : "↑ ↓ เลือก    ·    Enter เปิด    ·    Esc ปิด"}
          </Dialog.Description>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
