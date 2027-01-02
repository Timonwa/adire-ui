import type { CSSProperties } from "react";
import { getSiteTheme, getThemeValueGroup, type SiteTheme } from "@/lib/server";
import type {
  PaintedColor,
  ThemeSample,
  ThemeValueEntry,
  ThemeValueStrips,
  ThemeValueTable,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { Code } from "@/ui/base/code";
import { DocsTable, DocText } from "@/ui/base/docs";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/base/table";

type Mode = "light" | "dark";

const MODE_LABELS: Record<Mode, string> = { light: "Light", dark: "Dark" };

const isColor = (sample: ThemeSample) =>
  sample === "fill" || sample === "text" || sample === "border";

/* Painted from the theme file rather than with the class, so both modes show whichever one the page is in. */
function ColorSwatch({
  label,
  painted,
  sample,
}: {
  label: string;
  painted: PaintedColor;
  sample: ThemeSample;
}) {
  return (
    <span
      role="img"
      aria-label={`${label}: ${painted.color}`}
      className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-md ring-1 ring-border-strong"
      style={{ backgroundColor: painted.on }}
    >
      {sample === "fill" && (
        <span
          className="size-full"
          style={{ backgroundColor: painted.color }}
        />
      )}
      {sample === "text" && (
        <span
          className="text-sm font-semibold"
          style={{ color: painted.color }}
        >
          Aa
        </span>
      )}
      {sample === "border" && (
        <span
          className="size-5 rounded-sm border-2"
          style={{ borderColor: painted.color }}
        />
      )}
    </span>
  );
}

/* Everything that isn't a color wears the class itself, so it takes the page's own theme. */
function ClassSample({
  entry,
  sample,
}: {
  entry: ThemeValueEntry;
  sample: ThemeSample;
}) {
  if (sample === "type")
    return (
      <span
        className={cn("whitespace-nowrap text-heading", entry.className)}
        aria-hidden="true"
      >
        Adire
      </span>
    );
  if (sample === "heading") {
    const style: CSSProperties = {
      fontSize: `var(${entry.name})`,
      fontWeight: "var(--heading-weight)",
      letterSpacing: `var(${entry.name}-tracking, normal)`,
      lineHeight: "var(--heading-leading)",
    };
    return (
      <span
        className="font-display whitespace-nowrap text-heading"
        style={style}
        aria-hidden="true"
      >
        Adire
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block size-12",
        sample === "corner" && "border-2 border-accent bg-accent-soft",
        sample === "shadow" &&
          "m-3 rounded-md border border-border bg-surface-raised",
        entry.className,
      )}
    />
  );
}

function ValuesTable({
  group,
  theme,
}: {
  group: ThemeValueTable;
  theme: SiteTheme;
}) {
  const hasColors = isColor(group.sample);
  const hasClass = group.entries.some((entry) => entry.className);
  return (
    <DocsTable regionLabel={group.label}>
      <TableHeader>
        <TableRow>
          <TableHead>Variable</TableHead>
          {hasColors && (
            <>
              <TableHead>Light</TableHead>
              <TableHead>Dark</TableHead>
            </>
          )}
          {!hasColors && group.sample !== "none" && (
            <TableHead>Sample</TableHead>
          )}
          {group.hasValue && <TableHead>Value</TableHead>}
          {hasClass && <TableHead>Class</TableHead>}
          <TableHead>What it&apos;s for</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {group.entries.map((entry) => {
          const sample = entry.sample ?? group.sample;
          return (
            <TableRow key={entry.name}>
              <TableHead scope="row" className="align-top">
                <Code variant="plain">{entry.name}</Code>
              </TableHead>
              {hasColors &&
                (["light", "dark"] as const).map((mode) => (
                  <TableCell key={mode}>
                    <ColorSwatch
                      label={MODE_LABELS[mode]}
                      painted={theme.getColor(entry.name, mode, entry.on)}
                      sample={sample}
                    />
                  </TableCell>
                ))}
              {!hasColors && group.sample !== "none" && (
                <TableCell>
                  <ClassSample entry={entry} sample={sample} />
                </TableCell>
              )}
              {group.hasValue && (
                <TableCell>
                  <Code variant="plain" className="whitespace-normal">
                    {theme.getValue(entry.name)}
                  </Code>
                </TableCell>
              )}
              {hasClass && (
                <TableCell>
                  {entry.className ? (
                    <Code variant="plain">{entry.className}</Code>
                  ) : (
                    "–"
                  )}
                </TableCell>
              )}
              <TableCell>
                <DocText text={entry.description} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </DocsTable>
  );
}

function StripsTable({
  group,
  theme,
}: {
  group: ThemeValueStrips;
  theme: SiteTheme;
}) {
  const modes: Mode[] = group.hasDark ? ["light", "dark"] : ["light"];
  return (
    <DocsTable regionLabel={group.label}>
      <TableHeader>
        <TableRow>
          <TableHead>{group.head}</TableHead>
          <TableHead>{group.hasDark ? "Light, then dark" : "Colors"}</TableHead>
          <TableHead>What it&apos;s for</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {group.rows.map((row) => (
          <TableRow key={row.title}>
            <TableHead scope="row" className="align-top">
              <Code variant="plain">{row.title}</Code>
            </TableHead>
            <TableCell>
              <div className="flex gap-2">
                {row.swatches.map((swatch) => (
                  <div
                    key={swatch.name}
                    className="flex min-w-9 flex-col items-center gap-1"
                  >
                    {modes.map((mode) => (
                      <ColorSwatch
                        key={mode}
                        label={`${swatch.name}, ${MODE_LABELS[mode].toLowerCase()}`}
                        painted={theme.getColor(swatch.name, mode, swatch.on)}
                        sample={swatch.sample ?? "fill"}
                      />
                    ))}
                    <span
                      aria-hidden="true"
                      className="whitespace-nowrap text-2xs text-muted"
                    >
                      {swatch.label}
                    </span>
                  </div>
                ))}
              </div>
            </TableCell>
            <TableCell>{row.description}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </DocsTable>
  );
}

/** One group of a theme's values, each drawn beside its variable and its class, from the theme this site wears. */
export function ThemeValues({ group: name }: { group: string }) {
  const group = getThemeValueGroup(name);
  const theme = getSiteTheme();
  return group.kind === "strips" ? (
    <StripsTable group={group} theme={theme} />
  ) : (
    <ValuesTable group={group} theme={theme} />
  );
}
