// Coordinates are in the original paintings. The glass outline follows the
// silhouettes of the cushions, lamp and plant in front of the sill.
export const rooms = {
  wide: {
    glass: "M351 113H1381V522L1352 542L1318 543L1315 552L1212 551L1195 613H588L568 574L488 576L439 569L421 515L351 536Z",
    pane: [351, 113, 1030, 500], shore: 464, moon: [854, 205], stove: [138, 685, 55],
  },
  tall: {
    glass: "M130 336H812V749L803 768L812 775V814L772 827L755 899L717 931V953L643 947L638 953H217L203 910L130 932Z",
    pane: [130, 336, 682, 617], shore: 782, moon: [474, 480], stove: [68, 1248, 39],
  },
};

// Keep the sharp view for light rain and blend in a small filtered copy.
// The dry pane skips both layers. Browsers without filters blend in a
// downsampled copy instead, with the blend controlled by the same slider.
export function createGlass(room) {
  const [, , w, h] = room.pane;
  function layer(divisor) {
    const el = document.createElement("canvas");
    el.width = Math.round(w / divisor);
    el.height = Math.round(h / divisor);
    return el.getContext("2d");
  }
  let scene, soft, cachedRain;
  return {
    path: new Path2D(room.glass),
    drawWet(c, image, left, top, rain, drawEffects) {
      // Only moving scenery needs a separate full-detail surface.
      if (drawEffects) {
        scene ??= layer(1);
        scene.save();
        scene.drawImage(image, left, top, w, h, 0, 0, w, h);
        drawEffects(scene);
        scene.restore();
        image = scene.canvas;
        left = top = 0;
      }
      const filtered = "filter" in c;
      soft ??= layer(filtered ? 3 : 14);
      if (drawEffects || cachedRain !== rain) {
        const { width, height } = soft.canvas;
        soft.clearRect(0, 0, width, height);
        if (filtered) soft.filter = `blur(${rain * 2.6}px)`;
        soft.drawImage(image, left, top, w, h, 0, 0, width, height);
        cachedRain = drawEffects ? undefined : rain;
      }
      // Ease in the low-resolution layer so the first drop never causes
      // a sudden loss of fine detail.
      const blend = filtered ? Math.min(1, rain * 2) : rain;
      if (drawEffects && blend < 1) c.drawImage(image, 0, 0, w, h);
      c.globalAlpha = blend;
      c.drawImage(soft.canvas, 0, 0, w, h);
    },
  };
}

export function glassRain(c, w, h, t, fx, particles, count) {
  c.lineCap = "round";
  c.strokeStyle = "#c3e7ff";
  for (let i = 0; i < count; i++) {
    const p = particles[i];
    const phase = p.phase + t * (.74 + .82 * p.z);
    const impact = Math.floor(phase);
    const age = (phase - impact) / .58;
    if (age >= 1) continue;

    // Pick a fresh spot only between impacts. Each bead briefly spreads,
    // settles and fades at that exact point, independently of frame rate.
    const x = ((p.x + impact * .618034) % 1) * w;
    const y = ((p.y + impact * .414214) % 1) * h;
    const opacity = (1 - age * age) * Math.min(1, age * 16);
    const size = (1.9 + 4.4 * p.z) * fx.particleSize;
    const r = size * (.88 + .27 * Math.sin(Math.min(1, age * 3) * Math.PI) - .2 * age);
    c.globalAlpha = opacity * .46;
    c.fillStyle = "#0b2048";
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = opacity * .83;
    c.lineWidth = r * .32;
    c.beginPath();
    c.arc(x, y, r * .89, .32, 2.28);
    c.stroke();
    c.fillStyle = "#f5fcff";
    c.beginPath();
    c.arc(x - r * .32, y - r * .41, r * .26, 0, Math.PI * 2);
    c.fill();
  }
}

export function stoveFire(c, stove, t, level, glow, intensity) {
  const [x, y, size] = stove;
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.globalCompositeOperation = "lighter";
  const heat = level * (.82 + .08 * Math.sin(5 * t) + .04 * Math.cos(11 * t));
  glow(c, 0, -.4, 5.6, "#ff681e", heat * .48 * intensity);
  glow(c, 0, -.6, 1.55, "#ff5212", heat * .72);
  for (let i = 0; i < 7; i++) {
    const base = (i - 3) * .206;
    const phase = (2.4 + i * .15) * t + 5.15 * i;
    const height = (.51 + level * 1.12) * (1 - .76 * base * base)
      * (1 + .22 * Math.sin(phase) + .19 * Math.cos(phase * 1.9));
    const bend = .22 * Math.sin(phase * 1.43);
    const color = c.createLinearGradient(0, .1, 0, -height);
    color.addColorStop(0, "#ff5d1800");
    color.addColorStop(.24, "#ffb537");
    color.addColorStop(.55, "#fc630d");
    color.addColorStop(1, "#ee300000");
    c.globalAlpha = Math.sqrt(level) * .73;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(base - .15, .1);
    c.bezierCurveTo(base - .42, -.44, base + bend, -.56 * height, base - bend, -height);
    c.bezierCurveTo(base + .14 + bend, -.71 * height, base + .35, -.43, base + .16, .1);
    c.fill();
  }
  c.restore();
}
