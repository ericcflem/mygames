import { useGame } from "@/game/store";
import { FullscreenButton } from "./FullscreenButton";

export function AllGames() {
  const openHub = useGame((s) => s.openHub);

  return (
    <div className="mb-3 flex items-center gap-1">
      <button
        type="button"
        onClick={openHub}
        className="inline-flex min-h-11 items-center px-3 font-display text-lg text-muted-strong transition-colors duration-150 hover:text-ivory"
      >
        All games
      </button>
      <FullscreenButton />
    </div>
  );
}
