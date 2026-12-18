import { useEffect, useState, type MouseEvent } from "react";
import { hydrateMute, useGame } from "@/game/store";
import { useTangle } from "@/game/tangle-store";
import { TangleBoard } from "./TangleBoard";
import { TangleTopBar, TangleToolBar } from "./TangleHud";
import { TangleHelp, TangleMenu, TangleOver, TangleTouchHint } from "./TangleMenu";

type Pt = { x: number; y: number };

/** Screen outline of the wall ring. The board is one hex, not its bounding box. */
function playingHex(): Pt[] | null {
  const walls = document.querySelectorAll<SVGPolygonElement>(".tg-wall");
  if (walls.length === 0) return null;
  const points: Pt[] = [];
  walls.forEach((poly) => {
    const ctm = poly.getScreenCTM();
    if (!ctm) return;
    for (let i = 0; i < poly.points.length; i++) {
      const p = poly.points.getItem(i);
      const s = new DOMPoint(p.x, p.y).matrixTransform(ctm);
      points.push({ x: s.x, y: s.y });
    }
  });
  return convexHull(points);
}

function convexHull(points: Pt[]): Pt[] {
  const uniq: Pt[] = [];
  for (const p of [...points].sort((a, b) => a.x - b.x || a.y - b.y)) {
    const last = uniq[uniq.length - 1];
    if (!last || last.x !== p.x || last.y !== p.y) uniq.push(p);
  }
  if (uniq.length <= 2) return uniq;
  const cross = (o: Pt, a: Pt, b: Pt) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: Pt[] = [];
  for (const p of uniq) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: Pt[] = [];
  for (let i = uniq.length - 1; i >= 0; i--) {
    const p = uniq[i]!;
    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, p) <= 0) upper.pop();
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

function insideHex(pt: Pt, hex: Pt[]): boolean {
  for (let i = 0; i < hex.length; i++) {
    const a = hex[i]!;
    const b = hex[(i + 1) % hex.length]!;
    const cross = (b.x - a.x) * (pt.y - a.y) - (b.y - a.y) * (pt.x - a.x);
    if (cross < -0.5) return false;
  }
  return true;
}

const MOBILE_PLAY = "(max-width: 840px), (pointer: coarse)";

function useMobilePlay() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_PLAY);
    const apply = () => setMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return mobile;
}

export function TangleApp() {
  const phase = useTangle((s) => s.phase);
  const helpOpen = useTangle((s) => s.helpOpen);
  const rotate = useTangle((s) => s.rotate);
  const place = useTangle((s) => s.place);
  const swap = useTangle((s) => s.swap);
  const setHelpOpen = useTangle((s) => s.setHelpOpen);
  const dismissTouchHint = useTangle((s) => s.dismissTouchHint);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);
  const touchSeen = useGame((s) => s.records.tangle?.boardTap ?? false);
  const mobile = useMobilePlay();
  const [touchHint, setTouchHint] = useState(false);

  useEffect(() => { hydrateMute(); }, []);

  useEffect(() => {
    if (phase !== "playing" || !mobile || touchSeen) return;
    setTouchHint(true);
  }, [phase, mobile, touchSeen]);

  function closeTouchHint() {
    dismissTouchHint();
    setTouchHint(false);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (touchHint) {
        if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          dismissTouchHint();
          setTouchHint(false);
        }
        return;
      }
      if (helpOpen) {
        if (e.key === "Escape") setHelpOpen(false);
        return;
      }
      if (phase !== "playing") return;
      if ((e.key === " " || e.key === "Enter") && target?.closest("button, [role='button']")) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); rotate(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); rotate(1); }
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); place(); }
      else if ((e.key === "s" || e.key === "S") && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        swap();
      }
      else if (e.key === "Escape") setHelpOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dismissTouchHint, helpOpen, phase, place, rotate, setHelpOpen, swap, touchHint]);

  function onPlayTap(e: MouseEvent) {
    if (!mobile || phase !== "playing" || touchHint || helpOpen) return;
    const target = e.target instanceof Element ? e.target : null;
    if (!target || target.closest("button, a, [role='button'], .tg-swap")) return;
    const hex = playingHex();
    if (!hex) return;
    if (insideHex({ x: e.clientX, y: e.clientY }, hex)) place();
    else rotate(e.clientX < window.innerWidth / 2 ? -1 : 1);
  }

  return (
    <div className="felt-table relative h-dvh overflow-hidden text-ivory" data-theme={tableTheme} data-face={tileFace}>
      <div className="felt-vignette pointer-events-none absolute inset-0" />
      <div className="relative z-10 flex h-full min-h-0 flex-col" onClick={mobile ? onPlayTap : undefined}>
        {phase === "menu" ? (
          <TangleMenu />
        ) : (
          <>
            <TangleTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <TangleBoard />
              {phase === "over" ? <TangleOver /> : null}
            </div>
            <TangleToolBar />
          </>
        )}
      </div>
      {helpOpen ? <TangleHelp /> : null}
      {touchHint ? <TangleTouchHint onDone={closeTouchHint} /> : null}
    </div>
  );
}