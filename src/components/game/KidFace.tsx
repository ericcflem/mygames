import type { ReactNode } from "react";
import { KID_NAMES } from "@/game/tiles";

function Face({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 74 100" className="kid-face h-full w-full" aria-hidden>
      {children}
    </svg>
  );
}

function Sun() {
  return (
    <Face>
      <circle cx="37" cy="50" r="16" fill="var(--kid-sun)" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => {
        const a = (d * Math.PI) / 180;
        return (
          <line
            key={d}
            x1={37 + Math.cos(a) * 22}
            y1={50 + Math.sin(a) * 22}
            x2={37 + Math.cos(a) * 30}
            y2={50 + Math.sin(a) * 30}
            stroke="var(--kid-sun)"
            strokeWidth="5"
            strokeLinecap="round"
          />
        );
      })}
    </Face>
  );
}

function Moon() {
  return (
    <Face>
      <circle cx="40" cy="50" r="22" fill="var(--kid-moon)" />
      <circle cx="50" cy="44" r="16" fill="var(--color-tile-face)" />
    </Face>
  );
}

function Star() {
  return (
    <Face>
      <polygon
        points="37,16 43,38 66,38 47,52 54,76 37,62 20,76 27,52 8,38 31,38"
        fill="var(--kid-star)"
      />
    </Face>
  );
}

function Heart() {
  return (
    <Face>
      <path
        d="M37 80 C18 62 10 48 10 36 C10 24 20 16 30 16 C34 16 37 18 37 22 C37 18 40 16 44 16 C54 16 64 24 64 36 C64 48 56 62 37 80 Z"
        fill="var(--kid-heart)"
      />
    </Face>
  );
}

function Apple() {
  return (
    <Face>
      <ellipse cx="37" cy="56" rx="20" ry="24" fill="var(--kid-apple)" />
      <path d="M37 34 C37 26 42 20 50 18" fill="none" stroke="var(--kid-ink)" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="48" cy="28" rx="8" ry="5" fill="var(--kid-leaf)" transform="rotate(-25 48 28)" />
    </Face>
  );
}

function Banana() {
  return (
    <Face>
      <path
        d="M18 28 C22 22 32 22 36 32 C48 58 52 72 58 80 C46 82 28 68 20 46 C18 40 16 32 18 28 Z"
        fill="var(--kid-banana)"
      />
      <path d="M18 28 C20 26 24 26 26 28" stroke="var(--kid-ink)" strokeWidth="3" fill="none" strokeLinecap="round" />
    </Face>
  );
}

function Strawberry() {
  return (
    <Face>
      <path d="M37 84 C16 68 14 44 24 32 C30 26 37 30 37 30 C37 30 44 26 50 32 C60 44 58 68 37 84 Z" fill="var(--kid-berry)" />
      <path d="M24 32 L37 18 L50 32 L42 30 L37 24 L32 30 Z" fill="var(--kid-leaf)" />
      {[
        [30, 44],
        [44, 46],
        [37, 56],
        [28, 62],
        [46, 64],
        [37, 72],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="var(--color-tile-face)" />
      ))}
    </Face>
  );
}

function Cherries() {
  return (
    <Face>
      <path d="M37 22 C30 36 22 44 18 50" fill="none" stroke="var(--kid-leaf)" strokeWidth="3" />
      <path d="M37 22 C44 36 52 44 56 50" fill="none" stroke="var(--kid-leaf)" strokeWidth="3" />
      <circle cx="20" cy="62" r="13" fill="var(--kid-berry)" />
      <circle cx="54" cy="62" r="13" fill="var(--kid-heart)" />
      <circle cx="16" cy="56" r="3" fill="var(--color-tile-face)" opacity="0.5" />
    </Face>
  );
}

function Fish() {
  return (
    <Face>
      <ellipse cx="34" cy="50" rx="22" ry="14" fill="var(--kid-fish)" />
      <polygon points="54,50 70,34 70,66" fill="var(--kid-fish)" />
      <circle cx="24" cy="46" r="3" fill="var(--kid-ink)" />
      <circle cx="23" cy="45" r="1.2" fill="var(--color-tile-face)" />
    </Face>
  );
}

function Cat() {
  return (
    <Face>
      <polygon points="16,42 22,18 32,38" fill="var(--kid-cat)" />
      <polygon points="58,42 52,18 42,38" fill="var(--kid-cat)" />
      <circle cx="37" cy="54" r="22" fill="var(--kid-cat)" />
      <circle cx="28" cy="50" r="3.2" fill="var(--kid-ink)" />
      <circle cx="46" cy="50" r="3.2" fill="var(--kid-ink)" />
      <path d="M32 64 Q37 70 42 64" fill="none" stroke="var(--kid-ink)" strokeWidth="2.4" strokeLinecap="round" />
    </Face>
  );
}

function Dog() {
  return (
    <Face>
      <ellipse cx="18" cy="52" rx="8" ry="16" fill="var(--kid-dog)" />
      <ellipse cx="56" cy="52" rx="8" ry="16" fill="var(--kid-dog)" />
      <circle cx="37" cy="52" r="22" fill="var(--kid-dog)" />
      <ellipse cx="37" cy="62" rx="10" ry="8" fill="var(--color-tile-face)" />
      <circle cx="28" cy="46" r="3" fill="var(--kid-ink)" />
      <circle cx="46" cy="46" r="3" fill="var(--kid-ink)" />
      <ellipse cx="37" cy="56" rx="4" ry="3" fill="var(--kid-ink)" />
    </Face>
  );
}

function Bird() {
  return (
    <Face>
      <ellipse cx="36" cy="56" rx="18" ry="16" fill="var(--kid-bird)" />
      <circle cx="50" cy="38" r="12" fill="var(--kid-bird)" />
      <polygon points="60,38 74,40 60,46" fill="var(--kid-star)" />
      <circle cx="54" cy="36" r="2.6" fill="var(--kid-ink)" />
      <path d="M22 56 Q10 48 16 68" fill="var(--kid-bird)" />
    </Face>
  );
}

function Butterfly() {
  return (
    <Face>
      <ellipse cx="22" cy="38" rx="16" ry="18" fill="var(--kid-wing)" />
      <ellipse cx="52" cy="38" rx="16" ry="18" fill="var(--kid-wing)" />
      <ellipse cx="24" cy="68" rx="12" ry="14" fill="var(--kid-petal)" />
      <ellipse cx="50" cy="68" rx="12" ry="14" fill="var(--kid-petal)" />
      <rect x="35" y="28" width="4" height="48" rx="2" fill="var(--kid-ink)" />
      <circle cx="37" cy="26" r="4" fill="var(--kid-ink)" />
    </Face>
  );
}

function Bee() {
  return (
    <Face>
      <ellipse cx="50" cy="40" rx="12" ry="8" fill="var(--kid-cloud)" opacity="0.85" />
      <ellipse cx="34" cy="54" rx="20" ry="16" fill="var(--kid-bee)" />
      <rect x="24" y="42" width="6" height="24" fill="var(--kid-ink)" />
      <rect x="36" y="40" width="6" height="28" fill="var(--kid-ink)" />
      <circle cx="18" cy="54" r="3" fill="var(--kid-ink)" />
    </Face>
  );
}

function Frog() {
  return (
    <Face>
      <ellipse cx="37" cy="58" rx="24" ry="20" fill="var(--kid-frog)" />
      <circle cx="22" cy="36" r="10" fill="var(--kid-frog)" />
      <circle cx="52" cy="36" r="10" fill="var(--kid-frog)" />
      <circle cx="22" cy="36" r="4" fill="var(--kid-ink)" />
      <circle cx="52" cy="36" r="4" fill="var(--kid-ink)" />
      <path d="M28 66 Q37 74 46 66" fill="none" stroke="var(--kid-ink)" strokeWidth="2.6" strokeLinecap="round" />
    </Face>
  );
}

function Turtle() {
  return (
    <Face>
      <ellipse cx="37" cy="52" rx="22" ry="18" fill="var(--kid-shell)" />
      <circle cx="58" cy="50" r="9" fill="var(--kid-frog)" />
      <circle cx="61" cy="47" r="2" fill="var(--kid-ink)" />
      <ellipse cx="18" cy="52" rx="7" ry="5" fill="var(--kid-frog)" />
      <ellipse cx="28" cy="70" rx="7" ry="5" fill="var(--kid-frog)" />
      <ellipse cx="46" cy="70" rx="7" ry="5" fill="var(--kid-frog)" />
      <path d="M26 46 L48 46 M37 40 L37 64 M28 58 L46 58" stroke="var(--kid-leaf)" strokeWidth="2.5" />
    </Face>
  );
}

function Flower() {
  return (
    <Face>
      {[0, 72, 144, 216, 288].map((d) => {
        const a = ((d - 90) * Math.PI) / 180;
        return (
          <ellipse
            key={d}
            cx={37 + Math.cos(a) * 16}
            cy={50 + Math.sin(a) * 16}
            rx="10"
            ry="14"
            transform={`rotate(${d} ${37 + Math.cos(a) * 16} ${50 + Math.sin(a) * 16})`}
            fill="var(--kid-petal)"
          />
        );
      })}
      <circle cx="37" cy="50" r="10" fill="var(--kid-sun)" />
    </Face>
  );
}

function Tree() {
  return (
    <Face>
      <polygon points="37,12 62,48 12,48" fill="var(--kid-tree)" />
      <polygon points="37,28 58,62 16,62" fill="var(--kid-leaf)" />
      <rect x="32" y="62" width="10" height="20" fill="var(--kid-dog)" />
    </Face>
  );
}

function Mushroom() {
  return (
    <Face>
      <path d="M12 52 C12 28 24 16 37 16 C50 16 62 28 62 52 Z" fill="var(--kid-cap)" />
      <circle cx="26" cy="36" r="5" fill="var(--color-tile-face)" />
      <circle cx="44" cy="30" r="4" fill="var(--color-tile-face)" />
      <circle cx="50" cy="44" r="4.5" fill="var(--color-tile-face)" />
      <rect x="26" y="50" width="22" height="28" rx="6" fill="var(--kid-cloud)" />
    </Face>
  );
}

function Balloon() {
  return (
    <Face>
      <ellipse cx="37" cy="40" rx="18" ry="24" fill="var(--kid-balloon)" />
      <polygon points="37,64 32,70 42,70" fill="var(--kid-balloon)" />
      <path d="M37 70 Q32 82 40 90" fill="none" stroke="var(--kid-ink)" strokeWidth="2.2" />
    </Face>
  );
}

function Gift() {
  return (
    <Face>
      <rect x="14" y="40" width="46" height="40" rx="3" fill="var(--kid-box)" />
      <rect x="14" y="28" width="46" height="14" fill="var(--kid-ribbon)" />
      <rect x="33" y="28" width="8" height="52" fill="var(--kid-ribbon)" />
      <path d="M37 28 C28 12 18 22 37 32 C56 22 46 12 37 28" fill="var(--kid-ribbon)" />
    </Face>
  );
}

function Boat() {
  return (
    <Face>
      <polygon points="37,16 37,62 18,62" fill="var(--color-tile-face)" />
      <polygon points="37,16 37,54 58,54" fill="var(--kid-sail)" />
      <path d="M12 70 L20 82 L54 82 L62 70 Z" fill="var(--kid-fish)" />
      <line x1="37" y1="16" x2="37" y2="70" stroke="var(--kid-ink)" strokeWidth="2.4" />
    </Face>
  );
}

function Car() {
  return (
    <Face>
      <rect x="10" y="46" width="54" height="22" rx="6" fill="var(--kid-car)" />
      <path d="M20 46 L28 30 L48 30 L58 46 Z" fill="var(--kid-car)" />
      <rect x="30" y="32" width="16" height="12" fill="var(--kid-moon)" />
      <circle cx="22" cy="70" r="8" fill="var(--kid-ink)" />
      <circle cx="52" cy="70" r="8" fill="var(--kid-ink)" />
      <circle cx="22" cy="70" r="3.5" fill="var(--kid-cloud)" />
      <circle cx="52" cy="70" r="3.5" fill="var(--kid-cloud)" />
    </Face>
  );
}

function Rocket() {
  return (
    <Face>
      <polygon points="37,10 52,36 22,36" fill="var(--kid-car)" />
      <rect x="24" y="36" width="26" height="34" rx="10" fill="var(--kid-rocket)" />
      <circle cx="37" cy="50" r="6" fill="var(--kid-moon)" />
      <polygon points="24,64 14,80 24,70" fill="var(--kid-car)" />
      <polygon points="50,64 60,80 50,70" fill="var(--kid-car)" />
      <polygon points="30,70 37,90 44,70" fill="var(--kid-sun)" />
    </Face>
  );
}

function IceCream() {
  return (
    <Face>
      <circle cx="37" cy="36" r="18" fill="var(--kid-scoop)" />
      <polygon points="22,48 52,48 37,88" fill="var(--kid-star)" />
      <circle cx="28" cy="28" r="3" fill="var(--color-tile-face)" opacity="0.6" />
    </Face>
  );
}

function Cupcake() {
  return (
    <Face>
      <path d="M18 50 C18 28 56 28 56 50 Z" fill="var(--kid-frost)" />
      <circle cx="37" cy="22" r="6" fill="var(--kid-heart)" />
      <path d="M20 50 L16 78 L58 78 L54 50 Z" fill="var(--kid-box)" />
      <path d="M22 60 H52 M20 68 H54" stroke="var(--color-tile-face)" strokeWidth="2" opacity="0.5" />
    </Face>
  );
}

function Rainbow() {
  return (
    <Face>
      <path d="M10 70 A27 27 0 0 1 64 70" fill="none" stroke="var(--kid-heart)" strokeWidth="7" />
      <path d="M16 70 A21 21 0 0 1 58 70" fill="none" stroke="var(--kid-sun)" strokeWidth="7" />
      <path d="M22 70 A15 15 0 0 1 52 70" fill="none" stroke="var(--kid-bird)" strokeWidth="7" />
      <circle cx="12" cy="72" r="5" fill="var(--kid-cloud)" />
      <circle cx="62" cy="72" r="5" fill="var(--kid-cloud)" />
    </Face>
  );
}

function Cloud() {
  return (
    <Face>
      <circle cx="26" cy="52" r="14" fill="var(--kid-cloud)" />
      <circle cx="48" cy="52" r="14" fill="var(--kid-cloud)" />
      <circle cx="37" cy="40" r="14" fill="var(--kid-cloud)" />
      <ellipse cx="37" cy="58" rx="24" ry="14" fill="var(--kid-cloud)" />
    </Face>
  );
}

function Ladybug() {
  return (
    <Face>
      <ellipse cx="37" cy="56" rx="22" ry="24" fill="var(--kid-bug)" />
      <circle cx="37" cy="28" r="10" fill="var(--kid-ink)" />
      <line x1="37" y1="32" x2="37" y2="80" stroke="var(--kid-ink)" strokeWidth="3" />
      <circle cx="26" cy="50" r="4.5" fill="var(--kid-ink)" />
      <circle cx="48" cy="50" r="4.5" fill="var(--kid-ink)" />
      <circle cx="28" cy="68" r="4" fill="var(--kid-ink)" />
      <circle cx="46" cy="68" r="4" fill="var(--kid-ink)" />
    </Face>
  );
}

function Penguin() {
  return (
    <Face>
      <ellipse cx="37" cy="56" rx="20" ry="28" fill="var(--kid-ink)" />
      <ellipse cx="37" cy="62" rx="13" ry="18" fill="var(--color-tile-face)" />
      <circle cx="37" cy="30" r="12" fill="var(--kid-ink)" />
      <circle cx="32" cy="28" r="2.4" fill="var(--color-tile-face)" />
      <circle cx="42" cy="28" r="2.4" fill="var(--color-tile-face)" />
      <polygon points="37,32 48,36 37,40" fill="var(--kid-fish)" />
      <ellipse cx="20" cy="58" rx="6" ry="10" fill="var(--kid-ink)" />
      <ellipse cx="54" cy="58" rx="6" ry="10" fill="var(--kid-ink)" />
    </Face>
  );
}

function Kite() {
  return (
    <Face>
      <polygon points="37,18 58,50 37,82 16,50" fill="var(--kid-bird)" />
      <line x1="37" y1="18" x2="37" y2="82" stroke="var(--color-tile-face)" strokeWidth="2" />
      <line x1="16" y1="50" x2="58" y2="50" stroke="var(--color-tile-face)" strokeWidth="2" />
    </Face>
  );
}

function Wave() {
  return (
    <Face>
      <path d="M8 58 C20 40 28 76 40 58 C52 40 60 76 68 52" fill="none" stroke="var(--kid-bird)" strokeWidth="8" strokeLinecap="round" />
    </Face>
  );
}

function Hill() {
  return (
    <Face>
      <polygon points="8,78 28,34 48,78" fill="var(--kid-tree)" />
      <polygon points="32,78 50,28 70,78" fill="var(--kid-leaf)" />
    </Face>
  );
}

function Compass() {
  return (
    <Face>
      <circle cx="37" cy="50" r="22" fill="none" stroke="var(--kid-ink)" strokeWidth="4" />
      <polygon points="37,24 42,50 37,48 32,50" fill="var(--kid-heart)" />
      <polygon points="37,76 32,50 37,52 42,50" fill="var(--kid-ink)" />
    </Face>
  );
}

function Spring() {
  return (
    <Face>
      <circle cx="37" cy="46" r="16" fill="var(--kid-leaf)" />
      <rect x="34" y="60" width="6" height="20" rx="2" fill="var(--kid-tree)" />
    </Face>
  );
}

function Summer() {
  return (
    <Face>
      <circle cx="37" cy="50" r="18" fill="var(--kid-sun)" />
    </Face>
  );
}

function Autumn() {
  return (
    <Face>
      <ellipse cx="37" cy="48" rx="16" ry="22" fill="var(--kid-fish)" />
      <line x1="37" y1="68" x2="44" y2="82" stroke="var(--kid-tree)" strokeWidth="4" strokeLinecap="round" />
    </Face>
  );
}

function Winter() {
  return (
    <Face>
      <circle cx="37" cy="50" r="16" fill="var(--kid-cloud)" />
      <circle cx="24" cy="54" r="10" fill="var(--kid-cloud)" />
      <circle cx="50" cy="54" r="10" fill="var(--kid-cloud)" />
    </Face>
  );
}

function Plum() {
  return (
    <Face>
      <circle cx="28" cy="42" r="10" fill="var(--kid-heart)" />
      <circle cx="46" cy="42" r="10" fill="var(--kid-heart)" />
      <circle cx="37" cy="56" r="10" fill="var(--kid-heart)" />
      <circle cx="37" cy="48" r="5" fill="var(--kid-sun)" />
    </Face>
  );
}

function Orchid() {
  return (
    <Face>
      <ellipse cx="37" cy="36" rx="8" ry="16" fill="var(--kid-moon)" />
      <ellipse cx="24" cy="52" rx="14" ry="8" fill="var(--kid-moon)" />
      <ellipse cx="50" cy="52" rx="14" ry="8" fill="var(--kid-moon)" />
      <circle cx="37" cy="52" r="6" fill="var(--kid-sun)" />
    </Face>
  );
}

function Daisy() {
  return (
    <Face>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => {
        const a = (d * Math.PI) / 180;
        return <ellipse key={d} cx={37 + Math.cos(a) * 14} cy={50 + Math.sin(a) * 14} rx="7" ry="10" transform={`rotate(${d} ${37 + Math.cos(a) * 14} ${50 + Math.sin(a) * 14})`} fill="var(--color-tile-face)" stroke="var(--kid-sun)" strokeWidth="2" />;
      })}
      <circle cx="37" cy="50" r="8" fill="var(--kid-sun)" />
    </Face>
  );
}

function Reed() {
  return (
    <Face>
      <rect x="34" y="22" width="6" height="58" rx="3" fill="var(--kid-tree)" />
      <ellipse cx="46" cy="32" rx="12" ry="6" fill="var(--kid-leaf)" />
      <ellipse cx="48" cy="48" rx="12" ry="6" fill="var(--kid-leaf)" />
    </Face>
  );
}

const FACES = [
  Sun,
  Moon,
  Star,
  Heart,
  Apple,
  Banana,
  Strawberry,
  Cherries,
  Fish,
  Cat,
  Dog,
  Bird,
  Butterfly,
  Bee,
  Frog,
  Turtle,
  Flower,
  Tree,
  Mushroom,
  Balloon,
  Gift,
  Boat,
  Car,
  Rocket,
  IceCream,
  Cupcake,
  Rainbow,
  Cloud,
  Ladybug,
  Penguin,
  Kite,
  Wave,
  Hill,
  Compass,
  Spring,
  Summer,
  Autumn,
  Winter,
  Plum,
  Orchid,
  Daisy,
  Reed,
];

export function KidFace({ id }: { id: number }) {
  const Draw = FACES[id] ?? Sun;
  return <Draw />;
}

export function kidName(id: number): string {
  return KID_NAMES[id] ?? "Tile";
}
