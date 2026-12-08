import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import { saveRecords, type FleetRecords } from "./persist";
import {
  FLEET,
  allSunk,
  asFleetDiff,
  cpuShot,
  emptySea,
  fire,
  liftShip,
  placeShip,
  randomFleet,
  remainingLens,
  type Dir,
  type FleetDiff,
  type Sea,
  type ShipId,
} from "./fleet";
import { useGame } from "./store";

export type Phase = "menu" | "placing" | "playing" | "paused" | "won" | "lost";

type Store = {
  phase: Phase;
  you: Sea;
  cpu: Sea;
  turn: "you" | "cpu";
  pending: number[];
  holding: ShipId | null;
  dir: Dir;
  note: string;
  lastYou: number | null;
  lastCpu: number | null;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: () => void;
  scatter: () => void;
  setDir: (d: Dir) => void;
  hold: (id: ShipId) => void;
  drop: (idx: number) => void;
  ready: () => void;
  shoot: (idx: number) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setDiff: (d: FleetDiff) => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): FleetRecords {
  return useGame.getState().records.fleet;
}

function write(fleet: FleetRecords) {
  const records = { ...useGame.getState().records, fleet };
  saveRecords(records);
  useGame.setState({ records });
}

function finish(win: boolean) {
  const r = rec();
  write({
    ...r,
    games: r.games + 1,
    wins: r.wins + (win ? 1 : 0),
    streak: win ? r.streak + 1 : 0,
    bestStreak: win ? Math.max(r.bestStreak, r.streak + 1) : r.bestStreak,
  });
  if (win) {
    sfxWin();
    haptic("win");
  } else sfxError();
}

let cpuTimer = 0;

function clearCpu() {
  if (cpuTimer) {
    window.clearTimeout(cpuTimer);
    cpuTimer = 0;
  }
}

function scheduleCpu(get: () => Store, set: (p: Partial<Store>) => void) {
  clearCpu();
  cpuTimer = window.setTimeout(() => {
    cpuTimer = 0;
    const s = get();
    if (s.phase !== "playing" || s.turn !== "cpu") return;
    const idx = cpuShot(s.you.marks, s.pending, remainingLens(s.you), rec().diff);
    if (idx < 0) return;
    const shot = fire(s.you, idx);
    let pending = s.pending;
    let note = shot.hit ? "They hit your ship." : "They missed.";
    if (shot.hit) pending = [...pending, idx];
    if (shot.sunk) {
      pending = pending.filter((c) => !shot.sunk!.cells.includes(c));
      note = `They sank your ${shot.sunk.name}.`;
    }
    if (allSunk(shot.sea)) {
      finish(false);
      set({ you: shot.sea, lastCpu: idx, pending, note, turn: "you", phase: "lost" });
      return;
    }
    sfxSelect();
    set({ you: shot.sea, lastCpu: idx, pending, note, turn: "you" });
  }, 900);
}

export const useFleet = create<Store>((set, get) => ({
  phase: "menu",
  you: emptySea(),
  cpu: emptySea(),
  turn: "you",
  pending: [],
  holding: FLEET[0]!.id,
  dir: "E",
  note: "",
  lastYou: null,
  lastCpu: null,
  helpOpen: false,
  statsOpen: false,

  deal: () => {
    unlockAudio();
    clearCpu();
    set({
      phase: "placing",
      you: emptySea(),
      cpu: randomFleet(Math.random, rec().diff !== "easy"),
      turn: "you",
      pending: [],
      holding: FLEET[0]!.id,
      dir: "E",
      note: "Place your fleet.",
      lastYou: null,
      lastCpu: null,
      helpOpen: false,
      statsOpen: false,
    });
  },

  scatter: () => {
    const you = randomFleet(Math.random, true);
    set({ you, holding: null, note: "Looks good? Tap Ready, or scatter again." });
    sfxSelect();
  },

  setDir: (dir) => set({ dir }),

  hold: (id) => {
    const s = get();
    if (s.phase !== "placing") return;
    set({ you: liftShip(s.you, id), holding: id });
    sfxSelect();
  },

  drop: (idx) => {
    const s = get();
    if (s.phase !== "placing" || !s.holding) return;
    const next = placeShip(s.you, s.holding, idx, s.dir, false);
    if (!next) {
      sfxError();
      return;
    }
    const left = FLEET.find((sh) => !next.ships.some((p) => p.id === sh.id));
    sfxMatch();
    haptic("match");
    set({ you: next, holding: left?.id ?? null, note: left ? `Place the ${left.name}.` : "Tap Ready when you like it." });
  },

  ready: () => {
    const s = get();
    if (s.phase !== "placing" || s.you.ships.length !== FLEET.length) return;
    sfxSelect();
    set({ phase: "playing", turn: "you", note: "Your waters are set. Fire." });
  },

  shoot: (idx) => {
    const s = get();
    if (s.phase !== "playing" || s.turn !== "you") return;
    set({ turn: "cpu" });
    const shot = fire(s.cpu, idx);
    if (shot.already) {
      sfxError();
      set({ turn: "you" });
      return;
    }
    let note = shot.hit ? "Hit." : "Miss.";
    if (shot.sunk) note = `You sank their ${shot.sunk.name}.`;
    if (shot.hit) {
      sfxMatch();
      haptic("match");
    } else sfxSelect();
    if (allSunk(shot.sea)) {
      finish(true);
      set({ cpu: shot.sea, lastYou: idx, note, phase: "won" });
      return;
    }
    set({ cpu: shot.sea, lastYou: idx, note, turn: "cpu" });
    scheduleCpu(get, set);
  },

  pause: () => {
    if (get().phase === "playing" || get().phase === "placing") {
      clearCpu();
      set({ phase: "paused" });
    }
  },
  resume: () => {
    const s = get();
    if (s.phase !== "paused") return;
    if (s.you.ships.length !== FLEET.length) {
      set({ phase: "placing" });
      return;
    }
    set({ phase: "playing" });
    if (s.turn === "cpu") scheduleCpu(get, set);
  },
  backToMenu: () => {
    clearCpu();
    set({ phase: "menu", helpOpen: false, statsOpen: false });
  },
  setDiff: (d) => write({ ...rec(), diff: asFleetDiff(d) }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));
