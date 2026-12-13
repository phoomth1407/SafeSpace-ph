import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import { usePerformanceSettings } from "@/lib/performanceSettings";
import { advance, createScene, FINISH, RELEASE, stir } from "@/lib/thoughtPhysics";
import { makeGlow, paint, stampThought } from "./release/paint";
import "./release/release.css";

const captions = {
  wind: ["Let the breeze carry it away.", "ปล่อยให้สายลมพาไป"],
  river: ["Let it float with the current.", "ปล่อยให้สายน้ำค่อย ๆ พาไป"],
  garden: ["Let the earth hold it.", "ให้ผืนดินช่วยรับไว้"],
  starlight: ["Watch it become starlight.", "มองดูความคิดกลายเป็นแสงดาว"],
};

export default function ThoughtReleaseScene({ thought, ritual, language, onContinue }) {
  const canvasRef = useRef(null);
  const worldRef = useRef(null);
  const { activeQuality, activeAdvancedGraphics, reducedMotion } = usePerformanceSettings();
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(reducedMotion);
  const [replay, setReplay] = useState(0);
  const [caption, setCaption] = useState(0);
  const [unavailable, setUnavailable] = useState(false);
  const en = language === "en";
  const complete = reducedMotion || ready || unavailable;
  const lines = [
    en ? "Breathe in…" : "หายใจเข้า…",
    en ? "Let it go slowly…" : "ค่อย ๆ ผ่อนลมหายใจออก…",
    captions[ritual][en ? 0 : 1],
    en ? "Take one easy breath" : "หายใจสบาย ๆ หนึ่งครั้ง",
  ];

  useEffect(() => {
    // Keep the same simulation across pauses, rotation and Auto quality changes.
    worldRef.current = null;
  }, [thought, ritual, replay]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion || unavailable) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) { setUnavailable(true); return; }
    if (!worldRef.current) {
      // Counteract the taller scene on narrow displays before sampling letters.
      const projection = Math.min(1, canvas.clientWidth / canvas.clientHeight * .64) || 1;
      const ink = stampThought(thought, activeAdvancedGraphics.particleCount, projection);
      if (!ink) { setUnavailable(true); return; }
      worldRef.current = {
        world: createScene(ritual, ink.points, activeAdvancedGraphics, projection),
        glow: makeGlow(), stamp: ink.stamp, elapsed: 0,
      };
    }
    const state = worldRef.current;
    const { world, stamp, glow } = state;
    world.graphics = activeAdvancedGraphics;

    function fit() {
      const scale = Math.min(window.devicePixelRatio || 1, world.graphics.canvasScale);
      const width = Math.min(1800, Math.max(1, Math.round(canvas.clientWidth * scale)));
      const height = Math.min(1200, Math.max(1, Math.round(canvas.clientHeight * scale)));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      ctx.setTransform(width / 1000, 0, 0, height / 640, 0, 0);
      paint(ctx, world, stamp, glow);
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    let previous = performance.now();
    let frame = 0;
    let line = -1;
    function draw(now) {
      const seconds = Math.min(.12, Math.max(0, now - previous) / 1000);
      previous = now;
      const speed = state.elapsed < RELEASE ? 1 : world.graphics.motionSpeed;
      state.elapsed += seconds * speed;
      advance(world, state.elapsed);
      paint(ctx, world, stamp, glow);
      const next = world.time < 2.6 ? 0 : world.time < 5 ? 1 : world.time < 11 ? 2 : 3;
      if (line !== next) { line = next; setCaption(next); }
      if (state.elapsed >= FINISH) { setReady(true); return; }
      frame = requestAnimationFrame(draw);
    }
    function sync() {
      cancelAnimationFrame(frame);
      previous = performance.now();
      world.pointer = null;
      if (!paused && !ready && !document.hidden) frame = requestAnimationFrame(draw);
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [activeAdvancedGraphics, ritual, thought, replay, paused, ready, reducedMotion, unavailable]);

  const interact = event => {
    const world = worldRef.current?.world;
    if (!world || paused || complete) return;
    const box = event.currentTarget.getBoundingClientRect();
    stir(world, (event.clientX - box.left) * 1000 / box.width, (event.clientY - box.top) * 640 / box.height);
  };
  const stop = () => {
    if (worldRef.current) worldRef.current.world.pointer = null;
  };
  const pauseLabel = paused ? (en ? "Resume" : "เล่นต่อ") : (en ? "Pause" : "หยุดชั่วคราว");
  return (
    <div className="release-player">
      <div className="thought-release-scene" data-scene-quality={activeQuality} data-ritual={ritual}
        style={{ backgroundImage: "url(" + import.meta.env.BASE_URL + "release/" + ritual + ".webp)" }}>
        {!reducedMotion && !unavailable && <canvas ref={canvasRef} aria-hidden="true"
          onPointerDown={interact} onPointerMove={interact} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} />}
        <p className="scene-caption" role="status">
          <span key={complete ? 3 : caption}>{lines[complete ? 3 : caption]}</span>
        </p>
        {complete && <div className="breath-light" aria-hidden="true" />}
        <p className="scene-hint">
          {reducedMotion || unavailable || caption === 3 && !complete ? (en ? "Take your time." : "ค่อย ๆ ทำตามจังหวะของคุณ")
            : complete ? (en ? "Follow the glow as it rises and softens." : "มองแสงที่ค่อย ๆ สว่างขึ้นและจางลง")
            : (en ? "Move your finger or mouse through the light" : "ลองลากนิ้วหรือเลื่อนเมาส์ผ่านแสง")}
        </p>
      </div>
      <div className="release-controls">
        {!reducedMotion && !unavailable && <>
          {!complete && <button type="button" aria-label={pauseLabel} title={pauseLabel} onClick={() => setPaused(value => !value)}>
            {paused ? <Play size={19} /> : <Pause size={19} />}
          </button>}
          <button type="button" aria-label={en ? "Replay" : "เล่นอีกครั้ง"} title={en ? "Replay" : "เล่นอีกครั้ง"}
            onClick={() => { setPaused(false); setReady(false); setCaption(0); setReplay(n => n + 1); }}>
            <RotateCcw size={18} />
          </button>
        </>}
        <p>{en ? "Nothing here is saved or sent." : "สิ่งที่เขียนจะไม่ถูกบันทึกหรือส่งไปที่ใด"}</p>
        <button type="button" className="release-next" onClick={onContinue}>
          {complete ? (en ? "Continue" : "ไปต่อ") : (en ? "Skip" : "ข้าม")} <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}
