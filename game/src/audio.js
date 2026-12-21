// audio.js — every sound is synthesized with WebAudio; no audio files.
// Clicks have weight: wood knocks, a padlock clunk, keypad beeps, a
// wrong-code buzz, and a small major chord when the door finally opens.

let context = null;
let enabled = true;

export function setSoundEnabled(on) {
  enabled = on;
}

function ensureContext() {
  if (!context) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) context = new AC();
  }
  if (context && context.state === "suspended") context.resume();
  return context;
}

function tone(freq, { type = "sine", seconds = 0.15, gain = 0.12, delay = 0, slideTo = null } = {}) {
  if (!enabled) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

function noiseBurst({ seconds = 0.08, gain = 0.1, delay = 0, lowpass = 900 } = {}) {
  if (!enabled) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const frames = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(start);
}

export const sounds = {
  knock() { noiseBurst({ seconds: 0.07, gain: 0.14, lowpass: 620 }); tone(118, { type: "triangle", seconds: 0.09, gain: 0.07 }); },
  paper() { noiseBurst({ seconds: 0.16, gain: 0.05, lowpass: 3200 }); },
  pickup() { tone(660, { seconds: 0.1, gain: 0.09 }); tone(990, { seconds: 0.16, gain: 0.09, delay: 0.07 }); },
  keyTurn() { noiseBurst({ seconds: 0.05, gain: 0.1, lowpass: 2400 }); tone(340, { type: "square", seconds: 0.06, gain: 0.035, delay: 0.05 }); },
  padlockOpen() {
    noiseBurst({ seconds: 0.06, gain: 0.16, lowpass: 1800 });
    tone(210, { type: "triangle", seconds: 0.22, gain: 0.13, delay: 0.06, slideTo: 130 });
    tone(1240, { seconds: 0.12, gain: 0.05, delay: 0.1 });
  },
  keypadBeep() { tone(1180, { type: "square", seconds: 0.07, gain: 0.045 }); },
  denied() { tone(196, { type: "sawtooth", seconds: 0.28, gain: 0.07 }); tone(185, { type: "sawtooth", seconds: 0.28, gain: 0.07, delay: 0.02 }); },
  dialTurn() { noiseBurst({ seconds: 0.045, gain: 0.11, lowpass: 2600 }); tone(520, { type: "triangle", seconds: 0.07, gain: 0.06 }); },
  mechanism() {
    [0, 0.13, 0.26].forEach((delay, i) => tone(392 * (i + 1) * 0.75, { type: "triangle", seconds: 0.2, gain: 0.09, delay }));
    noiseBurst({ seconds: 0.2, gain: 0.06, delay: 0.3, lowpass: 700 });
  },
  creak() { tone(92, { type: "sawtooth", seconds: 0.9, gain: 0.045, slideTo: 61 }); noiseBurst({ seconds: 0.7, gain: 0.03, lowpass: 480 }); },
  win() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, { seconds: 0.7, gain: 0.09, delay: i * 0.14 })); },
  sealed() { [392, 311, 233].forEach((f, i) => tone(f, { type: "triangle", seconds: 0.55, gain: 0.1, delay: i * 0.3 })); },
  tick() { noiseBurst({ seconds: 0.03, gain: 0.05, lowpass: 3000 }); },
};
