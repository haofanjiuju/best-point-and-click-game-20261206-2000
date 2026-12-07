// rng.js — a tiny deterministic random-number source for The Last Light.
// Every ambient wobble in the scene (rain, flame flicker, lantern sway) is
// derived from a seeded generator, so a screenshot pose renders the same
// pixels every time it is taken.

/** Mulberry32: a small, fast, seedable PRNG. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Folds a short string into a 32-bit seed. */
export function seedFromString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic 1-D value noise in [0, 1): smooth wobble for idle motion. */
export function wobble(seed, t, speed) {
  const s = Math.sin(t * speed + seed * 12.9898) * 43758.5453;
  return s - Math.floor(s);
}
