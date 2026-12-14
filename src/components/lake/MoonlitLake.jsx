import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CloudRain, Waves, Wind, Flame, AudioLines, Headphones, Music, MoonStar, House, ArrowLeft,
  Pause, Play, SlidersHorizontal, X, Volume2, VolumeX, EyeOff, Monitor } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { usePerformanceSettings } from "@/lib/performanceSettings";
import LakeCanvas from "./LakeCanvas";
import "./lake.css";

const icons = { rain: CloudRain, ocean: Waves, forest: Wind, fire: Flame, bowl: AudioLines, lofi: Headphones, upload: Music, master: Volume2 };
const qualities = ["auto", "low", "balanced", "high", "ultra", "custom"];

function Level({ id, label, value, change }) {
  const Icon = icons[id];
  const percent = Math.round(value * 100) + "%";
  return (
    <label className="lake-level">
      <Icon size={17} aria-hidden="true" /><span>{label}</span>
      <input type="range" min="0" max="1" step=".01" value={value} aria-label={label} aria-valuetext={percent}
        style={{ backgroundSize: percent + " 4px" }} onChange={event => change(event.target.valueAsNumber)} />
      <span>{percent}</span>
    </label>
  );
}

export default function MoonlitLake({ inside, changeView, channels, mix, setLevel, master, setMaster, playing, togglePlaying, onExit }) {
  const { t } = useTranslation();
  const { quality, setQuality } = usePerformanceSettings();
  const dialog = useRef(null);
  const mixerButton = useRef(null);
  const revealButton = useRef(null);
  const audibleLevel = useRef(master || .6);
  const [target, setTarget] = useState(null);
  const [mixing, setMixing] = useState(() => !inside && window.innerWidth >= 960 && window.innerHeight >= 630);
  const [clean, setClean] = useState(false);
  const exit = useRef(onExit);
  exit.current = onExit;

  useLayoutEffect(() => {
    const view = dialog.current;
    // Request within the launch gesture. A modal dialog alone fills the viewport on iOS
    // and in embedded browsers that restrict the Fullscreen API.
    const root = document.documentElement;
    const ownsScreen = !document.fullscreenElement && document.fullscreenEnabled;
    const changed = () => { if (view.open && !document.fullscreenElement) exit.current(); };
    // Fullscreen promotes the root into the top layer. Show the dialog afterwards
    // so it cannot end up underneath the rest of the app.
    let disposed = false;
    const show = () => {
      if (disposed) {
        if (ownsScreen && document.fullscreenElement === root) void document.exitFullscreen().catch(() => {});
        return;
      }
      view.showModal();
      mixerButton.current?.focus({ preventScroll: true });
    };
    if (ownsScreen) {
      document.addEventListener("fullscreenchange", changed);
      try { root.requestFullscreen().then(show, show); } catch { show(); }
    } else show();
    const close = () => exit.current();
    window.addEventListener("hashchange", close);
    return () => {
      disposed = true;
      window.removeEventListener("hashchange", close);
      document.removeEventListener("fullscreenchange", changed);
      view.close();
      if (ownsScreen && document.fullscreenElement === root) void document.exitFullscreen().catch(() => {});
    };
  }, []);

  useLayoutEffect(() => {
    if (clean) revealButton.current?.focus({ preventScroll: true });
    else mixerButton.current?.focus({ preventScroll: true });
  }, [clean]);

  function switchView() {
    setMixing(false);
    changeView(inside ? "outside" : "cabin");
  }

  function mute() {
    if (master) audibleLevel.current = master;
    setMaster(master ? 0 : audibleLevel.current);
  }

  return createPortal(
    <dialog ref={dialog} id="moonlit-lake" data-inside={inside} aria-label={t(inside ? "lake.cabin" : "lake.title")}
      onCancel={e => { e.preventDefault(); onExit(); }}
      onKeyDown={e => {
        e.stopPropagation();
        if (e.key === "Escape") { e.preventDefault(); onExit(); }
        else if (clean && e.key === "Tab") { e.preventDefault(); setClean(false); }
      }}>
      <LakeCanvas inside={inside} onTarget={setTarget} mix={mix} playing={playing} errorMessage={t("lake.failed")} />
      {clean ? (
        <button ref={revealButton} className="lake-reveal" aria-label={t("lake.show")} onClick={() => setClean(false)} />
      ) : <>
        <button type="button" onClick={switchView}
          className={inside ? "lake-back" : "lake-house"}
          style={inside ? undefined : target ?? { visibility: "hidden" }}
          aria-label={t(inside ? "lake.leave" : "lake.enter")}>
          {inside ? <><ArrowLeft size={17} />{t("lake.leave")}</> :
            <span><House size={15} aria-hidden="true" />{t("lake.enter")}</span>}
        </button>
        <div className="lake-top">
          {!inside && <span><MoonStar size={20} aria-hidden="true" />{t("lake.title")}</span>}
          <button onClick={onExit}><X size={18} />{t("lake.exit")}</button>
        </div>
        <div className="lake-dock">
          <button aria-label={t(playing ? "sound.pause" : "sound.play")} onClick={togglePlaying}>
            {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
          </button>
          <button ref={mixerButton} aria-expanded={mixing} aria-controls="lake-mix" onClick={() => setMixing(!mixing)}>
            <SlidersHorizontal size={18} />{t("lake.mix")}
          </button>
          <button title={t(master ? "lake.mute" : "lake.unmute")} aria-label={t(master ? "lake.mute" : "lake.unmute")} onClick={mute}>
            {master ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
          <button title={t("lake.hide")} aria-label={t("lake.hide")} onClick={() => setClean(true)}><EyeOff size={19} /></button>
        </div>
        <section id="lake-mix" aria-label={t("lake.mix")} hidden={!mixing}>
          <div className="lake-heading">
            <strong>{t("lake.mix")}</strong>
            <button aria-label={t("lake.collapse")} onClick={() => { setMixing(false); mixerButton.current?.focus(); }}><X size={17} /></button>
          </div>
          {channels.map(id => <Level key={id} id={id} label={t("sound." + id)} value={mix[id] || 0} change={v => setLevel(id, v)} />)}
          <div className="lake-master">
            <Level id="master" label={t("lake.master")} value={master} change={setMaster} />
          </div>
          <label className="lake-quality"><Monitor size={17} aria-hidden="true" />{t("lake.graphics")}
            <select aria-label={t("lake.graphics")} value={quality} onChange={e => setQuality(e.target.value)}>
              {qualities.map(q => <option key={q} value={q}>{t("lake." + q)}</option>)}
            </select>
          </label>
        </section>
      </>}
    </dialog>, document.body
  );
}
