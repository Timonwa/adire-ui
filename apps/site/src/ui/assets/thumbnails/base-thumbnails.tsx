import type { ReactNode } from "react";
import {
  Bar,
  Box,
  Dot,
  FieldBox,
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
  "avatar-group": (
    <>
      {["fill-accent", "fill-secondary", "fill-success", "fill-warning"].map(
        (fill, index) => (
          <Dot
            key={fill}
            cx={84 + index * 20}
            cy={60}
            r={14}
            className={`${fill} stroke-surface-raised`}
          />
        ),
      )}
      <Dot
        cx={164}
        cy={60}
        r={14}
        className="fill-neutral-soft stroke-surface-raised"
      />
      <Bar x={157} y={58} w={14} className="fill-muted" />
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
  list: (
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
  "choice-switch": (
    <>
      <Bar x={64} y={58} w={22} className="fill-muted" />
      <Bar x={96} y={48} w={48} h={24} className="fill-accent" />
      <Dot cx={132} cy={60} r={9} className="fill-on-accent" />
      <Bar x={154} y={58} w={22} />
    </>
  ),
  "icon-tile": (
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
  blockquote: (
    <>
      <Bar x={62} y={34} w={4} h={52} r={2} className="fill-accent" />
      <Lines
        x={78}
        y={38}
        widths={[96, 84, 64]}
        gap={12}
        className="fill-heading"
      />
      <Bar x={78} y={80} w={40} className="fill-subtle" />
    </>
  ),
  "button-group": (
    <>
      <Box
        x={60}
        y={46}
        w={120}
        h={28}
        r={8}
        className="fill-surface-raised stroke-border-strong"
      />
      <Bar x={100} y={46} w={1} h={28} r={0} className="fill-border-strong" />
      <Bar x={140} y={46} w={1} h={28} r={0} className="fill-border-strong" />
      {[70, 110, 150].map((x) => (
        <Bar key={x} x={x} y={58} w={20} className="fill-muted" />
      ))}
    </>
  ),
  "checkbox-group": (
    <>
      <Bar x={76} y={20} w={56} h={5} className="fill-heading" />
      {[36, 58, 80].map((y, index) => (
        <g key={y}>
          <Box
            x={76}
            y={y}
            w={14}
            h={14}
            r={4}
            className={
              index < 2
                ? "fill-accent stroke-accent"
                : "fill-surface-raised stroke-border-strong"
            }
          />
          {index < 2 && (
            <Glyph d={check(83, y + 7)} className="stroke-on-accent" />
          )}
          <Bar x={98} y={y + 5} w={[60, 44, 52][index] ?? 52} />
        </g>
      ))}
    </>
  ),
  "chip-group": (
    <>
      {[
        { x: 52, y: 34, w: 44, on: true },
        { x: 100, y: 34, w: 36, on: false },
        { x: 140, y: 34, w: 48, on: true },
        { x: 62, y: 64, w: 50, on: false },
        { x: 116, y: 64, w: 40, on: false },
      ].map(({ x, y, w, on }) => (
        <g key={`${x}-${y}`}>
          <Box
            x={x}
            y={y}
            w={w}
            h={22}
            r={11}
            className={on ? "fill-accent-soft stroke-accent" : undefined}
          />
          <Bar
            x={x + 11}
            y={y + 9}
            w={w - 22}
            className={on ? "fill-accent" : undefined}
          />
        </g>
      ))}
    </>
  ),
  "choice-card": (
    <>
      <Box
        x={42}
        y={34}
        w={74}
        h={52}
        r={8}
        className="fill-accent-soft stroke-accent"
      />
      <Bar x={52} y={46} w={30} h={5} className="fill-heading" />
      <Lines x={52} y={60} widths={[44, 32]} gap={9} />
      <Dot
        cx={104}
        cy={48}
        r={5}
        className="fill-surface-raised stroke-accent"
      />
      <Dot cx={104} cy={48} r={2.5} className="fill-accent" />
      <Box x={124} y={34} w={74} h={52} r={8} />
      <Bar x={134} y={46} w={26} h={5} className="fill-heading" />
      <Lines x={134} y={60} widths={[40, 46]} gap={9} />
      <Dot
        cx={186}
        cy={48}
        r={5}
        className="fill-surface-raised stroke-border-strong"
      />
    </>
  ),
  "close-button": (
    <>
      <Box x={102} y={42} w={36} h={36} r={9} className="fill-neutral-soft" />
      <Glyph d={cross(120, 60, 5)} width={2} className="stroke-heading" />
    </>
  ),
  code: (
    <>
      <Bar x={50} y={58} w={34} />
      <Box
        x={90}
        y={48}
        w={60}
        h={24}
        r={6}
        className="fill-surface-raised stroke-border-strong"
      />
      <text
        x={120}
        y={64}
        textAnchor="middle"
        fontSize={11}
        className="fill-heading font-mono"
      >
        {"<Card>"}
      </text>
      <Bar x={156} y={58} w={34} />
    </>
  ),
  collapsible: (
    <>
      <Bar x={70} y={28} w={52} h={5} className="fill-heading" />
      <Glyph d="M131 32 l3 -3 l3 3" className="stroke-heading" />
      <Lines x={70} y={48} widths={[100, 88, 96, 60]} gap={12} />
    </>
  ),
  "color-input": (
    <>
      <FieldBox />
      <Box x={78} y={50} w={84} h={16} r={4} className="fill-accent" />
      <Bar x={72} y={80} w={56} h={3} className="fill-border" />
    </>
  ),
  "copy-button": (
    <>
      <Box
        x={100}
        y={40}
        w={40}
        h={40}
        r={10}
        className="fill-surface-raised stroke-border-strong"
      />
      <Glyph d="M111 66 v-13 a2 2 0 0 1 2 -2 h11" className="stroke-muted" />
      <Box
        x={116}
        y={56}
        w={14}
        h={14}
        r={3}
        className="fill-accent-soft stroke-accent"
      />
    </>
  ),
  "date-input": (
    <>
      <FieldBox />
      <Bar x={82} y={56} w={12} className="fill-muted" />
      <Glyph d="M98 62 l3 -8" width={1.25} />
      <Bar x={105} y={56} w={12} className="fill-muted" />
      <Glyph d="M121 62 l3 -8" width={1.25} />
      <Bar x={128} y={56} w={14} className="fill-muted" />
      <Glyph
        d="M151 54 h10 v9 h-10 z M151 57 h10 M153.5 52 v2 M158.5 52 v2"
        width={1.25}
      />
    </>
  ),
  "description-list": (
    <>
      {[32, 50, 68, 86].map((y, index) => (
        <g key={y}>
          <Bar
            x={60}
            y={y}
            w={[32, 40, 28, 36][index] ?? 32}
            className="fill-subtle"
          />
          <Bar
            x={116}
            y={y}
            w={[56, 44, 64, 36][index] ?? 48}
            className="fill-heading"
          />
        </g>
      ))}
    </>
  ),
  figure: (
    <>
      <Frame x={72} y={14} w={96} h={64}>
        <rect
          x={72}
          y={14}
          width={96}
          height={64}
          className="fill-accent-soft"
        />
        <path
          d="M72 78 L102 48 L122 68 L136 56 L168 78 Z"
          className="fill-accent"
        />
        <Dot cx={146} cy={32} r={6} className="fill-surface-raised" />
      </Frame>
      <Bar x={72} y={88} w={80} className="fill-muted" />
      <Bar x={72} y={98} w={48} className="fill-subtle" />
    </>
  ),
  "file-input": (
    <>
      <FieldBox w={112} />
      <Box x={69} y={49} w={42} h={18} r={4} className="fill-neutral-soft" />
      <Bar x={77} y={56} w={26} className="fill-heading" />
      <Bar x={119} y={56} w={44} />
    </>
  ),
  indicator: (
    <>
      <Box x={60} y={40} w={40} h={40} r={10} />
      <Glyph d="M72 66 h16 c-3 -3 -2 -6 -2 -9 a6 6 0 0 0 -12 0 c0 3 1 6 -2 9 z M78 70 h4" />
      <Dot
        cx={99}
        cy={41}
        r={6}
        className="fill-danger stroke-surface-raised"
      />
      <Dot cx={158} cy={60} r={20} className="fill-accent-soft" />
      <Dot cx={158} cy={55} r={7} className="fill-accent" />
      <path d="M146 74a12 10 0 0 1 24 0z" className="fill-accent" />
      <Dot
        cx={173}
        cy={74}
        r={6}
        className="fill-success stroke-surface-raised"
      />
    </>
  ),
  kbd: (
    <>
      {[82, 124].map((x, index) => (
        <g key={x}>
          <Box
            x={x}
            y={46}
            w={34}
            h={32}
            r={7}
            className="fill-border-strong stroke-border-strong"
          />
          <Box
            x={x}
            y={43}
            w={34}
            h={32}
            r={7}
            className="fill-surface-raised stroke-border-strong"
          />
          <text
            x={x + 17}
            y={64}
            textAnchor="middle"
            fontSize={13}
            className="fill-heading font-sans"
          >
            {index === 0 ? "⌘" : "K"}
          </text>
        </g>
      ))}
    </>
  ),
  mark: (
    <>
      <Bar x={60} y={40} w={120} />
      <Bar x={60} y={58} w={28} />
      <Box x={92} y={52} w={54} h={16} r={4} className="fill-warning-soft" />
      <Bar x={97} y={58} w={44} className="fill-heading" />
      <Bar x={150} y={58} w={30} />
      <Bar x={60} y={76} w={88} />
    </>
  ),
  "progress-circle": (
    <>
      <circle
        cx={120}
        cy={60}
        r={28}
        fill="none"
        strokeWidth={7}
        className="stroke-border"
      />
      <Glyph
        d="M120 32 a28 28 0 1 1 -26.6 36.7"
        width={7}
        className="stroke-accent"
      />
      <Bar x={110} y={57} w={20} h={6} className="fill-heading" />
    </>
  ),
  "scroll-area": (
    <Frame x={68} y={18} w={104} h={84}>
      <Lines x={80} y={12} widths={[64, 72, 56, 68, 60, 72, 48]} gap={15} />
      <Bar x={162} y={24} w={4} h={72} r={2} className="fill-border" />
      <Bar x={162} y={38} w={4} h={28} r={2} className="fill-muted" />
    </Frame>
  ),
  "skip-link": (
    <Frame x={44} y={16} w={152} h={88}>
      <rect x={44} y={16} width={152} height={22} className="fill-bg-subtle" />
      {[128, 150, 172].map((x) => (
        <Bar key={x} x={x} y={25} w={14} />
      ))}
      <Box
        x={49}
        y={20}
        w={66}
        h={26}
        r={8}
        className="fill-none stroke-border-focus"
      />
      <Box x={52} y={23} w={60} h={20} r={6} className="fill-accent" />
      <Bar x={62} y={31} w={40} className="fill-on-accent" />
      <Lines x={58} y={60} widths={[92, 120, 76]} gap={12} />
    </Frame>
  ),
  table: (
    <>
      {[52, 110, 160].map((x) => (
        <Bar key={x} x={x} y={26} w={26} className="fill-heading" />
      ))}
      <Bar x={46} y={38} w={148} h={1.5} r={0} className="fill-border-strong" />
      {[48, 66, 84].map((y, row) => (
        <g key={y}>
          <Bar x={52} y={y} w={[40, 32, 44][row] ?? 40} />
          <Bar x={110} y={y} w={[28, 34, 24][row] ?? 28} />
          <Bar x={160} y={y} w={[22, 26, 18][row] ?? 22} />
          {row < 2 && (
            <Bar
              x={46}
              y={y + 11}
              w={148}
              h={1}
              r={0}
              className="fill-border"
            />
          )}
        </g>
      ))}
    </>
  ),
  "time-input": (
    <>
      <FieldBox />
      <Bar x={82} y={56} w={14} className="fill-muted" />
      <Dot cx={101} cy={55.5} r={1} className="fill-muted" />
      <Dot cx={101} cy={60.5} r={1} className="fill-muted" />
      <Bar x={106} y={56} w={14} className="fill-muted" />
      <circle
        cx={155}
        cy={58}
        r={5.5}
        fill="none"
        strokeWidth={1.25}
        className="stroke-muted"
      />
      <Glyph d="M155 55 v3 l2 1.5" width={1.25} />
    </>
  ),
  "visually-hidden": (
    <>
      <rect
        x={60}
        y={42}
        width={76}
        height={36}
        rx={8}
        fill="none"
        vectorEffect="non-scaling-stroke"
        className="stroke-border-strong [stroke-dasharray:4_3]"
      />
      <Bar x={72} y={58} w={52} className="fill-border" />
      <path
        d="M150 56 h5 l7 -6 v20 l-7 -6 h-5 z"
        strokeLinejoin="round"
        className="fill-accent stroke-accent"
      />
      <Glyph
        d="M167 55 a7 7 0 0 1 0 10 M172 50 a14 14 0 0 1 0 20"
        className="stroke-accent"
      />
    </>
  ),
};
