import { rooms, glassRain, stoveFire } from "./cabin";

// Positions in the two paintings, normalized to the original image dimensions.
const wide = { shore: .646, chimney: [.269, .445], window: [.309, .55], moon: [.558, .226] };
const tall = { shore: .578, chimney: [.246, .447], window: [.323, .508], moon: [.596, .219] };
const { sin, cos, PI } = Math;
const fract = x => x - Math.floor(x);

// Stable phases let the same drops, leaves and waves persist across slider changes.
const seeds = Array.from({ length: 1400 }, (_, i) => ({
  x: fract(i * .75487767 + .42), y: fract(i * .56984029 + .55),
  z: fract(sin(i + 4) * 4731), phase: fract(sin(2 * i + 7) * 6579),
}));

function glow(c, x, y, r, color, opacity) {
  const light = c.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, color);
  light.addColorStop(1, "transparent");
  c.globalAlpha = Math.min(1, opacity);
  c.fillStyle = light;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function ring(c, x, y, radius, height, alpha) {
  c.beginPath();
  c.ellipse(x, y, radius, height, 0, 0, PI * 2);
  c.globalAlpha = alpha;
  c.stroke();
}

function rain(c, w, h, shore, t, level, fx, count) {
  c.globalCompositeOperation = "source-over";
  c.fillStyle = "#12224b";
  c.globalAlpha = level * .32;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "#caeaff";
  const fall = .48 + fx.gravity * .46;
  for (let i = 0; i < count; i++) {
    const p = seeds[i];
    // A short splash at the point of impact before the next drop starts.
    const life = fract(p.phase + t * fall * (.68 + p.z * .55));
    const impact = shore + (h - shore) * p.y;
    const x = fract(p.x - (impact * .07 / w)) * w;
    const size = (.45 + p.z) * fx.particleSize;
    c.lineWidth = .55 + size;
    if (life < .72) {
      const y = impact * life / .72;
      const dx = (impact - y) * (.07 + .035 * fx.turbulence * sin(.52 * t + p.z));
      const length = (fx.trails ? 29 : 17) * size;
      c.globalAlpha = .13 + p.z * .24;
      c.beginPath();
      const sectionX = (x + dx) % w;
      c.moveTo(sectionX, y);
      c.lineTo(sectionX + length * .09, y - length);
      c.stroke();
    } else {
      const age = (life - .72) / .28;
      const radius = (1 + age * 12) * size * (.35 + p.y);
      ring(c, x, impact, radius, radius * .21, (1 - age) * .65);
      if (age < .36 && fx.bounce) {
        c.fillStyle = "#e5f8ff";
        c.fillRect(x + radius, impact - 10 * size * fx.bounce * sin(age * 8.7), 1.6, 1.6);
      }
    }
  }
}

// Sample the reflected landscape along the slopes of three moving wave trains.
// More distant wave fronts are closer together and displace fewer pixels.
function waves(c, image, w, h, shore, t, level, rows, left = 0, top = 0) {
  c.globalAlpha = 1;
  const band = (h - shore) / rows;
  for (let i = 0; i < rows; i++) {
    const d = i / rows;
    const phase = Math.log(1 + d * 4) * 27;
    const slope = sin(phase - t * 2) + .53 * sin(phase * 2.8 + t * 2.3) + .28 * sin(phase * 6 - t * 3);
    const depth = level * d;
    const shift = slope * depth;
    const sy = top + shore + d * (h - shore) + shift * 5;
    const y = shore + i * band;
    c.drawImage(image, left, sy, w, band + 1,
      shift * 7 - 14 * level, y, w + 28 * level, band + 1);
  }
  c.globalCompositeOperation = "lighter";
  c.fillStyle = "#bcddff";
  for (let i = 0; i < rows * 2; i++) {
    const p = seeds[i];
    const d = fract(p.y + t * .027);
    c.globalAlpha = level * (.13 + .25 * p.z) * sin(d * PI) * (.5 + .5 * cos(11 * p.x + t * 2.7 + d * 113));
    c.fillRect(p.x * w + 7 * sin(t + i), shore + d * (h - shore), (5 + 38 * p.z) * d, .7 + d);
  }
}

function breeze(c, w, h, t, level, fx, count) {
  const wind = 26 + 95 * level;
  for (let i = 0; i < count; i++) {
    const p = seeds[i];
    const age = fract(p.phase + t * wind / w * (.35 + p.z));
    const x = age * w;
    const y = (.28 + .63 * p.y) * h + fx.turbulence * (22 * sin(t + i) + 34 * cos(age * 7 + i));
    const size = (3 + 6 * p.z) * fx.particleSize;
    c.save();
    c.translate(x, y);
    c.rotate(sin(i + t * 1.4) + .34);
    c.fillStyle = p.z < .6 ? "#a2f8bc" : "#ffe1a2";
    c.globalAlpha = sin(age * PI) * .86;
    c.beginPath();
    c.ellipse(0, 0, size, size * (.1 + .34 * Math.abs(cos(i + t * 2))), 0, 0, PI * 2);
    c.fill();
    c.restore();
  }
}

function hearth(c, w, h, t, level, fx, count, art) {
  const x = art.window[0] * w, y = art.window[1] * h;
  const flame = level * (.77 + .1 * sin(t * 5.3) + .08 * cos(t * 9));
  glow(c, x, y, 88 + 70 * level, "#ff6824", flame * (.48 + .22 * fx.glow));
  glow(c, x, h * art.shore + 70, 120, "#ff7c34", flame * .35);
  const cx = art.chimney[0] * w, cy = art.chimney[1] * h;
  for (let i = 0; i < count; i++) {
    const p = seeds[i];
    const age = fract(p.phase + t * (.12 + .18 * p.z));
    const sx = cx + age * (42 + sin(age * 7 + i) * 27 * fx.turbulence) + p.y * 8 - 4;
    const sy = cy - age * (110 + 130 * p.x);
    if (i % 3 === 0) glow(c, sx, sy, 8 + age * 47, "#e3d0d4", (1 - age) * .13);
    else {
      c.globalAlpha = (1 - age) * .95;
      c.fillStyle = "#ff9945";
      c.fillRect(sx, sy, 2, 2 + 3 * p.z);
      if (fx.glow) glow(c, sx, sy, 7, "#ff7635", (1 - age) * fx.glow * .42);
    }
  }
}

function resonance(c, w, h, t, level, art) {
  const x = art.moon[0] * w, y = art.moon[1] * h;
  const rhythm = .18 * t;
  glow(c, x, y, 210, "#ffdaa5", level * (.3 + .13 * sin(2 * PI * rhythm)));
  c.strokeStyle = "#ffedbe";
  c.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    const phase = fract(rhythm + i / 4);
    const radius = 45 + phase * 160;
    const alpha = Math.sqrt(level) * sin(phase * PI) * .54;
    ring(c, x, y, radius, radius, alpha);
    ring(c, x, h * (art.shore + .17), radius * 1.45, radius * .22, alpha * .78);
  }
}

function aurora(c, w, h, t, level, detail) {
  const step = w / detail;
  const light = c.createLinearGradient(0, -1, 0, .1);
  light.addColorStop(0, "transparent");
  light.addColorStop(.45, "#9670ef");
  light.addColorStop(.92, "#48f3d5");
  light.addColorStop(1, "transparent");
  c.fillStyle = light;
  for (let i = 0; i < detail; i++) {
    const u = i / detail;
    const bend = sin(7 * u + t * .22) + .4 * cos(17 * u - t * .34);
    const y = h * (.14 + .047 * bend);
    const height = h * (.19 + .058 * sin(13 * u + t * .4));
    c.save();
    c.globalAlpha = Math.sqrt(level) * sin(u * PI) * (.5 + .07 * cos(68 * u + t) + .05 * sin(i * 3));
    c.transform(1, 0, -.15 * height, height, u * w, y);
    c.fillRect(0, -1, step + .35, 1.1);
    c.restore();
  }
}

function meteors(c, w, h, t, count) {
  for (let i = 0; i < count; i++) {
    const p = seeds[i];
    const age = fract(p.phase + t * (.13 + .09 * p.z));
    const x = (.3 + .9 * p.x - .5 * age) * w;
    const y = (.035 + .16 * p.y + .16 * age) * h;
    const tail = c.createLinearGradient(x, y, x + 108, y - 36);
    tail.addColorStop(0, "#ffecce");
    tail.addColorStop(1, "transparent");
    c.strokeStyle = tail;
    c.lineWidth = 1.8;
    c.globalAlpha = sin(age * PI) ** 2 * .85;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 108, y - 36);
    c.stroke();
    glow(c, x, y, 8, "#fff7df", c.globalAlpha);
  }
}

// The hit target and artwork use the same cover transform even on rotation.
function framing(width, height, w, h, inside) {
  const scale = Math.max(width / w, height / h);
  const dx = (width - w * scale) * (inside ? .12 : .46);
  const dy = (height - h * scale) * (inside ? .41 : .46);
  return { scale, dx, dy };
}

export function cabinTarget(width, height, portrait) {
  const [w, h, x, y, span, rise] = portrait
    ? [941, 1672, 175, 740, 259, 190]
    : [1672, 941, 399, 414, 233, 164];
  const { scale, dx, dy } = framing(width, height, w, h, false);
  return { left: dx + x * scale, top: dy + y * scale, width: span * scale, height: rise * scale };
}

export function drawLake(c, image, portrait, time, mix, fx, detail, inside = false, glass = null) {
  const room = inside ? (portrait ? rooms.tall : rooms.wide) : null;
  const { width, height } = c.canvas;
  const { scale, dx, dy } = framing(width, height, image.width, image.height, inside);
  const [left, top, w, h] = room?.pane ?? [0, 0, image.width, image.height];
  const art = room ? {
    shore: (room.shore - top) / h,
    moon: [(room.moon[0] - left) / w, (room.moon[1] - top) / h],
  } : (portrait ? tall : wide);
  const shore = h * art.shore;
  const t = time * fx.motionSpeed;
  const count = (level, fraction) => Math.ceil(fx.particleCount * fraction * Math.min(1, level));
  c.setTransform(scale, 0, 0, scale, dx, dy);
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = 1;
  c.drawImage(image, 0, 0);
  c.save();
  // Rain and fire are in the foreground. Reuse the blurred view when only
  // those are changing, and keep all other effects behind the glass.
  const dynamic = mix.ocean || mix.lofi || mix.bowl || mix.upload || mix.forest;
  if (!room || dynamic || !glass.still) {
    const scene = room ? glass.scene : c;
    if (room) {
      scene.globalAlpha = 1;
      scene.globalCompositeOperation = "source-over";
      scene.drawImage(image, left, top, w, h, 0, 0, w, h);
    }
    if (mix.ocean) waves(scene, image, w, h, shore, t, mix.ocean, detail, left, top);
    scene.globalCompositeOperation = "lighter";
    if (mix.lofi) aurora(scene, w, h, t, mix.lofi, detail * 2);
    if (mix.bowl) resonance(scene, w, h, t, mix.bowl, art);
    if (mix.fire && !room) hearth(scene, w, h, t, mix.fire, fx, count(mix.fire, .1), art);
    if (mix.upload) meteors(scene, w, h, t, Math.ceil(mix.upload * 8));
    if (mix.forest) breeze(scene, w, h, t, mix.forest, fx, count(mix.forest, .11));
    if (room) {
      const { soft } = glass;
      const { width, height } = soft.canvas;
      soft.clearRect(0, 0, width, height);
      soft.drawImage(scene.canvas, 0, 0, width, height);
      glass.still = !dynamic;
    }
  }
  if (room) {
    c.clip(glass.path);
    c.translate(left, top);
    c.drawImage(glass.soft.canvas, 0, 0, w, h);
    if (mix.rain) {
      c.fillStyle = "#12224b";
      c.globalAlpha = mix.rain * .22;
      c.fillRect(0, 0, w, h);
      glassRain(c, w, h, t, fx, seeds, count(mix.rain, .4));
    }
  } else if (mix.rain) {
    rain(c, w, h, shore, t, mix.rain, fx, count(mix.rain, 1));
  }
  c.restore();
  if (room && mix.fire) stoveFire(c, room.stove, t, mix.fire, glow, fx.glow);
}
