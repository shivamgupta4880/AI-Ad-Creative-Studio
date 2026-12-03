import type { ComponentType, SVGProps } from "react";
import {
  Check,
  ChevronRight,
  ChevronsLeftRight,
  CirclePlay,
  Menu,
  Plus,
  Sparkles,
  X,
  type LucideProps,
} from "lucide-react";

type P = SVGProps<SVGSVGElement>;

/**
 * UI icons are Lucide line icons at a 1.5 px stroke. The wrappers keep one
 * default size per icon and hide them from screen readers (labels live on
 * the buttons). Brand marks below stay as custom SVG: Lucide has none.
 */
const line = (Icon: ComponentType<LucideProps>, size: number) =>
  function LineIcon(p: LucideProps) {
    return <Icon size={size} strokeWidth={1.5} absoluteStrokeWidth={false} aria-hidden {...p} />;
  };

export const PlayIcon = line(CirclePlay, 18);
export const SparkIcon = line(Sparkles, 18);
export const CheckIcon = line(Check, 18);
export const MenuIcon = line(Menu, 22);
export const CloseIcon = line(X, 22);
export const PlusIcon = line(Plus, 20);
export const ChevronIcon = line(ChevronRight, 20);
export const GripIcon = line(ChevronsLeftRight, 18);

export function SocialIcon({ name, ...p }: P & { name: string }) {
  const common = { viewBox: "0 0 24 24", width: 18, height: 18, "aria-hidden": true as const, ...p };
  switch (name) {
    case "instagram":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth={1.5}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common} fill="currentColor">
          <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.7V21h-4z" />
        </svg>
      );
    case "youtube":
      return (
        <svg {...common} fill="currentColor">
          <path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z" />
        </svg>
      );
    case "x":
      return (
        <svg {...common} fill="currentColor">
          <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78zm-1.08 16.2h1.7L7.4 4.7H5.58z" />
        </svg>
      );
    default:
      return null;
  }
}
