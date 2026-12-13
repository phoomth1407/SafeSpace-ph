import React from "react";
import { FocusScope } from "@radix-ui/react-focus-scope";

// Reuse Radix's focus stack for existing dialogs, including portalled tools.
// The owner decides whether Escape is safe, e.g. while saving consent.
export default function ModalFocus({ children, onEscape = null }) {
  return (
    <FocusScope asChild loop trapped onKeyDownCapture={event => {
      if (!onEscape || event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing) return;
      if (!(event.target instanceof Element) || event.target.closest('[role="dialog"], [role="alertdialog"]') !== event.currentTarget) return;
      event.preventDefault();
      event.stopPropagation();
      onEscape();
    }}>
      {children}
    </FocusScope>
  );
}

// Only add a tab stop if the text needs keyboard scrolling.
export function PolicyText({ lang, className, children }) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const area = ref.current;
    const update = () => { area.tabIndex = area.scrollHeight > area.clientHeight ? 0 : -1; };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(area);
    return () => observer.disconnect();
  }, [children]);
  return (
    <div ref={ref} role="region" aria-label={lang === "en" ? "Policy text" : "เนื้อหานโยบาย"} className={className}>
      {children}
    </div>
  );
}
