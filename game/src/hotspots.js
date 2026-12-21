// hotspots.js — everything clickable in the one-frame room, in canvas
// coordinates (1280x720). Later entries win, so door locks sit above the
// door and the drawer sits above the desk.

export const HOTSPOTS = [
  { id: "window", label: "the window — moonlight, no latch", x: 52, y: 74, w: 196, h: 272 },
  { id: "painting", label: "the painting of three moons", x: 286, y: 80, w: 272, h: 186 },
  { id: "vent", label: "a screwed-shut vent", x: 352, y: 318, w: 104, h: 66 },
  { id: "clock", label: "the stopped grandfather clock", x: 592, y: 62, w: 118, h: 402 },
  { id: "books", label: "her bookshelf", x: 732, y: 96, w: 178, h: 348 },
  { id: "desk", label: "her desk", x: 84, y: 428, w: 348, h: 122 },
  { id: "drawer", label: "the locked desk drawer", x: 138, y: 468, w: 196, h: 58 },
  { id: "candle", label: "a lit candle", x: 372, y: 372, w: 44, h: 66 },
  { id: "plant", label: "a fern in a clay pot", x: 462, y: 396, w: 96, h: 116 },
  { id: "rug", label: "the rug, one corner crooked", x: 430, y: 552, w: 430, h: 96 },
  { id: "door", label: "the door — three locks", x: 958, y: 54, w: 252, h: 482 },
  { id: "padlock", label: "Lock I — a brass padlock", x: 968, y: 288, w: 74, h: 92 },
  { id: "keypad", label: "Lock II — a six-digit keypad", x: 1072, y: 196, w: 104, h: 128 },
  { id: "dials", label: "Lock III — three moon dials", x: 1062, y: 356, w: 124, h: 82 },
];

export function hotspotAt(px, py) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h;
  }
  return null;
}
