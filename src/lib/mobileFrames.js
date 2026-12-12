// Count animation frame callbacks, not GPU frames. Ignore isolated late frames.
// Samples stay in memory for this visit and never contain page content or URLs.
export function summarizeFrames(gaps) {
  const sorted = [...gaps].sort((a, b) => a - b);
  const elapsed = gaps.reduce((sum, gap) => sum + gap, 0);
  const fps = Math.round(1000 * gaps.length / elapsed);
  const p95 = Math.round(sorted[Math.ceil(gaps.length * 0.95) - 1]);
  const slow = gaps.filter(gap => gap > 25).length;
  return { fps, p95, strained: fps < 45 && slow >= gaps.length * 0.2 };
}

export const PAGE_CHANGE_EVENT = "safespace:page-change";

export function sampleFrames(onSample) {
  let request = 0;
  let timer = 0;
  let activity;
  let start;
  let previous;
  const gaps = [];
  const counts = { background: 0, scroll: 0, transition: 0 };

  function frame(now) {
    if (document.hidden) { request = 0; return; }
    if (previous != null) gaps.push(now - previous);
    start ??= now;
    previous = now;
    if (now - start < 1500) {
      request = requestAnimationFrame(frame);
      return;
    }
    request = 0;
    counts[activity]++;
    onSample(activity, summarizeFrames(gaps));
    if (counts.background < 2) scheduleBackground();
  }

  function begin(kind) {
    if (document.hidden || counts[kind] >= 2) return;
    if (request && (activity === kind || (kind !== "transition" && activity !== "background"))) return;
    if (request) cancelAnimationFrame(request);
    activity = kind;
    start = previous = undefined;
    gaps.length = 0;
    request = requestAnimationFrame(frame);
  }

  function scheduleBackground() {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => begin("background"), 2000);
  }
  const scroll = () => begin("scroll");
  const transition = () => begin("transition");
  function visibility() {
    if (request) cancelAnimationFrame(request);
    request = 0;
    if (!document.hidden) scheduleBackground();
  }
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener(PAGE_CHANGE_EVENT, transition);
  document.addEventListener("visibilitychange", visibility);
  scheduleBackground();
  return () => {
    window.clearTimeout(timer);
    cancelAnimationFrame(request);
    window.removeEventListener("scroll", scroll);
    window.removeEventListener(PAGE_CHANGE_EVENT, transition);
    document.removeEventListener("visibilitychange", visibility);
  };
}
