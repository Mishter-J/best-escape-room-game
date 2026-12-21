// state.js — the puzzle chain of the Clockmaker's Last Room.
// Three locks, each fed by clues elsewhere in the room:
//   I   brass padlock  <- brass key hidden behind the stopped clock's pendulum
//   II  six-digit keypad <- the time she left (clock, 07:14) + the dog-eared
//        page (book, 19), a recipe spelled out in the locked desk drawer
//   III moon dials     <- the torn note in the vent gives the order, the
//        painting above the desk shows the three moons in plain sight
// Small finds chain the searching: rug -> screwdriver -> vent -> note,
// plant pot -> tiny key -> drawer -> recipe.

export const KEYPAD_CODE = "071419";
export const DIAL_SYMBOLS = ["crescent", "full", "half", "star", "eye", "key"];
export const DIAL_GLYPHS = {
  crescent: "☾", full: "●", half: "◐", star: "★", eye: "◉", key: "⚷",
};
export const DIAL_SOLUTION = ["crescent", "full", "half"];
export const TIME_LIMIT_SECONDS = 8 * 60;

export const ITEMS = {
  screwdriver: { name: "Screwdriver", glyph: "🪛" },
  tinyKey: { name: "Tiny key", glyph: "🗝" },
  brassKey: { name: "Brass key", glyph: "🔑" },
  tornNote: { name: "Torn note", glyph: "✉" },
  recipe: { name: "Drawer note", glyph: "✎" },
};

export function createState() {
  return {
    phase: "start", // start | playing | escaped | sealed
    secondsLeft: TIME_LIMIT_SECONDS,
    inventory: [],
    locks: { padlock: false, keypad: false, dials: false },
    found: {
      screwdriver: false, tinyKey: false, brassKey: false,
      ventOpen: false, drawerOpen: false, bookRead: false,
      clockRead: false, paintingRead: false,
    },
    dials: ["star", "eye", "key"],
    keypadEntry: "",
    candleLit: true,
    clicks: 0,
    hintsUsed: 0,
    secondsSinceProgress: 0,
    doorOpenAmount: 0,
  };
}

export const locksOpened = (state) =>
  [state.locks.padlock, state.locks.keypad, state.locks.dials].filter(Boolean).length;

export const allLocksOpen = (state) => locksOpened(state) === 3;

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  state.secondsSinceProgress = 0;
}

// The next honest step, used by the hint button once the room has stalled.
export function nextHint(state) {
  const f = state.found;
  if (!f.screwdriver) return "Something under the rug makes its corner sit crooked. Lift it.";
  if (!f.ventOpen) return "Four screws hold the vent by the painting. You are carrying exactly the tool for them.";
  if (!f.tinyKey) return "Clockmakers hide small keys where living things grow. Check the plant pot.";
  if (!f.drawerOpen) return "The tiny key fits the desk drawer — the one lock in the room that is not on the door.";
  if (!f.bookRead) return "One book on the shelf has a dog-eared page. She marked it for a reason.";
  if (!f.clockRead || !f.brassKey) return "The clock stopped when she left. Look behind its pendulum — and read its face.";
  if (!state.locks.padlock) return "The brass key and the brass padlock were made for each other. Lock I, on the door.";
  if (!state.locks.keypad) return "Lock II wants six digits: the time she left, then the page she dog-eared.";
  if (!state.locks.dials) return "Lock III: the torn note names the order, the painting shows the moons. Crescent first.";
  return "All three locks are open. The door itself is the last thing to click.";
}
