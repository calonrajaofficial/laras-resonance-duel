// audio.js — every sound is synthesized live with Web Audio: a
// pelog-flavoured ladder, pitch rising with card value, a soft octave
// shimmer on resonance, and a dropped, dull tone on dissonance.
// No audio files, no network.

const SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
let ctx = null;

export function tone(freq, dur = 0.35, type = "sine", gain = 0.16) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const t = ctx.currentTime;
    osc.type = type;
    osc.frequency.value = freq * (1 + (Math.random() - 0.5) * 0.05);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch (e) { /* sound is decoration; never break the game for it */ }
}

export function cardTone(value, resonant) {
  tone(SCALE[value - 1] * (resonant ? 1 : 0.5), 0.45,
       resonant ? "sine" : "triangle", 0.2);
  if (resonant) setTimeout(() => tone(SCALE[value - 1] * 2, 0.3, "sine", 0.08), 70);
}

export function selectTone() { tone(440, 0.12); }
export function retuneTone() { tone(330, 0.25); }
export function refuseTone() { tone(140, 0.2, "square", 0.08); }
export function endTone(won) { tone(won ? 523 : 196, 0.7, "sine", 0.18); }
