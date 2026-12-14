import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const STORAGE_KEY = "safespace_scroll_positions";

function readPositions() {
  try { return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "{}") || {}; }
  catch { return {}; }
}

function savePosition(key, top) {
  try {
    const positions = readPositions();
    delete positions[key];
    positions[key] = top;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(Object.entries(positions).slice(-30))));
  } catch { /* Scrolling still works when tab storage is unavailable. */ }
}

const getHashId = (hash) => {
  const rawId = hash.slice(1);
  try { return decodeURIComponent(rawId); }
  catch { return rawId; }
};

export default function ScrollToTop({ startAtTop }) {
  const skipFirstRestore = useRef(startAtTop);
  const { key, pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    return () => { history.scrollRestoration = previous; };
  }, []);

  useEffect(() => {
    const entry = key === "default" ? `default:${pathname}` : key;
    const saved = skipFirstRestore.current ? undefined : readPositions()[entry];
    skipFirstRestore.current = false;
    let position = navigationType === "POP" && Number.isFinite(saved) ? Math.max(0, saved) : 0;
    let restoring = position > 0;
    let observer;
    let timeout;

    const rememberScroll = () => { if (!restoring) position = window.scrollY; };
    const save = () => savePosition(entry, position);
    const saveWhenHidden = () => { if (document.hidden) save(); };
    const stopRestoring = () => {
      restoring = false;
      observer?.disconnect();
      window.clearTimeout(timeout);
    };
    const restore = () => {
      if (!restoring) return;
      window.scrollTo({ top: position, behavior: "instant" });
      if (Math.abs(window.scrollY - position) < 2) stopRestoring();
    };

    if (restoring) {
      // The lazy route may still be too short to reach the saved position.
      observer = new ResizeObserver(restore);
      observer.observe(document.body);
      timeout = window.setTimeout(stopRestoring, 5000);
      restore();
    } else if (hash) {
      timeout = window.setTimeout(() => {
        document.getElementById(getHashId(hash))?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }

    window.addEventListener("scroll", rememberScroll, { passive: true });
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", saveWhenHidden);
    window.addEventListener("wheel", stopRestoring, { passive: true });
    window.addEventListener("touchmove", stopRestoring, { passive: true });
    return () => {
      save();
      stopRestoring();
      window.removeEventListener("scroll", rememberScroll);
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", saveWhenHidden);
      window.removeEventListener("wheel", stopRestoring);
      window.removeEventListener("touchmove", stopRestoring);
    };
  }, [key, pathname, hash, navigationType]);

  return null;
}
