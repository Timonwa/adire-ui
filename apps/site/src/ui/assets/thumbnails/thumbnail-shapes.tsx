import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/* Every drawing is on this canvas; the card scales it to fit, keeping strokes at 1px. */
export const CANVAS = { width: 240, height: 120 } as const;

interface RectShape {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  className?: string;
}

/** A filled bar: a line of text, a track, a band. Rounded fully unless r says otherwise. */
export function Bar({
  x,
  y,
  w,
  h = 4,
  r,
  className,
}: Omit<RectShape, "h"> & { h?: number }) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={r ?? h / 2}
      className={className ?? "fill-border-strong"}
    />
  );
}

/** An outlined surface: a panel, a field, a button. */
export function Box({ x, y, w, h, r = 6, className }: RectShape) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={r}
      vectorEffect="non-scaling-stroke"
      className={className ?? "fill-surface-raised stroke-border"}
    />
  );
}

export function Dot({
  cx,
  cy,
  r,
  className,
}: {
  cx: number;
  cy: number;
  r: number;
  className?: string;
}) {
  return (
    <circle
      cx={cx}
      cy={cy}
      r={r}
      vectorEffect="non-scaling-stroke"
      className={className ?? "fill-border-strong"}
    />
  );
}

/** A stroked icon path: a check, a chevron, a cross. */
export function Glyph({
  d,
  width = 1.75,
  className,
}: {
  d: string;
  width?: number;
  className?: string;
}) {
  return (
    <path
      d={d}
      fill="none"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? "stroke-muted"}
    />
  );
}

export const check = (x: number, y: number) => `M${x - 4} ${y} l3 3 l5 -6`;
export const chevronDown = (x: number, y: number) =>
  `M${x - 3} ${y - 1.5} l3 3 l3 -3`;
export const chevronRight = (x: number, y: number) =>
  `M${x - 1.5} ${y - 3} l3 3 l-3 3`;
export const chevronLeft = (x: number, y: number) =>
  `M${x + 1.5} ${y - 3} l-3 3 l3 3`;
export const cross = (x: number, y: number, size = 3) =>
  `M${x - size} ${y - size} l${size * 2} ${size * 2} M${x + size} ${y - size} l${-size * 2} ${size * 2}`;

/** A page in a frame, its contents clipped to the rounded corners: the backdrop of overlays. */
export function Frame({
  x,
  y,
  w,
  h,
  r = 8,
  children,
}: RectShape & { children?: ReactNode }) {
  const id = useId();
  return (
    <>
      <clipPath id={id}>
        <rect x={x} y={y} width={w} height={h} rx={r} />
      </clipPath>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={r}
        className="fill-surface-raised"
      />
      <g clipPath={`url(#${id})`}>{children}</g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={r}
        fill="none"
        vectorEffect="non-scaling-stroke"
        className="stroke-border"
      />
    </>
  );
}

/** A field's label and outlined box: the start of every field drawing. */
export function FieldBox({ y = 44, w = 96 }: { y?: number; w?: number }) {
  const x = 120 - w / 2;
  return (
    <>
      <Bar x={x} y={y - 10} w={32} className="fill-muted" />
      <Box
        x={x}
        y={y}
        w={w}
        h={28}
        className="fill-surface-raised stroke-border-strong"
      />
    </>
  );
}

/** A few lines of page text, for behind an overlay or inside a panel. */
export function Lines({
  x,
  y,
  widths,
  gap = 10,
  className,
}: {
  x: number;
  y: number;
  widths: number[];
  gap?: number;
  className?: string;
}) {
  return (
    <>
      {widths.map((w, index) => (
        <Bar
          key={index}
          x={x}
          y={y + index * gap}
          w={w}
          className={className}
        />
      ))}
    </>
  );
}

/* A page with a scrim over it, the backdrop every modal overlay draws on. */
export function ScrimmedPage({ children }: { children: ReactNode }) {
  return (
    <Frame x={40} y={12} w={160} h={96}>
      <Lines x={54} y={26} widths={[56, 110, 92, 120, 80, 100]} gap={12} />
      <rect x={40} y={12} width={160} height={96} className="fill-overlay" />
      {children}
    </Frame>
  );
}

/** The drawing's svg: decorative, since the card's link names the component. */
export function Canvas({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`}
      aria-hidden="true"
      focusable="false"
      className={cn("size-full", className)}
    >
      {children}
    </svg>
  );
}
