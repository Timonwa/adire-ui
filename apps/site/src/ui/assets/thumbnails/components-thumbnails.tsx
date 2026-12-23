import type { ReactNode } from "react";
import {
  Bar,
  Box,
  Dot,
  Frame,
  Glyph,
  Lines,
  ScrimmedPage,
  check,
  chevronDown,
  chevronLeft,
  chevronRight,
  cross,
} from "./thumbnail-shapes";

/* A field's label, outlined box and placeholder: the start of every field drawing. */
function FieldBox({ y = 44, w = 96 }: { y?: number; w?: number }) {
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

/** One drawing per composed component, by registry name: what it is at a glance, not a screenshot. */
export const COMPONENTS_THUMBNAILS: Record<string, ReactNode> = {
  accordion: (
    <>
      <Box x={64} y={14} w={112} h={44} />
      <Bar x={74} y={24} w={52} className="fill-heading" />
      <Glyph d="M161 27.5 l3 -3 l3 3" />
      <Lines x={74} y={38} widths={[84, 60]} gap={9} />
      <Box x={64} y={64} w={112} h={18} />
      <Bar x={74} y={71} w={44} />
      <Glyph d={chevronDown(164, 73)} />
      <Box x={64} y={88} w={112} h={18} />
      <Bar x={74} y={95} w={56} />
      <Glyph d={chevronDown(164, 97)} />
    </>
  ),
  alert: (
    <>
      <Box
        x={52}
        y={36}
        w={136}
        h={48}
        r={8}
        className="fill-info-soft stroke-info"
      />
      <Dot cx={70} cy={52} r={6} className="fill-info" />
      <Bar x={84} y={48} w={52} h={5} className="fill-info-text" />
      <Bar x={84} y={62} w={88} className="fill-info-text/50" />
      <Bar x={84} y={70} w={60} className="fill-info-text/50" />
    </>
  ),
  "announcement-banner": (
    <Frame x={44} y={16} w={152} h={88}>
      <rect x={44} y={16} width={152} height={18} className="fill-accent" />
      <Bar x={86} y={23} w={68} className="fill-on-accent" />
      <Glyph d={cross(186, 25, 2.5)} width={1.5} className="stroke-on-accent" />
      <Bar x={56} y={44} w={24} className="fill-heading" />
      <Lines x={58} y={62} widths={[96, 124, 80]} gap={12} />
    </Frame>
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
  breadcrumbs: (
    <>
      <Bar x={58} y={58} w={28} />
      <Glyph d={chevronRight(97, 60)} className="stroke-subtle" />
      <Bar x={108} y={58} w={28} />
      <Glyph d={chevronRight(147, 60)} className="stroke-subtle" />
      <Bar x={158} y={58} w={26} className="fill-heading" />
    </>
  ),
  card: (
    <Frame x={74} y={12} w={92} h={96} r={10}>
      <rect x={74} y={12} width={92} height={36} className="fill-accent-soft" />
      <Bar x={84} y={58} w={48} h={6} className="fill-heading" />
      <Lines x={84} y={72} widths={[72, 56]} gap={9} />
      <Bar x={84} y={92} w={28} className="fill-accent" />
    </Frame>
  ),
  "data-grid": (
    <>
      {[44, 100, 156].map((x, index) => (
        <g key={x}>
          <Box x={x - 2} y={30} w={44} h={60} r={8} />
          <Bar x={x + 6} y={40} w={24} className="fill-heading" />
          <Bar x={x + 6} y={50} w={18} />
          <Bar
            x={x + 6}
            y={74}
            w={18}
            h={8}
            className={
              ["fill-success-soft", "fill-warning-soft", "fill-success-soft"][
                index
              ]
            }
          />
        </g>
      ))}
    </>
  ),
  "data-table": (
    <Frame x={40} y={16} w={160} h={88}>
      <rect x={40} y={16} width={160} height={18} className="fill-bg-subtle" />
      {[52, 96, 136, 168].map((x) => (
        <Bar key={x} x={x} y={23} w={22} className="fill-muted" />
      ))}
      {[34, 52, 70, 88].map((y, row) => (
        <g key={y}>
          <Bar x={40} y={y} w={160} h={1} r={0} className="fill-border" />
          {row < 3 && (
            <>
              <Bar x={52} y={y + 7} w={28} />
              <Bar x={96} y={y + 7} w={24} />
              <Bar x={136} y={y + 7} w={18} />
              <Bar
                x={166}
                y={y + 5}
                w={22}
                h={8}
                className={
                  row === 1 ? "fill-warning-soft" : "fill-success-soft"
                }
              />
            </>
          )}
        </g>
      ))}
      <Bar x={52} y={94} w={20} className="fill-subtle" />
      <Glyph d={chevronLeft(176, 96)} width={1.25} />
      <Glyph d={chevronRight(186, 96)} width={1.25} />
    </Frame>
  ),
  dialog: (
    <ScrimmedPage>
      <Box x={80} y={32} w={80} h={56} r={8} />
      <Bar x={90} y={42} w={44} h={5} className="fill-heading" />
      <Lines x={90} y={54} widths={[60, 44]} gap={8} />
      <Bar x={102} y={72} w={24} h={9} r={3} className="fill-neutral-soft" />
      <Bar x={130} y={72} w={22} h={9} r={3} className="fill-accent" />
    </ScrimmedPage>
  ),
  drawer: (
    <ScrimmedPage>
      <rect
        x={140}
        y={12}
        width={60}
        height={96}
        className="fill-surface-raised"
      />
      <Bar x={140} y={12} w={1} h={96} r={0} className="fill-border" />
      <Bar x={150} y={24} w={28} h={5} className="fill-heading" />
      <Glyph d={cross(190, 26, 2.5)} width={1.5} />
      <Lines x={150} y={42} widths={[38, 30, 40, 26]} gap={12} />
    </ScrimmedPage>
  ),
  "empty-state": (
    <>
      <Box x={108} y={22} w={24} h={24} r={7} className="fill-neutral-soft" />
      <Glyph
        d="M114 35 h4 l1.5 3 h3 l1.5 -3 h4 v4 a1 1 0 0 1 -1 1 h-12 a1 1 0 0 1 -1 -1 z M115 35 l2 -5 h6 l2 5"
        width={1.25}
      />
      <Bar x={92} y={56} w={56} h={6} className="fill-heading" />
      <Bar x={82} y={70} w={76} className="fill-subtle" />
      <Box x={100} y={82} w={40} h={16} r={5} />
      <Bar x={110} y={88} w={20} className="fill-muted" />
    </>
  ),
  "error-state": (
    <>
      <Box x={108} y={22} w={24} h={24} r={7} className="fill-danger-soft" />
      <Glyph d="M120 29 v7 M120 40 v0.5" width={2} className="stroke-danger" />
      <Bar x={88} y={56} w={64} h={6} className="fill-heading" />
      <Bar x={80} y={70} w={80} className="fill-subtle" />
      <Box x={100} y={82} w={40} h={16} r={5} />
      <Bar x={110} y={88} w={20} className="fill-muted" />
    </>
  ),
  "field-group": (
    <>
      <Bar x={72} y={14} w={52} h={5} className="fill-heading" />
      <Bar x={72} y={28} w={24} className="fill-muted" />
      <Box
        x={72}
        y={36}
        w={96}
        h={22}
        className="fill-surface-raised stroke-border-strong"
      />
      <Bar x={72} y={66} w={20} className="fill-muted" />
      <Box
        x={72}
        y={74}
        w={46}
        h={22}
        className="fill-surface-raised stroke-border-strong"
      />
      <Box
        x={122}
        y={74}
        w={46}
        h={22}
        className="fill-surface-raised stroke-border-strong"
      />
    </>
  ),
  field: (
    <>
      <FieldBox y={40} />
      <Bar x={82} y={52} w={44} />
      <Bar x={72} y={76} w={68} h={3} className="fill-subtle" />
    </>
  ),
  "input-select": (
    <>
      <FieldBox />
      <Bar x={82} y={56} w={36} />
      <Bar x={134} y={44} w={1} h={28} r={0} className="fill-border-strong" />
      <Bar x={142} y={56} w={14} className="fill-muted" />
      <Glyph d={chevronDown(161, 58)} width={1.25} />
    </>
  ),
  lightbox: (
    <>
      <Box x={36} y={10} w={168} h={100} r={8} className="fill-overlay" />
      <Box x={82} y={24} w={76} h={56} r={4} className="fill-accent-soft" />
      <path
        d="M82 80 L106 56 L122 72 L132 64 L158 80 Z"
        className="fill-accent"
      />
      <Dot cx={60} cy={52} r={9} className="fill-surface-raised/20" />
      <Glyph d={chevronLeft(60, 52)} className="stroke-on-media" />
      <Dot cx={180} cy={52} r={9} className="fill-surface-raised/20" />
      <Glyph d={chevronRight(180, 52)} className="stroke-on-media" />
      <Glyph d={cross(190, 22, 3)} className="stroke-on-media" />
      <Bar x={110} y={94} w={20} className="fill-on-media" />
    </>
  ),
  "list-filter-menu": (
    <>
      <Box x={64} y={12} w={22} h={22} r={6} />
      <Glyph d="M70 19 h10 M70 23 h10 M70 27 h10" width={1.25} />
      <Dot cx={74} cy={19} r={1.5} className="fill-muted" />
      <Dot cx={78} cy={23} r={1.5} className="fill-muted" />
      <Dot cx={73} cy={27} r={1.5} className="fill-muted" />
      <Box x={64} y={40} w={112} h={70} r={8} />
      <Bar x={74} y={49} w={40} h={5} className="fill-heading" />
      {[62, 86].map((y) => (
        <g key={y}>
          <Bar x={74} y={y} w={24} h={3} className="fill-muted" />
          <Box
            x={74}
            y={y + 6}
            w={92}
            h={14}
            r={4}
            className="fill-surface-raised stroke-border-strong"
          />
          <Glyph d={chevronDown(158, y + 13)} width={1.25} />
        </g>
      ))}
    </>
  ),
  "loading-state": (
    <>
      <circle
        cx={120}
        cy={48}
        r={12}
        fill="none"
        strokeWidth={3}
        className="stroke-border"
      />
      <Glyph
        d="M120 36 a12 12 0 0 1 12 12"
        width={3}
        className="stroke-accent"
      />
      <Bar x={100} y={74} w={40} className="fill-subtle" />
    </>
  ),
  menu: (
    <>
      <Box x={76} y={10} w={52} h={20} r={6} />
      <Bar x={84} y={18} w={26} className="fill-muted" />
      <Glyph d={chevronDown(119, 20)} width={1.25} />
      <Box x={76} y={36} w={88} h={74} r={8} />
      <Bar x={80} y={41} w={80} h={16} r={4} className="fill-neutral-soft" />
      <Bar x={88} y={47} w={44} className="fill-heading" />
      <Bar x={88} y={65} w={52} />
      <Bar x={88} y={81} w={36} />
      <Bar x={76} y={93} w={88} h={1} r={0} className="fill-border" />
      <Bar x={88} y={100} w={30} className="fill-danger" />
    </>
  ),
  modal: (
    <ScrimmedPage>
      <Box x={66} y={22} w={108} h={76} r={8} />
      <Bar x={76} y={32} w={52} h={5} className="fill-heading" />
      <Glyph d={cross(162, 34, 2.5)} width={1.5} />
      <Bar x={66} y={44} w={108} h={1} r={0} className="fill-border" />
      <Lines x={76} y={52} widths={[84, 64, 76]} gap={9} />
      <Bar x={66} y={78} w={108} h={1} r={0} className="fill-border" />
      <Bar x={118} y={84} w={22} h={9} r={3} className="fill-neutral-soft" />
      <Bar x={144} y={84} w={22} h={9} r={3} className="fill-accent" />
    </ScrimmedPage>
  ),
  pagination: (
    <>
      <Box x={46} y={50} w={20} h={20} r={5} />
      <Glyph d={chevronLeft(56, 60)} width={1.25} />
      {[72, 98, 124, 150].map((x, index) => (
        <g key={x}>
          <Box
            x={x}
            y={50}
            w={20}
            h={20}
            r={5}
            className={
              index === 0 ? "fill-accent" : "fill-surface-raised stroke-border"
            }
          />
          <Bar
            x={x + 7}
            y={58}
            w={6}
            className={index === 0 ? "fill-on-accent" : "fill-muted"}
          />
        </g>
      ))}
      <Box x={176} y={50} w={20} h={20} r={5} />
      <Glyph d={chevronRight(186, 60)} width={1.25} />
    </>
  ),
  "password-input": (
    <>
      <FieldBox />
      {[0, 1, 2, 3, 4, 5, 6].map((index) => (
        <Dot
          key={index}
          cx={84 + index * 9}
          cy={58}
          r={2.5}
          className="fill-muted"
        />
      ))}
      <Glyph d="M148 58 q8 -7 16 0 q-8 7 -16 0 z" width={1.25} />
      <Dot cx={156} cy={58} r={2} className="fill-muted" />
    </>
  ),
  "photo-grid": (
    <>
      <Box
        x={48}
        y={16}
        w={66}
        h={42}
        r={5}
        className="fill-accent-soft stroke-border"
      />
      <Box
        x={118}
        y={16}
        w={34}
        h={42}
        r={5}
        className="fill-info-soft stroke-border"
      />
      <Box
        x={156}
        y={16}
        w={36}
        h={42}
        r={5}
        className="fill-success-soft stroke-border"
      />
      <Box
        x={48}
        y={62}
        w={40}
        h={42}
        r={5}
        className="fill-warning-soft stroke-border"
      />
      <Box
        x={92}
        y={62}
        w={60}
        h={42}
        r={5}
        className="fill-secondary-soft stroke-border"
      />
      <Box
        x={156}
        y={62}
        w={36}
        h={42}
        r={5}
        className="fill-danger-soft stroke-border"
      />
    </>
  ),
  popover: (
    <>
      <Box x={96} y={8} w={48} h={20} r={6} />
      <Bar x={106} y={16} w={28} className="fill-muted" />
      <Box x={64} y={38} w={112} h={70} r={8} />
      <path
        d="M114 38.5 L120 32 L126 38.5"
        vectorEffect="non-scaling-stroke"
        className="fill-surface-raised stroke-border"
      />
      <Bar x={74} y={48} w={44} h={5} className="fill-heading" />
      <Lines x={74} y={62} widths={[88, 72]} gap={9} />
      <Bar x={142} y={90} w={24} h={10} r={3} className="fill-accent" />
    </>
  ),
  "range-slider": (
    <>
      <Bar x={56} y={57} w={128} h={6} className="fill-border" />
      <Bar x={88} y={57} w={60} h={6} r={0} className="fill-accent" />
      <Dot
        cx={88}
        cy={60}
        r={9}
        className="fill-surface-raised stroke-accent"
      />
      <Dot
        cx={148}
        cy={60}
        r={9}
        className="fill-surface-raised stroke-accent"
      />
      <Bar x={80} y={38} w={16} className="fill-muted" />
      <Bar x={140} y={38} w={16} className="fill-muted" />
    </>
  ),
  "search-input": (
    <>
      <Box
        x={64}
        y={46}
        w={112}
        h={28}
        r={14}
        className="fill-surface-raised stroke-border-strong"
      />
      <circle
        cx={80}
        cy={59}
        r={4.5}
        fill="none"
        strokeWidth={1.5}
        className="stroke-muted"
      />
      <Glyph d="M83.5 62.5 l3 3" width={1.5} />
      <Bar x={94} y={58} w={48} />
    </>
  ),
  "segmented-control": (
    <>
      <Box x={60} y={46} w={120} h={28} r={8} className="fill-neutral-soft" />
      <Box x={63} y={49} w={38} h={22} r={6} />
      <Bar x={72} y={58} w={20} className="fill-heading" />
      <Bar x={110} y={58} w={20} />
      <Bar x={148} y={58} w={20} />
    </>
  ),
  select: (
    <>
      <Box
        x={76}
        y={8}
        w={88}
        h={24}
        className="fill-surface-raised stroke-border-strong"
      />
      <Bar x={86} y={18} w={36} className="fill-heading" />
      <Glyph d={chevronDown(152, 20)} width={1.25} />
      <Box x={76} y={38} w={88} h={72} r={8} />
      <Bar x={80} y={42} w={80} h={16} r={4} className="fill-accent-soft" />
      <Bar x={88} y={48} w={36} className="fill-accent" />
      <Glyph d={check(150, 50)} width={1.5} className="stroke-accent" />
      <Bar x={88} y={66} w={44} />
      <Bar x={88} y={82} w={32} />
      <Bar x={88} y={98} w={40} />
    </>
  ),
  stepper: (
    <>
      <Bar x={60} y={47} w={120} h={2} r={0} className="fill-border-strong" />
      <Bar x={60} y={47} w={80} h={2} r={0} className="fill-accent" />
      {[60, 100].map((cx) => (
        <g key={cx}>
          <Dot cx={cx} cy={48} r={10} className="fill-accent" />
          <Glyph d={check(cx, 48)} width={1.75} className="stroke-on-accent" />
        </g>
      ))}
      <Dot
        cx={140}
        cy={48}
        r={10}
        className="fill-surface-raised stroke-accent"
      />
      <Dot cx={140} cy={48} r={3} className="fill-accent" />
      <Dot
        cx={180}
        cy={48}
        r={10}
        className="fill-surface-raised stroke-border-strong"
      />
      {[60, 100, 140, 180].map((cx, index) => (
        <Bar
          key={cx}
          x={cx - 14}
          y={68}
          w={28}
          className={index === 2 ? "fill-heading" : undefined}
        />
      ))}
    </>
  ),
  "tabs-nav": (
    <>
      <Bar x={52} y={56} w={28} />
      <Bar x={94} y={56} w={32} className="fill-heading" />
      <Bar x={140} y={56} w={24} />
      <Bar x={52} y={72} w={136} h={1} r={0} className="fill-border" />
      <Bar x={90} y={70.5} w={40} h={3} r={1.5} className="fill-accent" />
    </>
  ),
  tabs: (
    <>
      <Bar x={52} y={22} w={28} className="fill-heading" />
      <Bar x={94} y={22} w={28} />
      <Bar x={136} y={22} w={24} />
      <Bar x={52} y={36} w={136} h={1} r={0} className="fill-border" />
      <Bar x={48} y={34.5} w={36} h={3} r={1.5} className="fill-accent" />
      <Box x={52} y={46} w={136} h={56} r={8} />
      <Bar x={62} y={56} w={48} h={5} className="fill-heading" />
      <Lines x={62} y={70} widths={[112, 96, 72]} gap={9} />
    </>
  ),
  toast: (
    <>
      {[
        { y: 22, tone: "fill-success" },
        { y: 64, tone: "fill-warning" },
      ].map(({ y, tone }) => (
        <g key={y}>
          <Box x={56} y={y} w={128} h={34} r={8} />
          <Dot cx={72} cy={y + 13} r={5} className={tone} />
          <Bar x={84} y={y + 10} w={56} h={5} className="fill-heading" />
          <Bar x={84} y={y + 21} w={76} />
          <Glyph d={cross(172, y + 12, 2.5)} width={1.25} />
        </g>
      ))}
    </>
  ),
  tooltip: (
    <>
      <Box x={78} y={28} w={84} h={24} r={6} className="fill-heading" />
      <path d="M114 52 L120 58 L126 52 Z" className="fill-heading" />
      <Bar x={88} y={38} w={64} className="fill-bg" />
      <Box x={96} y={66} w={48} h={24} r={6} />
      <Bar x={106} y={76} w={28} className="fill-muted" />
    </>
  ),
  "usage-meter": (
    <>
      <Bar x={60} y={42} w={52} className="fill-heading" />
      <Bar x={144} y={42} w={36} />
      <Bar x={60} y={56} w={120} h={8} className="fill-border" />
      <Bar x={60} y={56} w={50} h={8} className="fill-accent" />
      <Bar x={60} y={74} w={64} h={3} className="fill-subtle" />
    </>
  ),
};
