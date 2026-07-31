let ctx: AudioContext | null = null;

function getCtx() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, duration: number, gainValue: number, type: OscillatorType, delay = 0) {
  const audio = getCtx();
  if (!audio) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const start = audio.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

export const sfx = {
  place: () => tone(523.25, 0.16, 0.05, "sine"),
  note: () => tone(392, 0.1, 0.03, "triangle"),
  error: () => {
    tone(196, 0.22, 0.05, "sine");
    tone(155.56, 0.28, 0.04, "sine", 0.05);
  },
  hint: () => {
    tone(659.25, 0.14, 0.045, "sine");
    tone(880, 0.18, 0.035, "sine", 0.08);
  },
  erase: () => tone(261.63, 0.1, 0.03, "sine"),
  win: () => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.5, 0.05, "sine", i * 0.13));
  },
};

export type SfxName = keyof typeof sfx;

export function playSfx(name: SfxName, enabled: boolean) {
  if (!enabled) return;
  try {
    sfx[name]();
  } catch {
    /* áudio indisponível */
  }
}
