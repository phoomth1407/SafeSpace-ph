import { expect, test } from "vitest";
import { glassRain } from "../src/components/lake/cabin";

const seeds = [
  { x: .25, y: .75, phase: 0, z: .32 },
  { x: .6, y: .2, phase: .1, z: .5 },
];

function dropsAt(time, count) {
  const drops = [];
  // Each stroke is the curved glint along the rim of one bead.
  let center;
  const ctx = {
    beginPath() {}, fill() {},
    arc(x, y) { center = { x, y }; },
    stroke() { drops.push({ ...center, opacity: this.globalAlpha }); },
  };
  glassRain(ctx, 100, 100, time, { particleSize: 1 }, seeds, count);
  return drops;
}

test("a drop fades at its impact point, then the next hit lands elsewhere", () => {
  const [first] = dropsAt(.1, 1);
  const [fading] = dropsAt(.5, 1);
  expect(first).toMatchObject({ x: 25, y: 75 });
  expect(fading).toMatchObject({ x: first.x, y: first.y });
  expect(fading.opacity).toBeLessThan(first.opacity);
  expect(dropsAt(.8, 1)).toHaveLength(0);
  expect(dropsAt(1.1, 1)[0].x).not.toBe(first.x);
});

test("more rain adds hits without relocating existing drops", () => {
  expect(dropsAt(.1, 0)).toHaveLength(0);
  const heavy = dropsAt(.1, 2);
  expect(heavy).toHaveLength(2);
  expect(heavy[0]).toEqual(dropsAt(.1, 1)[0]);
});
