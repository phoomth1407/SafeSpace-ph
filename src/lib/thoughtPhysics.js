// Physics uses scene coordinates (1000 × 640), seconds and a fixed time step.
// A resize only changes the projection, so no particles restart or teleport.
export const RELEASE = 3.2;
export const FINISH = 13.4;
const STEP = 1 / 90;
const TAU = 2 * Math.PI;
const { sin, cos } = Math;
export const clamp = n => Math.max(0, Math.min(1, n));
export function smooth(a, b, n) {
  const p = clamp((n - a) / (b - a));
  return p * p * (3 - 2 * p);
}

export function random(i, salt = 0) {
  const a = sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return a - Math.floor(a);
}

const ground = x => 551 - 87 * (x / 1000 - .43) ** 2 + 6 * sin(x / 76);
const surface = (x, t) => 509 + 9 * sin(x / 71 - t * 2.1) + 4 * sin(x / 23 - t * 2.8);

export function starPoint(theta, radius = 1, projection = 1) {
  const scale = Math.sqrt(projection);
  return {
    x: 500 + radius / scale * 12 * 16 * sin(theta) ** 3,
    y: 300 - radius * scale * 11 * (13 * cos(theta) - 5 * cos(2 * theta) - 2 * cos(3 * theta) - cos(4 * theta)),
  };
}

export function createScene(mode, points, graphics, projection = 1) {
  const particles = points.map(({ x, y }, i) => {
    const phase = random(i, 1) * TAU;
    const spread = random(i, 2);
    // Some stars form the rim. The rest fill the volume of the heart.
    const target = mode === "starlight" && starPoint(
      phase + .32 * sin(2 * phase), i % 3 ? Math.sqrt(spread) : .97 + .06 * spread, projection,
    );
    const delay = mode === "wind" ? x / 530 + spread * .28 : (1 - y / 640) * .65 + spread * 1.23;
    return {
      x, y, phase, target, index: i, launch: RELEASE + delay, age: -1,
      vx: 0, vy: 0, mass: .55 + random(i, 4), depth: (random(i, 5) - .5) * 80,
      size: (1.8 + random(i, 3) * 3) * graphics.particleSize,
      wet: false, settled: false, impacts: 0,
    };
  });
  return { mode, graphics, particles, projection, time: 0, ticks: 0, pointer: null, waves: [], flowers: new Map() };
}

function launch(p, mode) {
  const angle = p.phase;
  const speed = 65 + 52 * p.mass;
  p.vx = speed * cos(angle);
  p.vy = -speed * (.45 + .55 * sin(angle));
  if (mode === "wind") p.vx += 67;
  if (mode === "starlight") {
    p.vx += (p.x - 500) * .72 + 1.05 * (p.y - 285);
    p.vy += (p.y - 285) * .8 - .65 * (p.x - 500);
  }
}

function affectPointer(p, pointer, mode, dt) {
  const dx = pointer.x - p.x, dy = pointer.y - p.y;
  const d = Math.hypot(dx, dy);
  if (d >= 215) return;
  const force = dt * (1 - d / 215) ** 2 / p.mass;
  // Stars orbit the touch point. A touch pushes water, seeds and petals away.
  const radial = (mode === "starlight" ? 1600 : -1350) / (d + 12);
  p.vx += (dx * radial - dy * 8 + pointer.vx * 3) * force;
  p.vy += (dy * radial + dx * 8 + pointer.vy * 3) * force;
}

export function stir(scene, x, y) {
  const prev = scene.pointer;
  const v = delta => Math.max(-450, Math.min(450, delta * 24));
  scene.pointer = { x, y, vx: prev ? v(x - prev.x) : 0, vy: prev ? v(y - prev.y) : 0 };
  if (scene.mode === "river" && y > 420 && scene.waves.length < 36) {
    scene.waves.push({ x, y, start: scene.time, strength: 1 });
  }
}

function wind(p, t, g, dt) {
  // Relax towards a moving air field. A heavier petal lags the gust.
  const swirl = sin(.014 * p.x - 2.2 * t) * cos(.021 * p.y + t);
  const drag = 2.4 * dt / p.mass;
  const lift = 98 * sin(.009 * p.x - t * 2.6) + 71 * sin(p.phase + 2.7 * t);
  p.vx += (125 + 38 * (p.mass - 1) + 36 * sin(t * 3) + 85 * swirl * g.turbulence - p.vx) * drag;
  p.vy += (-42 + lift * g.turbulence - p.vy) * drag + 57 * g.gravity * dt;
}

function river(p, scene, dt) {
  const { time: t, graphics: g } = scene;
  const level = surface(p.x, t) + p.depth;
  if (!p.wet && p.y >= level && p.vy > 0) {
    p.wet = true;
    if (p.index % 6 === 0 && scene.waves.length < 32) {
      scene.waves.push({ x: p.x, y: level, start: t, strength: clamp(p.vy / 520) });
    }
    p.vy *= .29 + .28 * g.bounce;
  }
  if (p.wet) {
    // Buoyancy and drag give a soft overshoot at first contact.
    p.vy += ((level - p.y) * 106 - p.vy * (12 - 5 * g.bounce)) * dt;
    const current = 125 + .62 * p.depth + 31 * g.turbulence * sin(t * 2 + p.phase);
    p.vx += (current - p.vx) * dt * 3 / p.mass;
  } else {
    p.vy += (475 * g.gravity - .38 * p.vy) * dt;
    p.vx += (32 * sin(p.phase + t * 3) * g.turbulence - p.vx * .44) * dt;
  }
}

function garden(p, scene, dt) {
  const { graphics: g, time: t, flowers } = scene;
  p.vy += (430 * g.gravity - .63 * p.vy) * dt;
  p.vx += (49 * g.turbulence * sin(p.phase + t * 2) - .63 * p.vx) * dt;
  const floor = ground(p.x) + .62 * p.depth;
  if (p.y < floor || p.vy < 0) return;
  p.y = floor;
  const cell = Math.floor(p.x / 30);
  if (!p.impacts && !flowers.has(cell) && p.x > 24 && p.x < 976) {
    const scale = 1 + p.depth / 180;
    flowers.set(cell, {
      x: p.x, y: floor, start: t, height: (56 + random(cell, 1) * 142) * scale,
      size: (10 + random(cell, 2) * 14) * scale, hue: random(cell, 4), tilt: 0, spin: p.vx / 180,
    });
  }
  p.vx *= .57;
  p.vy *= -g.bounce * .83;
  if (++p.impacts >= 5 || Math.abs(p.vy) < 17) {
    p.settled = true;
    p.landed = t;
  }
}

function starlight(p, g, dt) {
  const capture = smooth(.75, 3.65, p.age);
  const dx = 500 - p.x, dy = 295 - p.y;
  const orbit = (1 - capture) * (1.8 + g.gravity) / (1 + (dx * dx + dy * dy) / 82000);
  const curl = orbit * g.turbulence * .61;
  const spring = capture * 9 / p.mass;
  const drag = .75 + capture * (4.9 - 2 * g.bounce);
  p.vx += (dx * orbit - dy * curl + (p.target.x - p.x) * spring - p.vx * drag) * dt;
  p.vy += (dy * orbit + dx * curl + (p.target.y - p.y) * spring - p.vy * drag) * dt;
}

function step(scene) {
  const { mode, graphics: g, pointer, time: t } = scene;
  for (const p of scene.particles) {
    if (t < p.launch || p.settled) continue;
    if (p.age < 0) launch(p, mode);
    p.age = t - p.launch;
    if (pointer) affectPointer(p, pointer, mode, STEP);
    if (mode === "wind") wind(p, t, g, STEP);
    else if (mode === "river") river(p, scene, STEP);
    else if (mode === "garden") garden(p, scene, STEP);
    else starlight(p, g, STEP);
    if (!p.settled) {
      p.x += p.vx * STEP;
      p.y += p.vy * STEP;
    }
  }
  for (const f of scene.flowers.values()) {
    const breeze = g.turbulence * .14 * sin(2 * t + f.x * .012);
    const push = pointer ? clamp(1 - Math.abs(f.x - pointer.x) / 180) * (pointer.x < f.x ? .46 : -.46) : 0;
    f.spin += ((push + breeze + .16 * sin(f.x * 2) - f.tilt) * 23 - f.spin * 4.4) * STEP;
    f.tilt += f.spin * STEP;
  }
  if (pointer) {
    pointer.vx *= .93;
    pointer.vy *= .93;
  }
  while (scene.waves.length && t - scene.waves[0].start > 1.1) scene.waves.shift();
}

export function advance(scene, seconds) {
  const end = Math.round(Math.min(FINISH, seconds) / STEP);
  while (scene.ticks < end) {
    scene.time = ++scene.ticks * STEP;
    if (scene.time >= RELEASE) step(scene);
  }
}
