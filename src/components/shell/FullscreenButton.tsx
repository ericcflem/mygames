import { Maximize, Minimize } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// Older Safari (iPad) only has the webkit-prefixed versions.
type FsDocument = Document & {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type FsElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };

function fullscreenElement() {
  const d = document as FsDocument;
  return d.fullscreenElement ?? d.webkitFullscreenElement ?? null;
}

function canFullscreen() {
  const d = document as FsDocument;
  if (!(d.fullscreenEnabled || d.webkitFullscreenEnabled)) return false;
  // Already running as an installed full-screen app: nothing to toggle.
  if (window.matchMedia("(display-mode: fullscreen)").matches && !fullscreenElement()) return false;
  return true;
}

async function toggleFullscreen() {
  const d = document as FsDocument;
  try {
    if (fullscreenElement()) {
      await (d.exitFullscreen ? d.exitFullscreen() : d.webkitExitFullscreen?.());
    } else {
      const el = document.documentElement as FsElement;
      await (el.requestFullscreen
        ? el.requestFullscreen({ navigationUI: "hide" })
        : el.webkitRequestFullscreen?.());
    }
  } catch {
    // The browser refused (for example, not allowed in this context). Nothing to do.
  }
}

/**
 * Full-screen toggle. Renders nothing where full screen isn't available
 * (iPhone Safari, or the installed full-screen app), so it never shows a
 * button that does nothing. Full screen stays on while moving between games,
 * because the site never reloads the page.
 */
export function FullscreenButton({ className }: { className?: string }) {
  // Decided after the first render so the pre-built page and the browser agree.
  const [supported, setSupported] = useState(false);
  const [isFull, setIsFull] = useState(false);

  useEffect(() => {
    setSupported(canFullscreen());
    const onChange = () => {
      setIsFull(!!fullscreenElement());
      setSupported(canFullscreen());
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    onChange();
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  if (!supported) return null;
  const label = isFull ? "Exit full screen" : "Full screen";
  return (
    <button
      type="button"
      onClick={toggleFullscreen}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-md text-muted-strong transition-colors duration-150 hover:bg-ivory/10 hover:text-ivory",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory",
        className,
      )}
    >
      {isFull ? <Minimize className="size-5" strokeWidth={1.75} /> : <Maximize className="size-5" strokeWidth={1.75} />}
    </button>
  );
}
