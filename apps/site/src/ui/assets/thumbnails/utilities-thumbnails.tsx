import type { ReactNode } from "react";
import {
  Bar,
  Box,
  Dot,
  Glyph,
  Lines,
  ScrimmedPage,
  cross,
} from "./thumbnail-shapes";

/* Code-like text inside a drawing, where a shape alone can't say it. */
function Code({
  x,
  y,
  children,
  className,
}: {
  x: number;
  y: number;
  children: string;
  className?: string;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={10}
      className={className ?? "fill-text font-mono"}
    >
      {children}
    </text>
  );
}

/** One drawing per utility, by its page's slug: what it does at a glance. */
export const UTILITIES_THUMBNAILS: Record<string, ReactNode> = {
  cn: (
    <>
      <Box x={32} y={48} w={44} h={24} r={6} />
      <Code x={54} y={64}>
        px-2
      </Code>
      <Glyph d="M88 60 h8 M92 56 v8" width={1.5} />
      <Box x={108} y={48} w={44} h={24} r={6} />
      <Code x={130} y={64}>
        px-4
      </Code>
      <Glyph d="M160 60 h12 M168 56 l4 4 l-4 4" width={1.5} />
      <Box
        x={180}
        y={48}
        w={44}
        h={24}
        r={6}
        className="fill-accent-soft stroke-accent"
      />
      <Code x={202} y={64} className="fill-accent-text font-mono">
        px-4
      </Code>
    </>
  ),
  scales: (
    <>
      {[12, 16, 20, 24, 28, 32].map((size, index) => {
        const x = 54 + [0, 18, 40, 66, 96, 130][index]!;
        return (
          <g key={size}>
            <Box
              x={x}
              y={78 - size}
              w={size}
              h={size}
              r={4}
              className={
                index === 2
                  ? "fill-accent stroke-accent"
                  : "fill-accent-soft stroke-accent/40"
              }
            />
            <Code x={x + size / 2} y={94} className="fill-muted font-mono">
              {["xs", "sm", "md", "lg", "xl", "2xl"][index]!}
            </Code>
          </g>
        );
      })}
    </>
  ),
  number: (
    <>
      <text
        x={120}
        y={54}
        textAnchor="middle"
        fontSize={22}
        className="fill-heading font-mono"
      >
        12,500.00
      </text>
      <Bar x={64} y={76} w={112} h={4} className="fill-border" />
      <Bar x={64} y={72} w={2} h={12} r={1} className="fill-border-strong" />
      <Bar x={174} y={72} w={2} h={12} r={1} className="fill-border-strong" />
      <Dot cx={132} cy={78} r={6} className="fill-accent" />
    </>
  ),
  refs: (
    <>
      <Dot cx={64} cy={38} r={8} className="fill-accent" />
      <Dot cx={64} cy={82} r={8} className="fill-secondary" />
      <Glyph d="M72 38 C108 38 112 60 140 60" className="stroke-accent" />
      <Glyph d="M72 82 C108 82 112 60 140 60" className="stroke-secondary" />
      <Box x={140} y={46} w={56} h={28} r={6} />
      <Bar x={152} y={58} w={32} className="fill-heading" />
    </>
  ),
  "use-list-controls": (
    <>
      <Box
        x={44}
        y={16}
        w={104}
        h={20}
        r={10}
        className="fill-surface-raised stroke-border-strong"
      />
      <circle
        cx={56}
        cy={25.5}
        r={3.5}
        fill="none"
        strokeWidth={1.25}
        className="stroke-muted"
      />
      <Glyph d="M58.5 28 l2.5 2.5" width={1.25} />
      <Bar x={66} y={24} w={40} />
      <Box x={154} y={16} w={20} h={20} r={6} />
      <Glyph d="M159 22 h10 M159 26 h10 M159 30 h10" width={1.25} />
      <Box x={178} y={16} w={20} h={20} r={6} />
      <Glyph d="M184 24 l4 -4 l4 4 M184 28 l4 4 l4 -4" width={1.25} />
      {[44, 92].map((x) => (
        <g key={x}>
          <Box x={x} y={44} w={44} h={16} r={8} className="fill-neutral-soft" />
          <Bar x={x + 8} y={50} w={20} className="fill-muted" />
          <Glyph d={cross(x + 35, 52, 2)} width={1.25} />
        </g>
      ))}
      {[70, 86, 102].map((y) => (
        <g key={y}>
          <Bar x={44} y={y} w={60} />
          <Bar x={156} y={y} w={40} />
          <Bar x={44} y={y + 9} w={154} h={1} r={0} className="fill-border" />
        </g>
      ))}
    </>
  ),
  "use-anchored-panel": (
    <>
      <Box
        x={64}
        y={14}
        w={48}
        h={20}
        r={6}
        className="fill-accent-soft stroke-accent"
      />
      <Bar x={74} y={22} w={28} className="fill-accent" />
      <Glyph
        d="M88 36 v8"
        width={1.25}
        className="stroke-accent [stroke-dasharray:2_2]"
      />
      <Box x={64} y={46} w={100} h={60} r={8} />
      <Bar x={74} y={56} w={44} h={5} className="fill-heading" />
      <Lines x={74} y={70} widths={[80, 64, 72]} gap={10} />
      <Glyph
        d="M184 44 v48 M180 48 l4 -4 l4 4 M180 88 l4 4 l4 -4"
        width={1.25}
        className="stroke-subtle"
      />
    </>
  ),
  "use-dismiss": (
    <>
      <Box x={48} y={18} w={96} h={68} r={8} />
      <Bar x={58} y={28} w={44} h={5} className="fill-heading" />
      <Lines x={58} y={42} widths={[76, 60, 68, 52]} gap={10} />
      <Dot
        cx={178}
        cy={78}
        r={14}
        className="fill-accent/10 stroke-accent/40"
      />
      <Dot cx={178} cy={78} r={6} className="fill-accent/20 stroke-accent" />
      <path
        d="M178 78 l0 16 l4 -4 l3 7 l3 -1.5 l-3 -7 l5.5 -0.5 z"
        vectorEffect="non-scaling-stroke"
        className="fill-heading stroke-surface-raised"
      />
    </>
  ),
  "use-escape-key": (
    <>
      <Box
        x={88}
        y={38}
        w={64}
        h={46}
        r={9}
        className="fill-border-strong stroke-border-strong"
      />
      <Box x={88} y={34} w={64} h={46} r={9} />
      <Code x={120} y={62} className="fill-heading font-mono">
        esc
      </Code>
    </>
  ),
  "use-return-focus": (
    <>
      <rect
        x={136}
        y={16}
        width={72}
        height={52}
        rx={8}
        fill="none"
        vectorEffect="non-scaling-stroke"
        className="stroke-border-strong [stroke-dasharray:4_3]"
      />
      <Lines
        x={146}
        y={28}
        widths={[44, 52, 36]}
        gap={10}
        className="fill-border"
      />
      <Box
        x={44}
        y={66}
        w={72}
        h={34}
        r={10}
        className="fill-none stroke-border-focus"
      />
      <Box x={48} y={70} w={64} h={26} r={7} />
      <Bar x={62} y={81} w={36} className="fill-muted" />
      <Glyph d="M172 72 C172 96 148 90 124 84" className="stroke-accent" />
      <Glyph d="M129 79 l-5 5 l6 3" className="stroke-accent" />
    </>
  ),
  "use-modal-dialog": (
    <ScrimmedPage>
      <Box x={72} y={26} w={96} h={68} r={8} />
      <Code x={120} y={42} className="fill-muted font-mono">
        {"<dialog>"}
      </Code>
      <Lines x={84} y={52} widths={[72, 56]} gap={9} />
      <Box
        x={110}
        y={72}
        w={50}
        h={16}
        r={5}
        className="fill-none stroke-border-focus"
      />
      <Bar x={113} y={75} w={44} h={10} r={3} className="fill-accent" />
      <Bar x={82} y={75} w={24} h={10} r={3} className="fill-neutral-soft" />
    </ScrimmedPage>
  ),
};
