// main.js — input, panels, inventory, timer, hints, win/lose.
// Mouse: click the room. Keyboard: digits drive the keypad, arrows turn
// the selected moon dial, H asks for a hint (once the room has stalled),
// Esc steps back from a close-up, R restarts.

import {
  createState, giveItem, locksOpened, allLocksOpen, nextHint,
  KEYPAD_CODE, DIAL_SYMBOLS, DIAL_GLYPHS, DIAL_SOLUTION, ITEMS,
} from "./state.js";
import { drawRoom } from "./room.js";
import { hotspotAt } from "./hotspots.js";
import { sounds, setSoundEnabled } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const els = {
  timer: document.getElementById("timer"),
  lockStatus: document.getElementById("lock-status"),
  hintBtn: document.getElementById("hint-btn"),
  soundBtn: document.getElementById("sound-btn"),
  restartBtn: document.getElementById("restart-btn"),
  tooltip: document.getElementById("tooltip"),
  narration: document.getElementById("narration-text"),
  slots: document.getElementById("inventory-slots"),
  inventoryEmpty: document.getElementById("inventory-empty"),
  backdrop: document.getElementById("panel-backdrop"),
  keypadPanel: document.getElementById("keypad-panel"),
  dialPanel: document.getElementById("dial-panel"),
  notePanel: document.getElementById("note-panel"),
  noteTitle: document.getElementById("note-title"),
  noteBody: document.getElementById("note-body"),
  keypadDisplay: document.getElementById("keypad-display"),
  keypadKeys: document.getElementById("keypad-keys"),
  dialRow: document.getElementById("dial-row"),
  startScreen: document.getElementById("start-screen"),
  endScreen: document.getElementById("end-screen"),
  endKicker: document.getElementById("end-kicker"),
  endTitle: document.getElementById("end-title"),
  endBody: document.getElementById("end-body"),
  endStats: document.getElementById("end-stats"),
};

let state = createState();
let hover = null;
let openPanel = null; // "keypad" | "dials" | "note" | null
let soundOn = true;
let lastTickSecond = -1;

function say(text) {
  els.narration.textContent = text;
}

function progress(text, sound) {
  state.secondsSinceProgress = 0;
  if (sound) sound();
  say(text);
  refreshHud();
}

function refreshHud() {
  const opened = locksOpened(state);
  els.lockStatus.textContent = `Locks ${opened} / 3${opened === 3 ? " — the door is free" : ""}`;
  els.slots.innerHTML = "";
  for (const id of state.inventory) {
    const chip = document.createElement("button");
    chip.className = "inv-item";
    chip.type = "button";
    chip.title = `Look at the ${ITEMS[id].name.toLowerCase()}`;
    chip.innerHTML = `<span class="inv-glyph">${ITEMS[id].glyph}</span>${ITEMS[id].name}`;
    chip.addEventListener("click", () => examineItem(id));
    els.slots.appendChild(chip);
  }
  els.inventoryEmpty.style.display = state.inventory.length ? "none" : "";
}

function examineItem(id) {
  const notes = {
    screwdriver: "A flat-head screwdriver, still dusty from under the rug. Four screws somewhere are nervous.",
    tinyKey: "A tiny key, warm from the fern's soil. Too small for the door — just right for a drawer.",
    brassKey: "The brass key from behind the pendulum. Heavy, warm, and exactly padlock-shaped.",
  };
  if (id === "tornNote") return showNote("The torn note from the vent",
    "“First the crescent that cuts,\nthen the eye that watches whole,\nlast the half that hides.\nThe painting already knows.”");
  if (id === "recipe") return showNote("The note in the drawer",
    "“If you are reading this, you searched in order.\nThe door code is the time I left,\nthen the page I dog-eared.\nSix digits. No guessing.”");
  sounds.paper();
  say(notes[id] || ITEMS[id].name);
}

function showNote(title, body) {
  els.noteTitle.textContent = title;
  els.noteBody.textContent = body;
  openPanelNamed("note");
  sounds.paper();
}

function openPanelNamed(name) {
  openPanel = name;
  els.backdrop.hidden = false;
  els.keypadPanel.hidden = name !== "keypad";
  els.dialPanel.hidden = name !== "dials";
  els.notePanel.hidden = name !== "note";
}

function closePanel() {
  openPanel = null;
  els.backdrop.hidden = true;
}

function lockOpened(name, text) {
  state.locks[name] = true;
  state.secondsSinceProgress = 0;
  refreshHud();
  if (allLocksOpen(state)) {
    say(`${text} That was the last of the three. The door is only a door now — click it.`);
  } else {
    say(`${text} ${locksOpened(state)} of 3 locks open.`);
  }
}

// ---- examining the room -------------------------------------------------
function examine(id) {
  const f = state.found;
  switch (id) {
    case "rug":
      if (!f.screwdriver) {
        f.screwdriver = true;
        giveItem(state, "screwdriver");
        progress("Under the rug's crooked corner: a flat-head screwdriver, hidden like she expected you to look down first.", sounds.pickup);
      } else say("The rug's corner stays folded back. Nothing else hides under it but dust shaped like a key.");
      break;
    case "plant":
      if (!f.tinyKey) {
        f.tinyKey = true;
        giveItem(state, "tinyKey");
        progress("In the fern's soil, something glints: a tiny key, buried where living things grow.", sounds.pickup);
      } else say("The fern rustles. Its soil has given up its one secret.");
      break;
    case "vent":
      if (f.ventOpen) say("The vent hangs open and empty. The torn note is in your pocket.");
      else if (state.inventory.includes("screwdriver")) {
        f.ventOpen = true;
        giveItem(state, "tornNote");
        sounds.keyTurn();
        showNote("Behind the vent grille",
          "A torn note, folded twice:\n\n“First the crescent that cuts,\nthen the eye that watches whole,\nlast the half that hides.\nThe painting already knows.”");
        progress("Four screws, one grille, and a torn note folded twice. Read it — then look at the painting.", sounds.pickup);
      } else {
        sounds.knock();
        say("A vent grille, held by four flat-head screws. Bare fingers will not persuade it.");
      }
      break;
    case "painting":
      f.paintingRead = true;
      sounds.paper();
      say("Three moons over a lit house: a crescent, a full moon, a half. Painted left to right, in that order, in plain sight the whole time.");
      break;
    case "books":
      if (!f.bookRead) {
        f.bookRead = true;
        state.secondsSinceProgress = 0;
        progress("Tides, Moons, Gears, Bells… one spine leans out. Inside its cover a page is dog-eared: page 19. She marked it for whoever searched in order.", sounds.paper);
      } else say("Page 19, dog-eared. The rest is clockmaking and weather.");
      break;
    case "clock":
      if (!f.brassKey) {
        f.clockRead = true;
        f.brassKey = true;
        giveItem(state, "brassKey");
        progress("The clock stopped at 7:14 — the moment she left. Behind the still pendulum hangs a brass key, exactly padlock-shaped.", sounds.pickup);
      } else {
        f.clockRead = true;
        say("7:14, forever. The pendulum has not swung since she walked out.");
      }
      break;
    case "drawer":
      if (f.drawerOpen) {
        showNote("The note in the drawer",
          "“If you are reading this, you searched in order.\nThe door code is the time I left,\nthen the page I dog-eared.\nSix digits. No guessing.”");
      } else if (state.inventory.includes("tinyKey")) {
        f.drawerOpen = true;
        giveItem(state, "recipe");
        sounds.keyTurn();
        showNote("The note in the drawer",
          "“If you are reading this, you searched in order.\nThe door code is the time I left,\nthen the page I dog-eared.\nSix digits. No guessing.”");
        progress("The tiny key turns. Inside the drawer, one note — and it is addressed to someone who searches in order.", sounds.pickup);
      } else {
        sounds.knock();
        say("Locked. A tiny keyhole, the kind that belongs to a tiny key.");
      }
      break;
    case "desk":
      say("Gear sketches, a pocket watch stopped at 7:14 like everything else, and a drawer that wants a tiny key.");
      break;
    case "candle":
      state.candleLit = !state.candleLit;
      sounds.knock();
      say(state.candleLit
        ? "The candle catches again. The room exhales."
        : "You pinch the candle out. Moonlight alone now — the painting's moons seem brighter for it.");
      break;
    case "window":
      say("Moonlight, rooftops, one lit window across the street. No latch on this side. The door is the way out, as she intended.");
      break;
    case "padlock":
      if (state.locks.padlock) say("Lock I hangs open. The brass key did its one job beautifully.");
      else if (state.inventory.includes("brassKey")) {
        sounds.padlockOpen();
        lockOpened("padlock", "The brass key turns with a deep, satisfied clunk. Lock I springs open.");
      } else {
        sounds.knock();
        say("Lock I: a brass padlock, heavy as a secret. It wants a brass key of the same make.");
      }
      break;
    case "keypad":
      if (state.locks.keypad) say("Lock II glows green and content. Six digits, remembered.");
      else {
        state.keypadEntry = "";
        renderKeypad();
        openPanelNamed("keypad");
        sounds.keypadBeep();
      }
      break;
    case "dials":
      if (state.locks.dials) say("Lock III rests with the moons in their order: crescent, full, half.");
      else {
        renderDials();
        openPanelNamed("dials");
        sounds.dialTurn();
      }
      break;
    case "door":
      if (allLocksOpen(state)) escape();
      else {
        sounds.creak();
        const left = [
          state.locks.padlock ? null : "the brass padlock (I)",
          state.locks.keypad ? null : "the keypad (II)",
          state.locks.dials ? null : "the moon dials (III)",
        ].filter(Boolean).join(", ");
        say(`The door gives a finger's width, then remembers ${left}.`);
      }
      break;
    default:
      break;
  }
  refreshHud();
}

// ---- keypad -------------------------------------------------------------
function renderKeypad() {
  const shown = state.keypadEntry.padEnd(6, "_").split("").join(" ");
  els.keypadDisplay.textContent = shown;
  els.keypadDisplay.classList.remove("wrong");
}

function keypadPress(digit) {
  if (state.keypadEntry.length >= 6) return;
  state.keypadEntry += digit;
  sounds.keypadBeep();
  renderKeypad();
  if (state.keypadEntry.length === 6) submitKeypad();
}

function submitKeypad() {
  if (state.keypadEntry === KEYPAD_CODE) {
    sounds.mechanism();
    closePanel();
    lockOpened("keypad", "07:14, then page 19. The keypad sighs green. Lock II lets go.");
  } else {
    sounds.denied();
    els.keypadDisplay.classList.add("wrong");
    say("The keypad buzzes, offended. Six digits, but not those — the room holds the right ones.");
    state.keypadEntry = "";
    setTimeout(renderKeypad, 450);
  }
}

for (const digit of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"]) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = digit;
  btn.disabled = digit === "";
  btn.addEventListener("click", () => {
    if (digit === "⌫") { state.keypadEntry = state.keypadEntry.slice(0, -1); renderKeypad(); }
    else keypadPress(digit);
  });
  els.keypadKeys.appendChild(btn);
}
document.getElementById("keypad-clear").addEventListener("click", () => {
  state.keypadEntry = ""; renderKeypad();
});
document.getElementById("keypad-enter").addEventListener("click", submitKeypad);

// ---- moon dials -----------------------------------------------------------
function renderDials() {
  els.dialRow.innerHTML = "";
  state.dials.forEach((symbol, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dial";
    btn.title = `Turn dial ${i + 1} (now ${symbol})`;
    btn.innerHTML = `<span>${DIAL_GLYPHS[symbol]}</span><small>${symbol}</small>`;
    btn.addEventListener("click", () => turnDial(i));
    els.dialRow.appendChild(btn);
  });
}

function turnDial(i) {
  const at = DIAL_SYMBOLS.indexOf(state.dials[i]);
  state.dials[i] = DIAL_SYMBOLS[(at + 1) % DIAL_SYMBOLS.length];
  sounds.dialTurn();
  renderDials();
}

document.getElementById("dial-turn").addEventListener("click", () => {
  if (state.dials.join() === DIAL_SOLUTION.join()) {
    sounds.mechanism();
    closePanel();
    lockOpened("dials", "Crescent, full, half. Inside the door, gears agree with the painting. Lock III turns itself open.");
  } else {
    sounds.denied();
    say("The mechanism clunks and refuses. The moons are not in their order — a note and a painting both know it.");
  }
});

for (const btn of document.querySelectorAll(".panel-close")) {
  btn.addEventListener("click", closePanel);
}
els.backdrop.addEventListener("click", (event) => {
  if (event.target === els.backdrop) closePanel();
});

// ---- ending ---------------------------------------------------------------
function endStats() {
  const used = Math.floor(8 * 60 - Math.max(0, state.secondsLeft));
  const mm = String(Math.floor(used / 60)).padStart(1, "0");
  const ss = String(used % 60).padStart(2, "0");
  return `<div><strong>${mm}:${ss}</strong>time in the room</div>
          <div><strong>${state.clicks}</strong>things examined</div>
          <div><strong>${state.hintsUsed}</strong>hints taken</div>
          <div><strong>${locksOpened(state)} / 3</strong>locks opened</div>`;
}

function escape() {
  state.phase = "escaped";
  sounds.creak();
  setTimeout(() => sounds.win(), 650);
  say("Morning, and a street that has never heard of this room. You are out.");
}

function seal() {
  state.phase = "sealed";
  sounds.sealed();
  els.endKicker.textContent = "Eight minutes, gone";
  els.endTitle.textContent = "The house seals itself.";
  els.endBody.textContent = "Bolts slide home somewhere inside the walls. The clock still says 7:14. "
    + "But you know the room now — search it in order, and it will open.";
  els.endStats.innerHTML = endStats();
  els.endScreen.hidden = false;
}

function showWinCard() {
  els.endKicker.textContent = "The last lock turns";
  els.endTitle.textContent = "You are out.";
  els.endBody.textContent = "Crescent, full, half — and morning on the other side. "
    + "Somewhere behind you, a clock that stopped at 7:14 starts, very quietly, to tick again.";
  els.endStats.innerHTML = endStats();
  els.endScreen.hidden = false;
}

function restart() {
  state = createState();
  state.phase = "playing";
  closePanel();
  els.endScreen.hidden = true;
  els.startScreen.style.display = "none";
  say("The door clicks shut behind you. Somewhere in this room, a clock has stopped at the exact moment she left.");
  refreshHud();
}

document.getElementById("begin-btn").addEventListener("click", () => {
  sounds.knock();
  restart();
});
document.getElementById("play-again-btn").addEventListener("click", restart);
els.restartBtn.addEventListener("click", restart);
els.soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  setSoundEnabled(soundOn);
  els.soundBtn.textContent = soundOn ? "Sound on" : "Sound off";
  els.soundBtn.setAttribute("aria-pressed", String(soundOn));
});

// A hint only once the room has stalled: 25 seconds without progress.
els.hintBtn.addEventListener("click", () => {
  if (state.phase !== "playing" || els.hintBtn.disabled) return;
  state.hintsUsed += 1;
  state.secondsSinceProgress = 0;
  sounds.paper();
  say(`Hint: ${nextHint(state)}`);
});

// ---- pointer + keyboard ---------------------------------------------------
function canvasPoint(event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * 1280,
    y: ((event.clientY - box.top) / box.height) * 720,
    cssX: event.clientX - box.left,
    cssY: event.clientY - box.top,
  };
}

canvas.addEventListener("mousemove", (event) => {
  if (state.phase !== "playing" || openPanel) { hover = null; els.tooltip.hidden = true; return; }
  const p = canvasPoint(event);
  hover = hotspotAt(p.x, p.y);
  if (hover) {
    els.tooltip.textContent = hover.label;
    els.tooltip.style.left = `${p.cssX}px`;
    els.tooltip.style.top = `${p.cssY}px`;
    els.tooltip.hidden = false;
    canvas.style.cursor = "pointer";
  } else {
    els.tooltip.hidden = true;
    canvas.style.cursor = "default";
  }
});

canvas.addEventListener("click", (event) => {
  if (state.phase !== "playing" || openPanel) return;
  const p = canvasPoint(event);
  const hit = hotspotAt(p.x, p.y);
  state.clicks += 1;
  if (hit) examine(hit.id);
  else {
    sounds.knock();
    say("Wallpaper, dust, and the feeling of being expected. The interesting things are the ones that catch the light.");
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { closePanel(); return; }
  if (state.phase === "start" && (event.key === "Enter" || event.key === " ")) { restart(); return; }
  if (state.phase !== "playing") return;
  if (openPanel === "keypad") {
    if (/^[0-9]$/.test(event.key)) keypadPress(event.key);
    else if (event.key === "Backspace") { state.keypadEntry = state.keypadEntry.slice(0, -1); renderKeypad(); }
    else if (event.key === "Enter") submitKeypad();
    return;
  }
  if (openPanel === "dials") {
    if (["1", "2", "3"].includes(event.key)) turnDial(Number(event.key) - 1);
    else if (event.key === "Enter") document.getElementById("dial-turn").click();
    return;
  }
  if (event.key.toLowerCase() === "h") els.hintBtn.click();
  if (event.key.toLowerCase() === "r") restart();
});

// ---- main loop --------------------------------------------------------------
let previous = performance.now();
let winCardShown = false;

function frame(now) {
  const dt = Math.min(0.05, (now - previous) / 1000);
  previous = now;
  if (state.phase === "playing") {
    state.secondsLeft -= dt;
    state.secondsSinceProgress += dt;
    const whole = Math.ceil(state.secondsLeft);
    if (whole !== lastTickSecond) {
      lastTickSecond = whole;
      const mm = Math.floor(Math.max(0, whole) / 60);
      const ss = String(Math.max(0, whole) % 60).padStart(2, "0");
      els.timer.textContent = `${mm}:${ss}`;
      els.timer.classList.toggle("urgent", whole <= 60);
      if (whole <= 10 && whole > 0) sounds.tick();
    }
    const stalled = state.secondsSinceProgress >= 25;
    els.hintBtn.disabled = !stalled;
    els.hintBtn.classList.toggle("ready", stalled);
    els.hintBtn.textContent = stalled ? "Hint" : `Hint (${Math.ceil(25 - state.secondsSinceProgress)}s)`;
    if (state.secondsLeft <= 0) seal();
  }
  if (state.phase === "escaped" && state.doorOpenAmount < 1) {
    state.doorOpenAmount = Math.min(1, state.doorOpenAmount + dt * 0.55);
    if (state.doorOpenAmount >= 1 && !winCardShown) {
      winCardShown = true;
      setTimeout(showWinCard, 900);
    }
  }
  if (state.phase === "playing") winCardShown = false;
  drawRoom(ctx, state, now / 1000, hover);
  requestAnimationFrame(frame);
}

refreshHud();
requestAnimationFrame(frame);
