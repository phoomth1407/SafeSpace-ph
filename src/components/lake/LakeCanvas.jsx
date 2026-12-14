import { useEffect, useRef, useState } from "react";
import { usePerformanceSettings } from "@/lib/performanceSettings";
import { cabinTarget, drawLake } from "./landscape";
import { createGlass, rooms } from "./cabin";
import wide from "./lake.webp";
import tall from "./portrait.webp";
import cabin from "./cabin.webp";
import cabinTall from "./cabin-tall.webp";

const budgets = {
  low: { pixels: 480000, fps: 20, rows: 54 },
  balanced: { pixels: 1000000, fps: 30, rows: 100 },
  high: { pixels: 2100000, fps: 45, rows: 180 },
  ultra: { pixels: 4200000, fps: 60, rows: 285 },
};

export default function LakeCanvas({ playing, mix, errorMessage, inside, onTarget }) {
  const canvas = useRef(null);
  const clock = useRef(0);
  const { activeQuality, activeAdvancedGraphics: fx, reducedMotion } = usePerformanceSettings();
  const live = useRef({ mix, fx, moving: false });
  const [failed, setFailed] = useState(false);
  const moving = playing && !reducedMotion && Object.values(mix).some(Boolean);
  const redraw = useRef(null);
  const restart = useRef(null);

  useEffect(() => {
    const changed = live.current.moving !== moving;
    live.current = { mix, fx, moving };
    if (changed) restart.current?.();
    else if (!moving) redraw.current?.();
  }, [mix, fx, moving]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext("2d", { alpha: false });
    if (!ctx) { setFailed(true); return; }
    const budget = budgets[activeQuality];
    let image, portrait, frame, previous, glass;
    const interval = 1000 / budget.fps;
    let next = 0;
    function paint() {
      if (!image?.naturalWidth || document.hidden) return;
      drawLake(ctx, image, portrait, clock.current, live.current.mix, live.current.fx, budget.rows, inside, glass);
    }
    redraw.current = paint;
    function loop(now) {
      if (now >= next - .5) {
        if (previous != null) clock.current += Math.min(now - previous, 100) / 1000;
        previous = now;
        next = Math.max(next + interval, now + interval * .5);
        paint();
      }
      frame = requestAnimationFrame(loop);
    }
    function resume() {
      cancelAnimationFrame(frame);
      previous = null;
      next = 0;
      if (document.hidden || !image?.naturalWidth) return;
      paint();
      if (live.current.moving) frame = requestAnimationFrame(loop);
    }
    function resize() {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(devicePixelRatio, fx.canvasScale, Math.sqrt(budget.pixels / (w * h)));
      const vertical = w / h < (inside ? 1.08 : .92);
      if (!inside) onTarget(cabinTarget(w, h, vertical));
      if (el.width === Math.round(w * scale) && el.height === Math.round(h * scale) && image) return;
      // Keep the current frame visible until the next painting has loaded.
      if (el.width !== Math.round(w * scale)) el.width = Math.round(w * scale);
      if (el.height !== Math.round(h * scale)) el.height = Math.round(h * scale);
      if (portrait === vertical) { paint(); return; }
      portrait = vertical;
      if (inside) glass = createGlass(portrait ? rooms.tall : rooms.wide);
      if (image) image.onload = image.onerror = null;
      image = new Image();
      image.onload = () => {
        setFailed(false);
        resume();
        if (!reducedMotion) el.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 520, easing: "ease-out" });
      };
      image.onerror = () => setFailed(true);
      image.src = inside ? (portrait ? cabinTall : cabin) : (portrait ? tall : wide);
    }
    restart.current = resume;
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    document.addEventListener("visibilitychange", resume);
    resize();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", resume);
      if (image) image.onload = image.onerror = null;
      redraw.current = restart.current = null;
    };
  }, [activeQuality, fx.canvasScale, inside, reducedMotion, onTarget]);

  return <>
    <canvas ref={canvas} data-view={inside ? "cabin" : "lake"} data-quality={activeQuality} aria-hidden="true" />
    {failed && <p className="lake-error" role="status">{errorMessage}</p>}
  </>;
}
