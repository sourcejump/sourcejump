// A ring split into slices, each a link to what it counts: the chosen slice grows and the others dim. The Maps
// page's tiers (TierSpread) and a profile's personal bests by style draw with it, so both move alike.
import type { CSSProperties, MouseEvent } from "react";
import { classNames } from "./classNames";
import { Link } from "./Link";

/** The ring's radius and width, in the SVG's 100-unit box. */
const RADIUS = 40;
const WIDTH = 16;
/** Space between slices, in hundredths of the ring. */
const GAP = 0.6;

export type DonutSlice = {
  key: string;
  value: number;
  /** A CSS color, such as `var(--color-series-1)`. */
  color: string;
  /** What the slice is, for its link's name and hint. */
  label: string;
  href: string;
  /** For a page that changes its view in place: call `preventDefault` to stay. */
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
};

export function Donut({
  slices,
  rest = 0,
  selected,
  highlighted,
  label,
  value,
  caption,
}: {
  /** Slices with no value draw nothing. */
  slices: DonutSlice[];
  /** A part that isn't a link, drawn at the ring's end in a neutral color (maps without a tier). */
  rest?: number;
  /** The chosen slice's key; the others dim. */
  selected?: string;
  /** A slice to grow as if hovered, while its row in a legend beside the ring is. */
  highlighted?: string;
  /** The chart's name for screen readers. */
  label: string;
  /** The middle: a short figure, and a line under it. */
  value: string;
  caption?: string;
}) {
  const total = slices.reduce((sum, slice) => sum + slice.value, rest);
  // Each slice is a stroked arc: as long as its share, starting where the last one ended. A stroke rather than
  // a filled wedge, so it grows its width on hover. An arc of its own rather than a dash along a full circle:
  // browsers cut dashes at slanted angles, which showed as skewed gaps between slices.
  const share = (value: number) => (total > 0 ? (value / total) * 100 : 0);
  const placed = slices.map((slice, index) => ({
    ...slice,
    start: share(
      slices.slice(0, index).reduce((sum, before) => sum + before.value, 0),
    ),
    length: share(slice.value),
  }));
  const restStart = share(total - rest);

  return (
    <svg
      viewBox="0 0 100 100"
      className="size-36 shrink-0 -rotate-90 overflow-visible"
      role="img"
      aria-label={label}
    >
      {total === 0 && (
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth={WIDTH}
          className="stroke-surface-raised"
        />
      )}
      {rest > 0 && (
        <path
          d={arc(restStart, Math.max((rest / total) * 100 - GAP, 0))}
          fill="none"
          strokeWidth={WIDTH}
          className="stroke-surface-raised"
        />
      )}
      {placed.map(
        (slice) =>
          slice.value > 0 && (
            <Link
              key={slice.key}
              href={slice.href}
              scroll={false}
              onClick={slice.onClick}
              aria-label={slice.label}
            >
              <title>{slice.label}</title>
              <path
                // Very small parts still show as a sliver rather than vanishing into the gap. A lone slice
                // fills the ring with no gap.
                d={arc(
                  slice.start,
                  slice.length >= 100 ? 100 : Math.max(slice.length - GAP, 0.3),
                )}
                fill="none"
                strokeWidth={WIDTH}
                style={{ "--slice": slice.color } as CSSProperties}
                className={classNames(
                  // A grown slice pops outward only: scaled from the middle, with a width that keeps its inner
                  // edge on the ring's (1.04 × (40 − 18.5 / 2) = 32), so the hole stays round.
                  "[transform-origin:50px_50px] stroke-(--slice) transition-[opacity,stroke-width,scale] duration-(--duration-base) [transform-box:view-box] hover:scale-104 hover:stroke-[18.5]",
                  selected != null && selected !== slice.key && "opacity-25",
                  (selected === slice.key || highlighted === slice.key) &&
                    "scale-104 stroke-[18.5]",
                )}
              />
            </Link>
          ),
      )}
      {/* Counter-rotated, so the middle reads upright inside the turned ring. */}
      <g className="[transform-origin:50px_50px] rotate-90">
        <text
          x="50"
          y={caption ? 48 : 54}
          textAnchor="middle"
          className="fill-text text-[13px] font-bold tabular-nums"
        >
          {value}
        </text>
        {caption && (
          <text
            x="50"
            y="61"
            textAnchor="middle"
            className="fill-text-muted text-[8px] tabular-nums"
          >
            {caption}
          </text>
        )}
      </g>
    </svg>
  );
}

/** An arc along the ring from `start` for `length`, both in hundredths of the ring. A whole ring is two halves,
 * as one arc can't end where it starts. */
function arc(start: number, length: number): string {
  const point = (at: number) => {
    const angle = (at / 100) * 2 * Math.PI;
    return `${50 + RADIUS * Math.cos(angle)} ${50 + RADIUS * Math.sin(angle)}`;
  };
  if (length >= 100) {
    return `M ${point(start)} A ${RADIUS} ${RADIUS} 0 1 1 ${point(start + 50)} A ${RADIUS} ${RADIUS} 0 1 1 ${point(start)}`;
  }
  const largeArc = length > 50 ? 1 : 0;
  return `M ${point(start)} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${point(start + length)}`;
}
