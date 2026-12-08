import { cn } from "@/lib/utils";
import type { RavenCard } from "@/game/raven";

export function BirdMark({ className }: { className?: string }) {
  return <span className={cn("raven-sil", className)} aria-hidden />;
}

export function RavenFace({ card, compact }: { card: RavenCard; compact?: boolean }) {
  if (card.kind === "bird") {
    return (
      <div className={cn("raven-face is-bird", compact && "is-compact")}>
        <span className="raven-index">
          <BirdMark className="raven-mini" />
        </span>
        <BirdMark className="raven-pip-bird" />
        <span className="raven-name">Raven</span>
      </div>
    );
  }
  return (
    <div className={cn("raven-face", `is-${card.suit}`, compact && "is-compact")}>
      <span className="raven-index">
        {card.rank}
        <small>{card.suit}</small>
      </span>
      <span className="raven-pip">{card.rank}</span>
    </div>
  );
}

export function RavenBack() {
  return (
    <div className="raven-face is-back">
      <BirdMark className="raven-pip-bird" />
    </div>
  );
}
