import type { ReactNode } from "react";
import {
  Bar,
  Box,
  Dot,
  Frame,
  Glyph,
  Lines,
  check,
  chevronDown,
  cross,
} from "./thumbnail-shapes";

/** One drawing per component in base, by registry name: what it is at a glance, not a screenshot. */
export const BASE_THUMBNAILS: Record<string, ReactNode> = {
  avatar: (
    <>
      <Dot cx={92} cy={60} r={22} className="fill-accent-soft" />
      <Dot cx={92} cy={54} r={8} className="fill-accent" />
      <path d="M78 76a14 12 0 0 1 28 0z" className="fill-accent" />
      <Dot cx={148} cy={60} r={22} className="fill-neutral-soft" />
      <Bar x={136} y={57} w={10} h={6} className="fill-muted" />
      <Bar x={150} y={57} w={10} h={6} className="fill-muted" />
    </>
  ),
  badge: (
    <>
      <Bar x={52} y={50} w={40} h={20} className="fill-accent-soft" />
      <Bar x={62} y={58} w={20} className="fill-accent" />
      <Bar x={100} y={50} w={40} h={20} className="fill-success-soft" />
      <Bar x={110} y={58} w={20} className="fill-success" />
      <Bar x={148} y={50} w={40} h={20} className="fill-warning-soft" />
      <Bar x={158} y={58} w={20} className="fill-warning" />
    </>
  ),
  "bullet-list": (
    <>
      {[40, 58, 76].map((y, index) => (
        <g key={y}>
          <Dot cx={82} cy={y + 2} r={3} className="fill-accent" />
          <Bar x={92} y={y} w={[72, 56, 64][index] ?? 60} />
        </g>
      ))}
    </>
  ),
  button: (
    <>
      <Box x={58} y={46} w={60} h={28} r={8} className="fill-accent" />
      <Bar x={72} y={58} w={32} className="fill-on-accent" />
      <Box
        x={124}
        y={46}
        w={60}
        h={28}
        r={8}
        className="fill-surface-raised stroke-border-strong"
      />
      <Bar x={138} y={58} w={32} className="fill-muted" />
    </>
  ),
  checkbox: (
    <>
      <Box x={76} y={36} w={16} h={16} r={4} className="fill-accent" />
      <Glyph d={check(84, 44)} className="stroke-on-accent" />
      <Bar x={100} y={42} w={64} />
      <Box
        x={76}
        y={68}
        w={16}
        h={16}
        r={4}
        className="fill-surface-raised stroke-border-strong"
      />
      <Bar x={100} y={74} w={48} />
    </>
  ),
  chip: (
    <>
      <Box
        x={56}
        y={48}
        w={40}
        h={24}
        r={12}
        className="fill-accent-soft stroke-accent"
      />
      <Bar x={68} y={58} w={16} className="fill-accent" />
      <Box x={100} y={48} w={40} h={24} r={12} />
      <Bar x={112} y={58} w={16} />
      <Box x={144} y={48} w={40} h={24} r={12} />
      <Bar x={156} y={58} w={16} />
    </>
  ),
  "dual-toggle": (
    <>
      <Bar x={64} y={58} w={22} className="fill-muted" />
      <Bar x={96} y={48} w={48} h={24} className="fill-accent" />
      <Dot cx={132} cy={60} r={9} className="fill-on-accent" />
      <Bar x={154} y={58} w={22} />
    </>
  ),
  "external-link": (
    <>
      <Bar x={82} y={56} w={60} className="fill-link" />
      <Bar x={82} y={64} w={60} h={1.5} className="fill-link" />
      <Glyph d="M150 66 L160 56 M153 56 H160 V63" className="stroke-link" />
    </>
  ),
  gradient: <GradientDrawing />,
  "icon-badge": (
    <>
      <Box x={100} y={40} w={40} h={40} r={10} className="fill-accent-soft" />
      <path
        d="M120 49 L123 57 L131 60 L123 63 L120 71 L117 63 L109 60 L117 57 Z"
        className="fill-accent"
      />
    </>
  ),
  "icon-button": (
    <>
      <Box x={70} y={44} w={32} h={32} r={8} />
      <Glyph d={cross(86, 60, 4)} />
      <Box x={104} y={44} w={32} h={32} r={8} className="fill-neutral-soft" />
      <Glyph d="M120 54 v12 M114 60 h12" />
      <Box x={138} y={44} w={32} h={32} r={8} />
      <Glyph d={chevronDown(154, 60)} />
    </>
  ),
  image: (
    <Frame x={64} y={22} w={112} h={76} r={10}>
      <rect
        x={64}
        y={22}
        width={112}
        height={76}
        className="fill-accent-soft"
      />
      <path
        d="M64 98 L100 62 L124 86 L140 72 L176 98 Z"
        className="fill-accent"
      />
      <Dot cx={150} cy={44} r={8} className="fill-surface-raised" />
    </Frame>
  ),
  input: (
    <>
      <Bar x={72} y={34} w={32} className="fill-muted" />
      <Box
        x={72}
        y={44}
        w={96}
        h={28}
        className="fill-surface-raised stroke-border-strong"
      />
      <Bar x={82} y={56} w={44} />
      <Bar x={72} y={80} w={56} h={3} className="fill-border" />
    </>
  ),
  label: (
    <>
      <Bar x={72} y={40} w={44} h={6} className="fill-heading" />
      <Dot cx={122} cy={43} r={2} className="fill-danger" />
      <Box
        x={72}
        y={54}
        w={96}
        h={28}
        className="fill-transparent stroke-border"
      />
    </>
  ),
  link: (
    <>
      <Bar x={88} y={56} w={64} className="fill-link" />
      <Bar x={88} y={64} w={64} h={1.5} className="fill-link" />
    </>
  ),
  "native-select": (
    <>
      <Bar x={72} y={34} w={32} className="fill-muted" />
      <Box
        x={72}
        y={44}
        w={96}
        h={28}
        className="fill-surface-raised stroke-border-strong"
      />
      <Bar x={82} y={56} w={40} className="fill-muted" />
      <Glyph d={chevronDown(156, 58)} />
    </>
  ),
  overlay: (
    <Frame x={48} y={16} w={144} h={88}>
      <Lines x={62} y={30} widths={[60, 100, 84, 96, 70]} gap={12} />
      <rect x={48} y={16} width={144} height={88} className="fill-overlay" />
    </Frame>
  ),
  "progress-bar": (
    <>
      <Bar x={60} y={42} w={40} className="fill-muted" />
      <Bar x={164} y={42} w={16} />
      <Bar x={60} y={56} w={120} h={8} className="fill-border" />
      <Bar x={60} y={56} w={76} h={8} className="fill-accent" />
    </>
  ),
  radio: (
    <>
      <Dot
        cx={84}
        cy={44}
        r={8}
        className="fill-surface-raised stroke-accent"
      />
      <Dot cx={84} cy={44} r={4} className="fill-accent" />
      <Bar x={100} y={42} w={56} />
      <Dot
        cx={84}
        cy={76}
        r={8}
        className="fill-surface-raised stroke-border-strong"
      />
      <Bar x={100} y={74} w={44} />
    </>
  ),
  separator: (
    <>
      <Bar x={60} y={36} w={84} />
      <Bar x={60} y={59.5} w={46} h={1} className="fill-border" />
      <Bar x={110} y={58} w={20} className="fill-muted" />
      <Bar x={134} y={59.5} w={46} h={1} className="fill-border" />
      <Bar x={60} y={80} w={64} />
    </>
  ),
  skeleton: (
    <>
      <Dot cx={82} cy={60} r={16} className="fill-border" />
      <Bar x={106} y={48} w={76} h={8} className="fill-border" />
      <Bar x={106} y={64} w={52} h={8} className="fill-border" />
    </>
  ),
  spinner: (
    <>
      <circle
        cx={120}
        cy={60}
        r={16}
        fill="none"
        strokeWidth={4}
        className="stroke-border"
      />
      <Glyph
        d="M120 44 a16 16 0 0 1 16 16"
        width={4}
        className="stroke-accent"
      />
    </>
  ),
  "swatch-picker": (
    <>
      <Dot cx={70} cy={60} r={13} className="fill-none stroke-heading" />
      {[
        "fill-accent",
        "fill-secondary",
        "fill-success",
        "fill-warning",
        "fill-danger",
        "fill-info",
      ].map((fill, index) => (
        <Dot key={fill} cx={70 + index * 20} cy={60} r={9} className={fill} />
      ))}
    </>
  ),
  switch: (
    <>
      <Bar x={76} y={34} w={36} h={20} className="fill-accent" />
      <Dot cx={102} cy={44} r={7.5} className="fill-on-accent" />
      <Bar x={122} y={42} w={44} />
      <Bar x={76} y={66} w={36} h={20} className="fill-border-strong" />
      <Dot cx={86} cy={76} r={7.5} className="fill-surface-raised" />
      <Bar x={122} y={74} w={36} />
    </>
  ),
  tag: (
    <>
      <Box x={66} y={48} w={52} h={24} r={6} className="fill-neutral-soft" />
      <Bar x={76} y={58} w={22} className="fill-muted" />
      <Glyph d={cross(108, 60, 2.5)} width={1.5} />
      <Box x={124} y={48} w={52} h={24} r={6} className="fill-neutral-soft" />
      <Bar x={134} y={58} w={22} className="fill-muted" />
      <Glyph d={cross(166, 60, 2.5)} width={1.5} />
    </>
  ),
  textarea: (
    <>
      <Bar x={72} y={26} w={36} className="fill-muted" />
      <Box
        x={72}
        y={36}
        w={96}
        h={58}
        className="fill-surface-raised stroke-border-strong"
      />
      <Lines x={82} y={46} widths={[72, 60, 40]} />
      <Glyph
        d="M156 88 l6 -6 M160 88 l2 -2"
        width={1.25}
        className="stroke-border-strong"
      />
    </>
  ),
};

function GradientDrawing() {
  return (
    <>
      <defs>
        <linearGradient id="thumbnail-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--accent-soft)" }} />
          <stop offset="1" style={{ stopColor: "var(--accent)" }} />
        </linearGradient>
      </defs>
      <rect
        x={64}
        y={22}
        width={112}
        height={76}
        rx={10}
        fill="url(#thumbnail-gradient)"
      />
    </>
  );
}
