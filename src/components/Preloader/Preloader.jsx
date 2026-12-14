import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SkipForward, Volume2, VolumeX } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { usePerformanceSettings } from "@/lib/performanceSettings";
import "./Preloader.css";

// Both paths end at the centre of the heart, 26% down the viewport.
const trails = [
  "M-16 322 C156 196 250 492 413 275 S213 108 311 221 S530 289 600 200",
  "M1216 43 C1085 118 975 430 796 250 S1005 75 905 196 S694 273 600 200",
];

function LightTrails() {
  return (
    <svg className="intro-trails" viewBox="0 0 1200 400" preserveAspectRatio="none" fill="none">
      {trails.map((d, i) => (
        <g key={d} stroke={i ? "#ffc59f" : "#8eeaff"} strokeLinecap="round">
          <path d={d} pathLength="1" strokeWidth="13" opacity=".07" />
          <path d={d} pathLength="1" strokeWidth="5" opacity=".23" />
          <path d={d} pathLength="1" strokeWidth="1.5" />
          <path d={d} pathLength="1" strokeWidth="19" opacity=".25" className="intro-comet" />
          <path d={d} pathLength="1" strokeWidth="5" stroke="white" className="intro-comet" />
        </g>
      ))}
    </svg>
  );
}

// Individually animate the shapes of the app icon without its square background.
function Emblem() {
  return (
    <svg className="intro-emblem" viewBox="96 96 320 372" fill="white">
      <defs>
        <linearGradient id="intro-pink" x2=".75" y2="1">
          <stop stopColor="#fff2cf" /><stop offset=".55" stopColor="#ffadc3" /><stop offset="1" stopColor="#fe70a5" />
        </linearGradient>
        <linearGradient id="intro-blue" x2=".65" y2="1">
          <stop stopColor="#90e8ff" /><stop offset="1" stopColor="#7561ed" />
        </linearGradient>
      </defs>
      <g className="intro-embrace">
        <path d="M132 361c18-38 47-67 84-82 14-6 27-9 40-9s26 3 40 9c37 15 66 44 84 82-20 36-47 59-79 69-15 5-30 7-45 7s-30-2-45-7c-32-10-59-33-79-69Z" />
        <path d="M178 302c22-22 48-33 78-33s56 11 78 33c-10 29-28 50-53 63-11 6-19 15-25 29-6-14-14-23-25-29-25-13-43-34-53-63Z" fill="url(#intro-blue)" />
        <circle cx="256" cy="215" r="36" />
      </g>
      <path className="intro-heart" d="M256 147c-25-32-75-8-60 30 9 23 39 36 60 52 21-16 51-29 60-52 15-38-35-62-60-30Z" fill="url(#intro-pink)" />
      <path className="intro-rays" d="M164 179l-18-18M348 179l18-18M174 224h-25M338 224h25" stroke="#ffe5cf" strokeWidth="10" strokeLinecap="round" />
    </svg>
  );
}

function Dawn() {
  return (
    <div className="intro-art" aria-hidden="true">
      <div className="intro-sky" />
      <div className="intro-sun" />
      <div className="intro-reflection">
        {[24, 46, 31, 56, 40, 69, 36, 49, 79, 45, 86, 59].map((width, i) =>
          <i key={width} style={{ width: width + "%", animationDelay: (i % 5) * -.32 + "s" }} />
        )}
      </div>
      <div className="intro-flock">
        {[0, 1, 2].map(i => (
          <svg key={i} viewBox="0 0 30 12">
            <path d="M0 1Q8 0 15 7Q22 0 30 1Q20 3 15 12Q10 3 0 1" />
          </svg>
        ))}
      </div>
      <div className="intro-pines" />
      {[[12, 27], [72, 15], [18, 46], [89, 44], [36, 9], [79, 34], [62, 21], [25, 19]].map(([x, y], i) =>
        <i className="intro-star" key={x} style={{ left: x + "%", top: y + "%", animationDelay: i * -.67 + "s" }} />
      )}
      <LightTrails />
      <div className="intro-bloom" />
      <div className="intro-ring" />
      <Emblem />
    </div>
  );
}

// Schedule once on the audio clock. If autoplay is blocked, the clock
// waits at the first note until the browser accepts a user gesture.
function startChime() {
  const audio = new AudioContext();
  void audio.resume().catch(() => {});
  [293.66, 440, 587.33, 659.25, 880].forEach((hz, i) => {
    const note = audio.createOscillator();
    const volume = audio.createGain();
    const time = audio.currentTime + [0, .14, .39, .92, 1.34][i];
    note.frequency.value = hz;
    volume.gain.setValueAtTime(.0001, time);
    volume.gain.exponentialRampToValueAtTime(.105 / (1 + i * .24), time + .055);
    volume.gain.exponentialRampToValueAtTime(.0001, time + 1.9);
    note.connect(volume).connect(audio.destination);
    note.start(time);
    note.stop(time + 2);
  });
  return audio;
}

export default function Preloader({ onComplete }) {
  const { lang } = useTranslation();
  const thai = lang === "th";
  const { activeQuality, reducedMotion } = usePerformanceSettings();
  const dialog = useRef(null);
  const [soundOn, setSoundOn] = useState(true);
  const [soundUnavailable, setSoundUnavailable] = useState(false);
  const duration = activeQuality === "low" ? 3400 : 4800;

  useLayoutEffect(() => {
    const intro = dialog.current;
    if (reducedMotion || !intro?.showModal) {
      onComplete();
      return;
    }
    intro.showModal();
    intro.focus({ preventScroll: true });
    return () => intro.close();
  }, [onComplete, reducedMotion]);

  useEffect(() => {
    // A slow image, hidden tab or disabled CSS animations must never block entry.
    const timeout = window.setTimeout(onComplete, duration);
    return () => window.clearTimeout(timeout);
  }, [onComplete, duration]);

  useEffect(() => {
    const intro = dialog.current;
    if (!soundOn || reducedMotion || !intro?.open) return;

    let audio;
    try {
      audio = startChime();
    } catch {
      setSoundUnavailable(true);
      return;
    }

    function resume(event) {
      if (audio.state !== "suspended" || event.key === "Escape" || event.target.closest("button")) return;
      void audio.resume().catch(() => {});
    }

    intro.addEventListener("click", resume);
    intro.addEventListener("keydown", resume);
    return () => {
      intro.removeEventListener("click", resume);
      intro.removeEventListener("keydown", resume);
      void audio.close().catch(() => {});
    };
  }, [soundOn, reducedMotion]);

  if (reducedMotion) return null;
  const canReveal = typeof CSS !== "undefined" && "registerProperty" in CSS
    && CSS.supports("mask-image", "radial-gradient(transparent, black)");
  return (
    <dialog
      id="preloader"
      className={canReveal ? "intro-ripple" : undefined}
      ref={dialog}
      aria-label={thai ? "กำลังเปิด SafeSpace" : "Opening SafeSpace"}
      onCancel={onComplete}
      style={{ animationDuration: duration + "ms" }}
    >
      <Dawn />
      <div className="intro-copy">
        <h1 aria-label="SafeSpace">
          <span>Safe</span><em>Space</em>
        </h1>
        <p>{thai ? "พื้นที่สงบสำหรับใจคุณ" : "A calm place for your mind"}</p>
      </div>
      <div className="intro-actions">
        <button type="button" onClick={onComplete}>
          {thai ? "ข้าม" : "Skip"} <SkipForward size={15} aria-hidden="true" />
        </button>
        {!soundUnavailable && (
          <button type="button" onClick={() => setSoundOn(on => !on)} aria-pressed={soundOn}
            aria-label={thai ? "เปิดหรือปิดเสียง" : "Toggle sound"}>
            {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        )}
      </div>
    </dialog>
  );
}
