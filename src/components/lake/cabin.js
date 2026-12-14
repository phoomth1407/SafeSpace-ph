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

// Faster drops run downhill in short bursts, leaving a glint along the wet path.
export function glassRain(c, w, h, t, fx, particles, count) {
  c.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const p = particles[i];
    const phase = p.phase + t * (.03 + p.z * .1) * (.28 + fx.gravity);
    const life = phase - Math.floor(phase);
    const run = life * life * (12 + p.z * 170);
    const size = (1.1 + 3.4 * p.z) * fx.particleSize;
    const x = p.x * w + 2 * Math.sin(phase * 23);
    const y = p.y * h + run - 27;
    const opacity = Math.sin(life * Math.PI);
    c.globalAlpha = opacity * .22;
    c.strokeStyle = "#d1edff";
    c.lineWidth = size * .62;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x - 3, y - run / 8, x + 1, y - Math.min(run, 40));
    c.stroke();
    c.fillStyle = "#0b2048";
    c.beginPath();
    c.ellipse(x, y, size, size * 1.28, 0, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = opacity * .8;
    c.beginPath();
    c.arc(x, y, size, .35, 2.35);
    c.stroke();
    c.fillStyle = "#fff";
    c.fillRect(x - size * .48, y - size * .7, size * .4, size * .42);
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
