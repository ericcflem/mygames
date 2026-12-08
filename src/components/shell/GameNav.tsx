import { useGame } from "@/game/store";

export function AllGames() {
  const openHub = useGame((s) => s.openHub);

  return (
    <button
      type="button"
      onClick={openHub}
      className="mb-3 inline-flex min-h-11 items-center px-3 font-display text-lg text-muted-strong transition-colors duration-150 hover:text-ivory"
    >
      All games
    </button>
  );
}
