"use client";

import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Code,
  FolderOpen,
  Moon,
  Pencil,
  Shuffle,
  Sun,
  Tag,
} from "lucide-react";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import { DemoFrame } from "@/ui/blocks/DemoFrame";
import { WidthPicker } from "@/ui/blocks/WidthPicker";
import { Alert } from "@/ui/composites/alert";
import {
  composeTheme,
  decodePreset,
  encodePreset,
  type Preset,
  scopeTheme,
  defaultPreset,
  shufflePreset,
  checkThemeContrast,
  toThemeFileName,
} from "@/lib/utils";
import { PREVIEW_WIDTHS, type PreviewWidth } from "@/lib/constants";
import { ROUTES } from "@/lib/config";
import type { BuilderSources, LockName } from "@/lib/types";
import { BuilderControls } from "./BuilderControls";
import { ContrastStatus } from "./ContrastStatus";
import { GetCodeDialog } from "./GetCodeDialog";
import { OpenPresetDialog } from "./OpenPresetDialog";
import { useThemeMode } from "@/ui/base/theme-mode-provider";
import { Input } from "@/ui/base/input";

/** The theme builder: a preset's inputs, a live preview of the theme they make, and the code. */
export function ThemeBuilder({
  sources,
  version,
}: {
  sources: BuilderSources;
  /** adire-ui-registry's version, or "unreleased" before its first release. */
  version: string;
}) {
  const searchParams = useSearchParams();
  const pageMode = useThemeMode().resolvedMode;
  const [locks, setLocks] = useState<ReadonlySet<LockName>>(new Set());
  const [name, setName] = useState("my-theme");
  const [dialog, setDialog] = useState<"open" | "code" | null>(null);
  const [width, setWidth] = useState<PreviewWidth>("desktop");
  const [chosenMode, setChosenMode] = useState<"light" | "dark" | null>(null);
  const mode = chosenMode ?? pageMode;
  const lastWriteRef = useRef(0);

  /* The address is the one place the preset lives (/builder?preset=<code>), so a shared
     link opens it and Back and Forward step through the presets made. */
  const linked = searchParams.get("preset");
  const opened = useMemo(() => {
    if (!linked) return null;
    try {
      return { preset: decodePreset(linked), problem: "" };
    } catch {
      return {
        preset: null,
        problem: "The preset code in this link isn't correct.",
      };
    }
  }, [linked]);
  const fallback = useMemo(() => defaultPreset(sources), [sources]);
  const preset = opened?.preset ?? fallback;
  /* Until an input changes, the preview is the default theme itself, not a composed copy. */
  const isEdited = Boolean(opened?.preset);
  const status = opened?.problem ?? "";
  const code = useMemo(() => encodePreset(preset), [preset]);

  const css = useMemo(
    () =>
      isEdited
        ? composeTheme({
            base: sources.baseTheme,
            style: sources.styles[preset.style].css,
            preset,
          })
        : sources.baseTheme,
    [isEdited, preset, sources],
  );
  /* The file to take away has its own name and preset in its header. */
  const file = toThemeFileName(name);
  const isCodeOpen = dialog === "code";
  const namedCss = useMemo(
    () =>
      isCodeOpen
        ? composeTheme({
            base: sources.baseTheme,
            style: sources.styles[preset.style].css,
            preset,
            name: file,
          })
        : "",
    [isCodeOpen, file, preset, sources],
  );
  /* The frame is a page of its own, so the theme applies to its :root. */
  const scoped = useMemo(() => scopeTheme(css, ":root"), [css]);
  const failures = useMemo(() => checkThemeContrast(css), [css]);

  /* Each change is a new history entry, except one within a second of the last, so a
     slider drag or a typed hex code is one step back, not dozens. */
  const setPreset = (next: Preset) => {
    const url = new URL(window.location.href);
    url.searchParams.set("preset", encodePreset(next));
    const now = Date.now();
    if (now - lastWriteRef.current < 1000) {
      window.history.replaceState(null, "", url);
    } else {
      window.history.pushState(null, "", url);
    }
    lastWriteRef.current = now;
  };

  const change = (next: Partial<Preset>) => setPreset({ ...preset, ...next });

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-border px-4 py-3 md:gap-3 md:px-6">
        <div className="flex items-center gap-1.5">
          <h1 className="text-base font-semibold text-heading">
            Theme builder
          </h1>
          <span aria-hidden="true" className="text-subtle">
            /
          </span>
          <Input
            aria-label="Theme name"
            value={name}
            end={<Pencil aria-hidden="true" className="size-4! text-subtle" />}
            spellCheck={false}
            onChange={(event) => setName(event.currentTarget.value)}
            className="h-8 w-24 rounded-md border-transparent bg-transparent px-1.5 font-mono text-sm text-text hover:border-border md:w-32 md:px-2"
          />
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 md:ms-auto md:w-auto md:flex-nowrap">
          <Button
            variant="ghost"
            size="sm"
            start={<FolderOpen />}
            aria-haspopup="dialog"
            onClick={() => setDialog("open")}
            className="ms-auto md:ms-0"
          >
            Open preset
          </Button>
          <Button
            variant="soft"
            size="sm"
            start={<Shuffle />}
            onClick={() => setPreset(shufflePreset(preset, locks, sources))}
          >
            <span className="max-md:sr-only">Shuffle</span>
          </Button>
          <Button
            size="sm"
            start={<Code />}
            aria-haspopup="dialog"
            onClick={() => setDialog("code")}
          >
            Get code
          </Button>
        </div>
      </div>
      {status && (
        <Alert
          tone="danger"
          size="sm"
          radius="none"
          className="shrink-0 px-4 md:px-6"
        >
          {status}
        </Alert>
      )}
      {/* On phones the preview comes first and the controls sit under it in one sideways strip,
          so a change and its result are on screen together. */}
      <div className="flex min-h-0 flex-1 flex-col md:grid md:grid-cols-[16rem_minmax(0,1fr)] lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="border-border max-md:order-last max-md:shrink-0 max-md:border-t md:min-h-0 md:overflow-y-auto md:border-e">
          <BuilderControls
            preset={preset}
            locks={locks}
            onChange={change}
            onStyle={(style) =>
              change({
                style,
                /* A style brings its own seeds, except the ones locked as they are. */
                sliders: Object.fromEntries(
                  Object.entries(sources.styles[style].sliders).map(
                    ([key, value]) => [
                      key,
                      locks.has(key as LockName)
                        ? preset.sliders[key as keyof Preset["sliders"]]
                        : value,
                    ],
                  ),
                ) as Preset["sliders"],
              })
            }
            onToggleLock={(lock) =>
              setLocks((current) => {
                const next = new Set(current);
                if (next.has(lock)) next.delete(lock);
                else next.add(lock);
                return next;
              })
            }
          />
        </div>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-bg-subtle">
          {/* Top-aligned, so opening the contrast list doesn't pull the rest of the bar down with it. */}
          <div className="flex flex-wrap items-start gap-2 border-b border-border px-4 py-2.5 text-xs">
            <ContrastStatus failures={failures} />
            <span className="flex h-7 items-center gap-1.5 text-subtle max-sm:hidden">
              <Tag aria-hidden="true" className="size-3.5" />
              adire-ui-registry <span className="font-mono">{version}</span>
            </span>
            <div className="ms-auto flex min-h-7 items-center gap-1">
              <WidthPicker value={width} onValueChange={setWidth} />
              <IconButton
                label={
                  mode === "dark"
                    ? "Preview: dark. Switch to light"
                    : "Preview: light. Switch to dark"
                }
                variant="ghost"
                tone="neutral"
                size="sm"
                onClick={() =>
                  setChosenMode(mode === "dark" ? "light" : "dark")
                }
              >
                {mode === "dark" ? <Moon /> : <Sun />}
              </IconButton>
            </div>
          </div>
          <div className="dot-field flex min-h-0 flex-1 justify-center overflow-auto bg-surface-raised p-4 md:p-6">
            {/* A page of its own in a frame, so the sample app meets real breakpoints and its drawer fits the width picked. */}
            <DemoFrame
              src={`${ROUTES.preview.builder}/`}
              title="Indigo House, a sample app in your theme"
              mode={mode}
              themeCss={scoped}
              className={`h-full rounded-lg ring-1 ring-border transition-[max-width] duration-300 ${PREVIEW_WIDTHS[width]}`}
            />
          </div>
        </div>
      </div>
      <OpenPresetDialog
        open={dialog === "open"}
        onOpenChange={() => setDialog(null)}
        onOpen={setPreset}
      />
      <GetCodeDialog
        open={isCodeOpen}
        onOpenChange={() => setDialog(null)}
        code={code}
        css={namedCss}
        file={file}
      />
    </div>
  );
}
