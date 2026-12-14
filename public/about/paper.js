// Folded shapes in a right-handed world. Y is up and positive Z faces the viewer.
const { sin, cos, PI } = Math;
const turn = PI * 2;
const fraction = value => value - Math.floor(value);
const noise = n => fraction(sin(n * 174.21 + 18) * 43758.5453);

function paper(ctx, x, y, scale, yaw, pitch, bank, wire = false) {
  const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
  const cr = cos(bank), sr = sin(bank);
  const faces = [];

  function project([a, b, c]) {
    const u = a * cy + c * sy, z = c * cy - a * sy;
    const v = b * cp - z * sp, depth = b * sp + z * cp;
    const zoom = scale * 7 / (7 - depth);
    return [x + (u * cr - v * sr) * zoom, y - (v * cr + u * sr) * zoom, depth];
  }
  function fold(points, from, to, offset = 0) {
    const vertices = points.map(project);
    const depth = vertices.reduce((sum, p) => sum + p[2], 0) / vertices.length;
    faces.push({ vertices, from, to, depth: depth + offset });
  }
  function draw() {
    ctx.lineWidth = wire ? 1.3 : .65;
    ctx.lineJoin = "round";
    for (const { vertices, from, to } of faces.sort((a, b) => a.depth - b.depth)) {
      const [start, end] = vertices;
      ctx.beginPath();
      for (const [u, v] of vertices) ctx.lineTo(u, v);
      ctx.closePath();
      if (wire) {
        ctx.fillStyle = "#0d214734";
        ctx.strokeStyle = "#a7eaffbb";
      } else {
        const gradient = ctx.createLinearGradient(start[0], start[1], end[0], end[1]);
        gradient.addColorStop(0, from);
        gradient.addColorStop(1, to);
        ctx.fillStyle = gradient;
        ctx.strokeStyle = "#fff4ec88";
      }
      ctx.fill();
      ctx.stroke();
    }
  }
  return { fold, draw };
}

export function crane(ctx, x, y, size, yaw, bank, beat, wire = false) {
  const { fold, draw } = paper(ctx, x, y, size, yaw, .46 + .05 * cos(beat), bank, wire);
  const breast = [.5, .01, 0], tail = [-.56, .02, 0], keel = [-.04, -.32, 0];
  const ridge = [.03, .32, 0], tip = [-1.58, .48, 0];
  const head = [1.02, .94, 0], beak = [1.37, .61, 0];
  const chin = [1.03, .73, 0], crown = [.85, .81, 0];
  for (const side of [-1, 1]) {
    const shoulder = [-.12, .04, side * .24];
    const nape = [.43, .23, side * .056];
    const bend = [-.68, .126, side * .062];
    fold([tail, tip, bend], "#bdacfc", "#fff5d9");
    fold([shoulder, tip, tail], "#eacaff", "#fff6d8");
    fold([shoulder, tip, bend], "#d6bbef", "#fff9ee");
    fold([ridge, shoulder, tail], "#fff4d8", "#af96e6");
    fold([ridge, shoulder, breast], "#fffdf5", "#ffcfbf");
    fold([keel, shoulder, breast], "#8677ce", "#dbcdff");
    fold([shoulder, keel, tail], "#d4caff", "#8266b8");
    fold([breast, head, nape], "#edb9de", "#fff5d6");
    fold([shoulder, crown, head, breast], "#b99ae6", "#fffbea");
    fold([chin, head, beak], "#fbaf99", "#fff4cc");
    fold([crown, beak, head], "#ffdcc0", "#fff9e3");

    // Rotate the two wings about their roots. The pleat follows a fraction
    // of a beat behind the leading edge, like a flexing sheet of paper.
    const flap = .31 + .48 * sin(beat);
    const wing = (a, length, angle) => [a, .035 + length * sin(angle), side * (.24 + length * cos(angle))];
    const end = wing(-.68, 1.55, flap);
    const crease = wing(-.29, .65, .24 + .49 * sin(beat - .24));
    const front = [.39, 0, side * .058], back = [-.53, .015, side * .069];
    const near = side * cos(yaw) > 0;
    const layer = near ? .26 : -.26;
    fold([shoulder, end, front], near ? "#e3d9ff" : "#ffb79f", "#fffce4", layer);
    fold([back, end, crease], "#a495e8", "#fce1f2", layer);
    fold([shoulder, end, crease], "#fff4ff", "#ffdcc2", layer + .03);
    fold([shoulder, crease, back], "#bf9fe4", "#ffe7cd", layer + .06);
  }
  draw();
}

export function bloom(ctx, x, y, size, t, open) {
  const { fold, draw } = paper(ctx, x, y, size, t * .17, .29, 0);
  for (let row = 0; row < 3; row++) {
    const count = 10 - row * 2;
    const length = 1.34 - row * .21;
    for (let i = 0; i < count; i++) {
      const a = i * turn / count + row * .38;
      const spread = .4 + open * (.93 - row * .36) + .045 * sin(t + i);
      const point = (d, width, lift) => {
        const r = length * d * sin(spread) + row * .036;
        return [r * cos(a) - width * sin(a), length * d * cos(spread) + lift, r * sin(a) + width * cos(a)];
      };
      const root = point(0, 0, 0), tip = point(1, 0, .22);
      const mid = point(.62, 0, -.08);
      for (const sign of [-1, 1]) {
        const edge = point(.57, sign * .298, .16);
        fold([root, edge, mid], row === 2 ? "#ff9368" : "#a95190", "#ffcdc3");
        fold([mid, tip, edge], sign > 0 ? "#f998ab" : "#ffccd0", "#fff3cc");
      }
    }
  }
  draw();
}

// Motion is evaluated from elapsed time, not frames, so a slower display
// follows the same paths. A stylized four-point glint uses two crossing arcs.
function glint(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + .66 * r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - .66 * r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

export function dust(ctx, w, h, t, count) {
  ctx.fillStyle = "#fff7dc";
  for (let i = 0; i < count; i++) {
    const x = fraction(noise(i) + .002 * t * (1 + i % 5)) * w;
    const y = fraction(noise(i + 400) - .015 * t) * h;
    ctx.globalAlpha = .53 + .4 * sin(t * 1.8 + i * 8);
    if (i % 7 === 0) glint(ctx, x, y, 3 + i % 8);
    else ctx.fillRect(x, y, 1 + i % 2, 1 + i % 2);
  }
  ctx.globalAlpha = 1;
}

export function wake(ctx, x, y, size, t, direction) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size * direction, size);
  for (let i = 0; i < 3; i++) {
    const height = .45 + .16 * i;
    const position = u => [
      -u * 3.25,
      .06 + u * .46 + height * sin(u * 5 + .2 * i) * (.94 + .1 * sin(t + i)),
    ];
    const gradient = ctx.createLinearGradient(0, 0, -3.25, 0);
    gradient.addColorStop(0, "#fffbdc00");
    gradient.addColorStop(.31, i === 1 ? "#fff5c8d9" : "#ffeefb60");
    gradient.addColorStop(1, "#ffc28900");
    ctx.strokeStyle = gradient;
    ctx.lineWidth = (i === 1 ? 1.5 : .8) / size;
    ctx.beginPath();
    for (let j = 0; j <= 64; j++) ctx.lineTo(...position(j / 64));
    ctx.stroke();
    ctx.fillStyle = "#fff5cb";
    for (let j = 0; j < 40; j++) {
      const u = fraction(noise(j + i * 51) + t * .09);
      const [a, b] = position(u);
      ctx.globalAlpha = (1 - u) * (.76 + .23 * sin(t * 3 + j));
      glint(ctx, a, b + (noise(j + 90) - .5) * u * .65, (j % 6 === 0 ? 8 : 3) / size);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function constellation(ctx, x, y, size, t, progress, count) {
  for (let i = 0; i < count; i++) {
    const a = i * turn / count;
    const r = i % 3 === 0 ? Math.sqrt(noise(i)) : 1;
    const offset = (1 - progress) * (3 + noise(i));
    const u = r * sin(a) ** 3 + offset * cos(a * 5 + t);
    const v = r * (13*cos(a) - 5*cos(2*a) - 2*cos(3*a) - cos(4*a)) / 16 + offset * sin(a * 5 + t);
    const depth = .16 * sin(t + a * 28) * (i % 3);
    const k = size * (1 + depth * .22);
    ctx.globalAlpha = .72 + .28 * cos(t * 2 + i);
    ctx.fillStyle = ["#ffdfc2", "#e3d4ff", "#fff"][i % 3];
    glint(ctx, x + k * u, y - k * (v + .14), (i % 7 === 0 ? 9 : 4) * (1 + depth));
  }
  ctx.globalAlpha = 1;
}
