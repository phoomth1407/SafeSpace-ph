import { random, RELEASE, smooth, starPoint } from "@/lib/thoughtPhysics";

const TAU = Math.PI * 2;
const { sin, cos } = Math;
const colors = {
  soft: ["#fff7ef", "#fed4e6", "#dafff0", "#c7edff"],
  cosmic: ["#94c5ff", "#fcc4ff", "#c6b9ff", "#fff4ce"],
  wind: ["#ffe09d", "#ffbba8", "#fff6d9", "#ffc7df"],
  river: ["#b5fffb", "#7adfff", "#dcf7ff", "#fff3ba"],
  garden: ["#fff5a5", "#ffcaa1", "#fffadd", "#adffc2"],
  starlight: ["#fff2bf", "#c3edff", "#ffcdf8", "#fefeff"],
};

function splitLongToken(token, context, maxWidth) {
  const graphemes = typeof Intl.Segmenter === "function"
    ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(token), (item) => item.segment)
    : Array.from(token);
  const pieces = [];
  let piece = "";
  for (const grapheme of graphemes) {
    if (piece && context.measureText(piece + grapheme).width > maxWidth) {
      pieces.push(piece);
      piece = grapheme;
    } else piece += grapheme;
  }
  if (piece) pieces.push(piece);
  return pieces;
}

function wrapThought(text, context, maxWidth) {
  const lines = [];
  for (const paragraph of text.trim().split(/\n+/)) {
    let line = "";
    for (const token of paragraph.match(/\s+|[^\s]+/gu) || []) {
      if (/^\s+$/u.test(token)) {
        if (line) line += " ";
        continue;
      }
      const pieces = context.measureText(token).width <= maxWidth
        ? [token]
        : splitLongToken(token, context, maxWidth);
      for (const piece of pieces) {
        const next = line ? `${line}${piece}` : piece;
        if (line && context.measureText(next).width > maxWidth) {
          lines.push(line);
          line = piece;
        } else line = next;
      }
    }
    if (line) lines.push(line);
  }
  return lines.length ? lines : [""];
}

// Read the letter silhouettes once. Stratified sampling keeps long entries
// within the graphics budget without only taking dots from the first line.
export function stampThought(text, count, projection = 1) {
  const stamp = document.createElement("canvas");
  stamp.width = 1000;
  stamp.height = 640;
  const ctx = stamp.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  let lines;
  let size;
  for (size = 85; size >= 13; size -= 3) {
    ctx.font = '500 ' + size + 'px Georgia, "Noto Sans Thai", serif';
    lines = wrapThought(text, ctx, 816);
    if (lines.length * size * 1.38 <= 304 / projection) break;
  }
  ctx.fillStyle = "#fff9eb";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lineHeight = Math.min(Math.max(13, size) * 1.36, 314 / projection / lines.length);
  ctx.save();
  ctx.translate(500, 273);
  ctx.scale(1, projection);
  lines.forEach((line, i) => ctx.fillText(line, 0, (i - (lines.length - 1) / 2) * lineHeight, 824));
  ctx.restore();
  const pixels = ctx.getImageData(0, 0, 1000, 640).data;
  const ink = [];
  for (let y = 83; y < 462; y++) {
    for (let x = 70; x < 930; x++) {
      const index = y * 1000 + x;
      if (pixels[index * 4 + 3] > 88) ink.push(index);
    }
  }
  const points = Array.from({ length: Math.min(ink.length, count) }, (_, i) => {
    const index = ink[Math.floor((i + random(i, 15)) * ink.length / Math.min(count, ink.length))];
    return { x: index % 1000, y: Math.floor(index / 1000) };
  });
  return { stamp, points };
}

function ellipse(ctx, x, y, width, height, angle, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, width, height, angle, 0, TAU);
  ctx.fill();
}

function glint(ctx, x, y, s, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x, y, x + s * .8, y);
  ctx.quadraticCurveTo(x, y, x, y + s);
  ctx.quadraticCurveTo(x, y, x - s * .8, y);
  ctx.quadraticCurveTo(x, y, x, y - s);
  ctx.fill();
}

// Pre-bake each glow so there is no per-particle shadow blur on mobile.
export function makeGlow() {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 48;
  const ctx = sprite.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createRadialGradient(24, 24, 0, 24, 24, 24);
  g.addColorStop(0, "#fffff7");
  g.addColorStop(.22, "#fffcd786");
  g.addColorStop(1, "#fff6ff00");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 48, 48);
  return sprite;
}

function drawWater(ctx, world) {
  const t = world.time;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 96; i++) {
    const x = (random(i, 9) * 1100 + t * (15 + i % 13)) % 1100 - 64;
    const y = 435 + random(i, 2) * 200;
    if (y < 492 && (x < 310 || x > 768)) continue;
    ctx.globalAlpha = .22 + .18 * sin(t * 2.8 + i);
    ellipse(ctx, x, y + sin(t * 3 + i), 3 + random(i, 7) * 21, .9, 0, "#abffff");
  }
  for (const wave of world.waves) {
    const age = (t - wave.start) / 1.1;
    ctx.strokeStyle = "#d5ffff";
    ctx.globalAlpha = (1 - age) * .76;
    const radius = Math.sqrt(age) * 62 * wave.strength;
    ctx.beginPath();
    ctx.ellipse(wave.x + age * 38, wave.y, radius, radius * .26, 0, 0, TAU);
    ctx.stroke();
    // Ballistic droplets with launch speed set by the impact.
    if (age < .53) {
      for (let j = -2; j <= 2; j++) {
        const y = age * (520 * age - wave.strength * (240 - Math.abs(j) * 43));
        if (y < 0) ellipse(ctx, wave.x + j * age * 51, wave.y + y, 1.8, 2.7, j * .32, "#d5ffff");
      }
    }
  }
}

function drawGarden(ctx, world, glow) {
  for (const f of world.flowers.values()) {
    const age = world.time - f.start;
    const growth = smooth(.16, 2.65, age);
    const length = growth * f.height;
    const dx = f.tilt * length;
    const x = f.x + dx;
    const y = f.y - length + .5 * length * f.tilt ** 2;
    ctx.globalAlpha = growth;
    ctx.beginPath();
    ctx.moveTo(f.x, f.y);
    ctx.quadraticCurveTo(f.x - dx * .15, f.y - length * .68, x, y);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#b8da82";
    ctx.stroke();
    for (const sign of [-1, 1]) {
      const pos = sign === 1 ? .36 : .6;
      ellipse(ctx, f.x + dx * pos ** 2 + sign * 10 * growth, f.y - length * pos, 17 * growth, 5 * growth,
        sign * -.65 + f.tilt, sign === 1 ? "#a0d779" : "#6cbb77");
    }
    const bloom = smooth(1.25, 2.85, age);
    const size = f.size * bloom;
    if (!size) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, world.projection);
    ctx.translate(-x, -y);
    const pink = f.hue > .45;
    const petals = pink ? 6 : 9;
    if (glow && world.graphics.glow) {
      ctx.globalAlpha = .48 * bloom;
      ctx.drawImage(glow, x - 2 * size, y - 2 * size, size * 4, size * 4);
    }
    ctx.globalAlpha = .94;
    for (let j = 0; j < petals; j++) {
      const a = j * TAU / petals + f.tilt + (1 - bloom) + f.hue;
      ellipse(ctx, x + cos(a) * size * .5, y + sin(a) * size * .5, size * .61,
        size * (pink ? .35 : .21), a, pink ? (j % 2 ? "#ff9bae" : "#ffd2bc") : "#fffce0");
    }
    ellipse(ctx, x, y, size * .32, size * .32, 0, "#f6ac41");
    ellipse(ctx, x - 1, y - 1, size * .19, size * .19, 0, "#fff99d");
    ctx.restore();
  }
}

function drawSky(ctx, world) {
  const t = world.time;
  if (world.mode === "wind") {
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) {
      const x = (t * 240 + i * 361) % 1660 - 500;
      const y = 110 + (i * 127) % 365;
      const line = ctx.createLinearGradient(x, 0, x + 430, 0);
      line.addColorStop(0, "#fff4e200");
      line.addColorStop(.54, "#fff4e266");
      line.addColorStop(1, "#fff4e200");
      ctx.strokeStyle = line;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + 205, y + sin(t + i) * 86, x + 295, y - 110, x + 430, y - 76);
      ctx.stroke();
    }
    return;
  }
  const form = smooth(8.8, 11.3, t);
  for (let i = 0; i < 38; i++) {
    ctx.globalAlpha = .55 + .4 * sin(i + t * 2);
    glint(ctx, random(i, 7) * 1000, random(i, 11) * 421, 2 + 4 * random(i, 4), "#eef9ff");
  }
  if (form) {
    ctx.globalAlpha = form;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const { x, y } = starPoint(i * TAU / 24, 1, world.projection);
      ctx.lineTo(x, y);
    }
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#ffe8e5aa";
    ctx.stroke();
    for (let i = 0; i < 24; i++) {
      const { x, y } = starPoint(i * TAU / 24, 1, world.projection);
      glint(ctx, x, y, 8 + 4 * sin(i * 3 + t * 3), "#fffbeb");
    }
  }
}

export function paint(ctx, world, stamp, glow) {
  const { time: t, mode, graphics: g } = world;
  const palette = colors[g.palette] || colors[mode];
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, 1000, 640);
  if (mode === "river") drawWater(ctx, world);
  else if (mode === "garden") drawGarden(ctx, world, glow);
  else drawSky(ctx, world);

  // Dust, petals and fireflies give the scene movement before the letters lift.
  const count = g.baseQuality === "low" ? 17 : 43;
  for (let i = 0; i < count; i++) {
    const speed = mode === "wind" ? 70 + i : 9;
    const x = (random(i, 21) * 1060 + t * speed + 25 * sin(i + t)) % 1060 - 30;
    const y = 115 + random(i, 39) * 445 + 32 * cos(i + t * 1.5) - t * (mode === "wind" ? 9 : 2);
    ctx.globalAlpha = .45 + .35 * sin(t * 2 + i);
    if (mode === "wind") ellipse(ctx, x, y, 6, 1.8 + 1.3 * sin(t * 4 + i), t * 2 + i, "#ffe3c4");
    else if (glow && g.glow) ctx.drawImage(glow, x - 9, y - 9, 18, 18);
  }
  if (t < RELEASE + .68) {
    ctx.globalAlpha = smooth(0, .7, t) * (1 - smooth(RELEASE - .35, RELEASE + .68, t));
    ctx.shadowColor = "#121938";
    ctx.shadowBlur = 12;
    ctx.drawImage(stamp, 0, 0);
    ctx.shadowBlur = 0;
  }
  if (t < RELEASE - .6) return;
  for (const p of world.particles) {
    if (p.x < -22 || p.x > 1022 || p.y < -20 || p.y > 660) continue;
    const active = smooth(0, .45, p.age);
    const size = p.size * (1 + active * .17 * sin(p.phase + 3 * t));
    const color = palette[p.index % palette.length];
    const alpha = smooth(RELEASE - .6, RELEASE + .28, t) *
      (p.settled ? 1 - smooth(p.landed, p.landed + 1, t) : 1);
    if (alpha <= 0) continue;
    if (g.trails && p.age > 0 && !p.settled) {
      ctx.lineWidth = size * .84;
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha * .32;
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * .05, p.y - p.vy * .05);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    if (glow && g.glow && (p.index % 3 === 0 || mode === "starlight")) {
      const radius = size * 5 * g.glow;
      ctx.globalAlpha = alpha * (mode === "starlight" ? .49 : .75);
      ctx.drawImage(glow, p.x - radius, p.y - radius, 2 * radius, 2 * radius);
    }
    ctx.globalAlpha = alpha;
    if (mode === "starlight" && p.index % 5 === 0) glint(ctx, p.x, p.y, size * 2.4, color);
    else if (mode === "wind") {
      ellipse(ctx, p.x, p.y, size * (1 + active * .89), size * (1 - active * .55 * cos(t * 4 + p.phase)),
        p.phase + t * (1 + p.mass), color);
    } else ellipse(ctx, p.x, p.y, size, size * world.projection, 0, color);
  }
  ctx.globalAlpha = 1;
}
