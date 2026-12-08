let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let sfx: GainNode | null = null;
let muted = false;
let hooked = false;

function graph(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" });
    master = ctx.createGain();
    sfx = ctx.createGain();
    sfx.connect(master);
    master.connect(ctx.destination);
    master.gain.value = 0.72;
  }
  return ctx;
}

export function unlockAudio() {
  const ac = graph();
  if (ac && ac.state === "suspended") void ac.resume();
  if (!hooked && typeof document !== "undefined") {
    hooked = true;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        const live = graph();
        if (live && live.state === "suspended") void live.resume();
      }
    });
  }
}

export function setMuted(next: boolean) {
  muted = next;
  const ac = graph();
  if (master && ac) {
    master.gain.setTargetAtTime(next ? 0 : 0.72, ac.currentTime, 0.03);
  }
}

export function isMuted() {
  return muted;
}

function tone(
  freq: number,
  dur: number,
  type: OscillatorType,
  gain = 0.11,
  delay = 0,
  slideTo?: number,
) {
  const ac = graph();
  if (!ac || !sfx || muted) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo != null) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(sfx);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

export function sfxSelect() {
  tone(640, 0.05, "sine", 0.06);
}

export function sfxError() {
  tone(196, 0.11, "square", 0.04, 0, 140);
}

export function sfxMatch() {
  tone(523.25, 0.1, "sine", 0.09);
  tone(659.25, 0.12, "sine", 0.07, 0.045);
  tone(783.99, 0.16, "triangle", 0.06, 0.09);
}

export function sfxWin() {
  ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.24, "sine", 0.1, i * 0.09));
}

export function sfxShuffle() {
  tone(280, 0.08, "triangle", 0.05);
  tone(210, 0.1, "triangle", 0.04, 0.05);
}

export function sfxHint() {
  tone(880, 0.08, "sine", 0.05);
  tone(1174, 0.1, "sine", 0.04, 0.06);
}

export function haptic(kind: "match" | "error" | "win") {
  try {
    if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
    if (kind === "match") navigator.vibrate(14);
    else if (kind === "error") navigator.vibrate([18, 32, 18]);
    else navigator.vibrate([12, 28, 12, 28, 24]);
  } catch {
    /* unsupported */
  }
}
