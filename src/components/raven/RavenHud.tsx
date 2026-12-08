import { House, Palette, Pause, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { pilePoints, teamOf } from "@/game/raven";
import { useRaven } from "@/game/raven-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { ThemePicker } from "../game/Overlays";

function IconBtn({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed || undefined}
      onClick={onClick}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-md",
        "text-ivory/90 transition-colors duration-150 hover:bg-ivory/10 hover:text-ivory",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory",
        pressed && "bg-ivory/15 text-ivory",
      )}
    >
      {children}
    </button>
  );
}

function fmtPts(n: number) {
  return n < 0 ? `−${Math.abs(n)}` : String(n);
}

function TeamScore({
  name,
  match,
  hand,
  bid,
  live,
  bust,
}: {
  name: string;
  match: number;
  hand: number;
  bid: number;
  live: boolean;
  bust: boolean;
}) {
  const handText = bust ? `−${bid} set` : live && bid ? `${hand} / ${bid}` : live ? String(hand) : fmtPts(hand);
  return (
    <div className={cn("raven-team", bust && "is-bust")}>
      <span className="raven-team-name">{name}</span>
      <span className="raven-team-match">{fmtPts(match)}</span>
      <span className="raven-team-hand">{handText}</span>
    </div>
  );
}

export function RavenTopBar() {
  const scores = useRaven((s) => s.scores);
  const captured = useRaven((s) => s.captured);
  const trump = useRaven((s) => s.trump);
  const bid = useRaven((s) => s.bid);
  const bidder = useRaven((s) => s.bidder);
  const phase = useRaven((s) => s.phase);
  const roundDelta = useRaven((s) => s.roundDelta);
  const muted = useGame((s) => s.records.muted);
  const pause = useRaven((s) => s.pause);
  const toggleMute = useGame((s) => s.toggleMute);
  const [lookOpen, setLookOpen] = useState(false);
  const lookRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!lookOpen) return;
    const onPtr = (e: PointerEvent) => {
      if (lookRef.current?.contains(e.target as Node)) return;
      setLookOpen(false);
    };
    window.addEventListener("pointerdown", onPtr);
    return () => window.removeEventListener("pointerdown", onPtr);
  }, [lookOpen]);

  const live = phase === "playing" || phase === "nest" || phase === "trump" || phase === "discard";
  const usBid = Boolean(bid && bidder != null && teamOf(bidder) === 0);
  const themBid = Boolean(bid && bidder != null && teamOf(bidder) === 1);
  const usHand = roundDelta ? roundDelta.us : pilePoints(captured[0]);
  const themHand = roundDelta ? roundDelta.them : pilePoints(captured[1]);
  const usBust = Boolean(roundDelta && !roundDelta.made && usBid);
  const themBust = Boolean(roundDelta && !roundDelta.made && themBid);

  return (
    <div className="relative z-20" ref={lookRef}>
      <header className="flex flex-nowrap items-center justify-between gap-2 overflow-hidden px-3 pt-[max(0.6rem,env(safe-area-inset-top))] pb-1">
        <div className="flex min-w-0 items-center gap-2">
          <p className="font-display text-sm tracking-wide text-ivory/90">Raven</p>
          {trump ? <span className={cn("raven-trump", `is-${trump}`)}>{trump}</span> : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <IconBtn label="Table look" pressed={lookOpen} onClick={() => setLookOpen((v) => !v)}>
            <Palette className="size-5" strokeWidth={1.75} />
          </IconBtn>
          <IconBtn label={muted ? "Unmute" : "Mute"} onClick={toggleMute}>
            {muted ? <VolumeX className="size-5" strokeWidth={1.75} /> : <Volume2 className="size-5" strokeWidth={1.75} />}
          </IconBtn>
          <IconBtn label="Pause" onClick={pause}>
            <Pause className="size-5" strokeWidth={1.75} />
          </IconBtn>
        </div>
      </header>
      {phase !== "menu" ? (
        <div className="raven-scoreboard">
          <TeamScore name="You" match={scores[0]} hand={usHand} bid={usBid ? bid : 0} live={live} bust={usBust} />
          <TeamScore name="Them" match={scores[1]} hand={themHand} bid={themBid ? bid : 0} live={live} bust={themBust} />
        </div>
      ) : null}
      {lookOpen ? (
        <div className="absolute top-full right-3 z-30 w-64 rounded-md bg-felt-deep/95 p-3 ring-1 ring-ivory/15">
          <ThemePicker />
        </div>
      ) : null}
    </div>
  );
}

export function RavenToolBar() {
  const backToMenu = useRaven((s) => s.backToMenu);
  return (
    <div className="flex items-center justify-center gap-2 px-3 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))]">
      <IconBtn label="Home" onClick={backToMenu}>
        <House className="size-5" strokeWidth={1.75} />
      </IconBtn>
    </div>
  );
}
