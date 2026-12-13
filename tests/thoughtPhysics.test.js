import { expect, test } from "vitest";
import { advance, createScene, FINISH, stir } from "../src/lib/thoughtPhysics";

const graphics = { particleSize: .68, gravity: 1, bounce: .42, turbulence: 1 };
const points = Array.from({ length: 40 }, (_, i) => ({ x: 400 + 5 * i, y: 250 + i }));

test.each(["wind", "river", "garden", "starlight"])("%s physics is independent of display refresh", mode => {
  const run = hz => {
    const scene = createScene(mode, points, graphics);
    for (let frame = 1; frame <= 8 * hz; frame++) advance(scene, frame / hz);
    return scene;
  };
  const slow = run(30);
  expect(slow).toEqual(run(120));
  expect(slow.particles.every(p => Number.isFinite(p.x + p.y))).toBe(true);
});

test("seeds hit soil, sprout once per patch and come to rest", () => {
  const garden = createScene("garden", points, graphics);
  advance(garden, 4);
  expect(garden.flowers.size).toBe(0);
  advance(garden, FINISH);
  expect(garden.flowers.size).toBeGreaterThan(1);
  expect(garden.particles.every(p => p.settled && p.impacts > 0)).toBe(true);
});

test("water impacts make temporary waves and the current carries the letters", () => {
  const river = createScene("river", points, graphics);
  advance(river, 5.6);
  expect(river.waves.length).toBeGreaterThan(0);
  advance(river, FINISH);
  expect(river.waves).toHaveLength(0);
  expect(river.particles.every(p => p.wet && p.x > 900)).toBe(true);
});

test("stars converge on the constellation after orbiting", () => {
  const sky = createScene("starlight", points, graphics);
  advance(sky, FINISH);
  for (const p of sky.particles) expect(Math.hypot(p.x - p.target.x, p.y - p.target.y)).toBeLessThan(1);
});

test("a nearby pointer deflects petals", () => {
  const wind = createScene("wind", points, graphics);
  const untouched = createScene("wind", points, graphics);
  advance(wind, 4.4);
  const p = wind.particles[0];
  stir(wind, p.x + 25, p.y);
  advance(wind, 4.5);
  advance(untouched, 4.5);
  expect(p.vx).toBeLessThan(untouched.particles[0].vx);
});
