import { bloom, constellation, crane, dust, wake } from "./paper.js";

const root = document.documentElement;
const nav = document.querySelector(".nav");
const menu = nav.querySelector(".section-menu");
const links = document.getElementById("sections");
const pause = document.getElementById("artToggle");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const mobile = matchMedia("(max-width:760px) and (orientation:portrait)");
const clamp = n => Math.min(1, Math.max(0, n));
const ease = n => clamp(n) ** 2 * (3 - 2 * clamp(n));

menu.hidden = false;
function expand(open) {
  links.classList.toggle("expanded", open);
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("solid", open || scrollY > 40);
}
menu.addEventListener("click", event => {
  const open = !links.classList.contains("expanded");
  expand(open);
  if (open && !event.detail) links.querySelector("a").focus();
});
document.addEventListener("click", event => {
  if (links.classList.contains("expanded") && !menu.contains(event.target)) expand(false);
});
nav.addEventListener("keydown", event => {
  if (event.key === "Escape" && links.classList.contains("expanded")) {
    expand(false);
    menu.focus();
  }
});
nav.addEventListener("focusout", event => {
  if (!nav.contains(event.relatedTarget)) expand(false);
});

const line = nav.querySelector(".read-line");
const timeline = document.querySelector(".tl");
const sections = Array.from(links.querySelectorAll("a"), a => [a, document.querySelector(a.hash)]);
function trackPage() {
  nav.classList.toggle("solid", scrollY > 40 || links.classList.contains("expanded"));
  line.style.transform = "scaleX(" + clamp(scrollY / Math.max(1, root.scrollHeight - innerHeight)) + ")";
  for (const [link, section] of sections) {
    const box = section.getBoundingClientRect();
    if (box.top <= innerHeight * .4 && box.bottom > innerHeight * .4) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  const box = timeline.getBoundingClientRect();
  timeline.style.setProperty("--draw", clamp((innerHeight * .65 - box.top) / box.height));
}

const sky = document.querySelector(".flight-sky");
const stops = Array.from(document.querySelectorAll(".flight-stop"));
for (const stop of stops) {
  stop.querySelector(".journey-link").addEventListener("focus", event => {
    if (event.target.matches(":focus-visible")) stop.scrollIntoView({ behavior: "instant" });
  });
}
const sun = sky.querySelector(".sun");
const reflection = sky.querySelector(".sun-path");
const dawn = sky.querySelector(".sunrise");
const trees = sky.querySelector(".treeline");
const night = sky.querySelector(".moonlake");
const dusk = sky.querySelector(".sunset");
const surfaces = Array.from(document.querySelectorAll(".flight-sky, .vista, .blueprint"), el => {
  const canvas = el.querySelector("canvas");
  return { el, canvas, ctx: canvas.getContext("2d"), landscape: el.querySelector(".vista-sky") };
}).filter(surface => surface.ctx);

function fit({ el, canvas }) {
  const density = Math.min(devicePixelRatio || 1, 1.6, 1850 / el.clientWidth, 1500 / el.clientHeight);
  const w = Math.round(el.clientWidth * density), h = Math.round(el.clientHeight * density);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
}

let moving = false;
let mouseX = 0, mouseY = 0;
let lookX = 0, lookY = 0;
const { sin, cos, PI } = Math;

// Use the real section positions, even when translated copy wraps or the user zooms.
function fly(ctx, w, h, t) {
  const portrait = mobile.matches;
  const rects = stops.map(el => el.getBoundingClientRect());
  const position = rects.map(rect => (rect.top + Math.max(0, rect.height - sky.clientHeight) * .5) / rect.height);
  const phase = value => moving ? ease((value - .18) / .64) : Number(value > .5);
  const leg1 = phase(-position[0]), leg2 = phase(-position[1]);
  if (dirty) {
    stops.forEach((el, index) => {
      const offset = position[index];
      const copy = el.querySelector(".flight-copy");
      const stage = moving && rects[index].height <= sky.clientHeight + 1 && !(index === 2 && offset < 0);
      const visibility = stage ? 1 - ease((Math.abs(offset) - .15) / .27) : 1;
      copy.style.setProperty("--visibility", visibility);
      copy.style.setProperty("--lift", (stage ? -Math.max(-.42, Math.min(.42, offset)) * .74 * rects[index].height : 0) + "px");
      copy.classList.toggle("between", visibility === 0);
    });
  }
  const progress = leg1 + leg2;
  const crossing = leg1 - leg2;
  const turn = sin(PI * progress);
  const scale = 1 + .17 * Math.abs(turn);
  const angle = -.33 - (PI - .66) * crossing + lookX * .15;
  const x = w * (portrait ? .52 - .04 * crossing : .731 - .462 * crossing) + lookX * .034 * w;
  const y = h * ((portrait ? .268 : .492) + .018 * sin(t * 1.5) + .033 * lookY - (portrait ? .015 : .055) * turn);
  const size = (portrait ? Math.min(.226 * w, .105 * h) : Math.min(.143 * w, .244 * h)) * scale;
  if (dirty) {
    sky.style.setProperty("--side", crossing > .5 ? -1 : 1);
    sky.style.setProperty("--shade", ease(Math.abs(crossing - .5) * 3.6));
    dawn.style.transform = "scale(" + (1 + .16 * leg1) + ")";
    trees.style.transform = "scale(" + (1 + .86 * leg1) + ")";
    reflection.style.opacity = sun.style.opacity = trees.style.opacity = 1 - ease(leg1 * 1.55);
    night.style.opacity = leg1;
    dusk.style.opacity = leg2;
    night.style.transform = "scale(" + (1.14 - .14 * crossing) + ")";
    dusk.style.transform = "scale(" + (1.28 - .28 * leg2) + ")";
  }
  dust(ctx, w, h, t, portrait ? 38 : 86);
  const direction = cos(angle) >= 0 ? 1 : -1;
  ctx.save();
  if (Math.abs(cos(angle)) > .28) wake(ctx, x, y, size * Math.abs(cos(angle)), t, direction);
  ctx.restore();
  crane(ctx, x, y, size, angle, .055 + .38 * turn + .05 * sin(t) + lookY * .12, t * 2.1 + progress * 4);
}

function panorama(surface, w, h, t, box) {
  const { ctx, el, landscape } = surface;
  const progress = moving ? clamp((innerHeight - box.top) / (innerHeight + box.height)) : .5;
  const compact = box.width <= 790;
  const x = w * (compact ? .5 : .74), y = h * (compact ? .30 : .5);
  const size = Math.min(w * (compact ? .225 : .141), h * (compact ? .148 : .274));
  if (dirty) landscape.style.transform = "scale(1.18) translateY(" + (progress - .5) * 14 + "%)";
  dust(ctx, w, h, t, compact ? 32 : 72);
  const form = ease(progress * 2.75 - .21);
  if (el.dataset.landscape === "garden") {
    for (let i = 0; i < 4; i++) {
      const radius = (t * .19 + i * .25) % 1;
      ctx.strokeStyle = "rgba(250,255,206," + (1 - radius) * .69 + ")";
      ctx.beginPath();
      ctx.ellipse(x, y + size * .54, size * radius * 1.8, size * radius * .34, 0, 0, PI * 2);
      ctx.stroke();
    }
    bloom(ctx, x, y + size * .52, size, t, form);
  } else if (el.dataset.landscape === "stars") {
    constellation(ctx, x, y, size, t, form, compact ? 165 : 310);
  } else {
    const cx = x - (1 - form) * .41 * w;
    wake(ctx, cx, y, size, t, 1);
    crane(ctx, cx, y, size, -.36, .07 + .25 * (1 - form), t * 2);
  }
}

// One frame scheduler for the whole page. Nothing is painted while reading
// the demos or documentation. Scrolling never waits on a timer or animation.
let frame = 0, last = 0, clock = 0, dirty = true;
function schedule() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
}
function draw(now) {
  frame = 0;
  if (dirty) trackPage();
  const dt = Math.min((now - last) / 1000, .08);
  if (!dirty && dt < 1 / 32) { schedule(); return; }
  last = now;
  if (moving) clock += dt;
  lookX += (mouseX - lookX) * .095;
  lookY += (mouseY - lookY) * .095;
  let visible = false;
  for (const surface of surfaces) {
    const { el, ctx, canvas } = surface;
    const box = el.getBoundingClientRect();
    if (box.bottom <= 0 || box.top >= innerHeight || !box.width || !box.height) continue;
    if (!surface.sized) { fit(surface); surface.sized = true; }
    visible = true;
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);
    if (el === sky) fly(ctx, width, height, clock);
    else if (surface.landscape) panorama(surface, width, height, clock, box);
    else {
      const orbit = moving ? (innerHeight * .5 - box.top - box.height * .5) / innerHeight : 0;
      crane(ctx, width / 2, height * .56, Math.min(width * .247, height * .29),
        -.3 + clock * .27 + orbit * 3 + lookX * .5, .12, clock * 1.5, true);
    }
  }
  dirty = false;
  if (moving && visible) schedule();
}
function update() { dirty = true; schedule(); }
function reflow() {
  for (const surface of surfaces) surface.sized = false;
  update();
}
function motion() {
  moving = !reduced.matches && pause.getAttribute("aria-pressed") === "false";
  root.classList.toggle("moving", moving);
  root.classList.toggle("art-paused", !moving);
  pause.hidden = reduced.matches || !surfaces.length;
  if (reduced.matches) mouseX = mouseY = lookX = lookY = clock = 0;
  if (!moving) { mouseX = lookX; mouseY = lookY; }
  reflow();
}
pause.addEventListener("click", () => {
  pause.setAttribute("aria-pressed", String(moving));
  motion();
});
reduced.addEventListener("change", motion);
window.addEventListener("scroll", update, { passive:true });
window.addEventListener("resize", reflow);
window.addEventListener("pointermove", event => {
  if (!moving || event.pointerType !== "mouse") return;
  mouseX = event.clientX / innerWidth - .5;
  mouseY = event.clientY / innerHeight - .5;
}, { passive:true });
document.addEventListener("visibilitychange", update);
if ("ResizeObserver" in window) new ResizeObserver(reflow).observe(document.body);
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("in");
      io.unobserve(target);
    }
  });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));
} else document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
motion();
