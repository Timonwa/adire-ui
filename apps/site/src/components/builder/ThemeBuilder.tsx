"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FolderOpen, Moon, Shuffle, Sun, Code } from "lucide-react";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import { WidthPicker } from "@/ui/blocks/WidthPicker";
import {
  PresetError,
  composeTheme,
  decodePreset,
  encodePreset,
  type Preset,
  scopeTheme,
  defaultPreset,
  shufflePreset,
  checkThemeContrast,
} from "@/lib/utils";
import { PREVIEW_WIDTHS, type PreviewWidth } from "@/lib/constants";
import type { BuilderSources, LockName } from "@/lib/types";
import { BuilderControls } from "./BuilderControls";
import { BuilderPreview } from "./BuilderPreview";
import { ContrastStatus } from "./ContrastStatus";
import { GetCodeDialog } from "./GetCodeDialog";
import { OpenPresetDialog } from "./OpenPresetDialog";
import { useThemeMode } from "@/ui/base/theme-mode-provider";
import { Input } from "@/ui/base/input";

const SCOPE = "[data-builder-preview]";

/** The theme builder: a preset's inputs, a live preview of the theme they make, and the code. */
export function ThemeBuilder({ sources }: { sources: BuilderSources }) {
  const searchParams = useSearchParams();
  const pageMode = useThemeMode().resolvedMode;
  const [preset, setPreset] = useState<Preset>(() => defaultPreset(sources));
  /* Until an input changes, the preview is the default theme itself, not a composed copy. */
  const [isEdited, setIsEdited] = useState(false);
  const [locks, setLocks] = useState<ReadonlySet<LockName>>(new Set());
  const [name, setName] = useState("my-theme");
  const [dialog, setDialog] = useState<"open" | "code" | null>(null);
  const [width, setWidth] = useState<PreviewWidth>("desktop");
  const [chosenMode, setChosenMode] = useState<"light" | "dark" | null>(null);
  const [status, setStatus] = useState("");
  const mode = chosenMode ?? pageMode;

  const code = useMemo(() => encodePreset(preset), [preset]);
  /* A shared link opens its preset: /builder?preset=<code>. */
  const linked = searchParams.get("preset");
  const [openedLink, setOpenedLink] = useState<string | null>(null);
  /* The builder writes its own code into the address too; that one isn't a new link. */
  if (linked && linked !== openedLink && linked !== code) {
    setOpenedLink(linked);
    try {
      setPreset(decodePreset(linked));
      setIsEdited(true);
      setStatus("Opened the preset from the link.");
    } catch (problem) {
      setStatus(
        problem instanceof PresetError
          ? `The link's preset didn't open: ${problem.message}`
          : "The link's preset didn't open.",
      );
    }
  }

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
  const scoped = useMemo(() => scopeTheme(css, SCOPE), [css]);
  const failures = useMemo(() => checkThemeContrast(css), [css]);

  /* The address carries the preset, so the page can be shared or reloaded as it is. */
  useEffect(() => {
    if (!isEdited) return;
    const url = new URL(window.location.href);
    url.searchParams.set("preset", code);
    window.history.replaceState(null, "", url);
  }, [code, isEdited]);

  const change = (next: Partial<Preset>) => {
    setPreset((current) => ({ ...current, ...next }));
    setIsEdited(true);
  };

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3 md:gap-3 md:px-6">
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
            spellCheck={false}
            onChange={(event) => setName(event.currentTarget.value)}
            className="h-8 w-24 rounded-md border-transparent bg-transparent px-1.5 font-mono text-sm text-text hover:border-border md:w-32 md:px-2"
          />
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 md:ms-auto md:w-auto md:flex-nowrap">
          <span
            role="status"
            className="text-xs text-muted empty:hidden max-md:order-last max-md:basis-full"
          >
            {status}
          </span>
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
            onClick={() => {
              setPreset((current) => shufflePreset(current, locks, sources));
              setIsEdited(true);
              setStatus("");
            }}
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
      <div className="grid border-b border-border md:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="border-border md:max-h-[calc(100vh-7.5rem)] md:overflow-y-auto md:border-e">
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
        <div className="flex min-w-0 flex-col bg-bg-subtle">
          <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2.5 text-xs">
            <ContrastStatus failures={failures} />
            <div className="ms-auto flex items-center gap-1">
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
          <div className="dot-field flex-1 overflow-auto p-4 md:p-6">
            <style>{scoped}</style>
            <div
              data-builder-preview
              data-mode={mode}
              className={`mx-auto flex min-h-full flex-col overflow-hidden rounded-lg bg-bg [&>*]:flex-1 font-sans text-text ring-1 ring-border transition-[max-width] duration-300 ${PREVIEW_WIDTHS[width]}`}
            >
              <BuilderPreview />
            </div>
          </div>
        </div>
      </div>
      <OpenPresetDialog
        open={dialog === "open"}
        onClose={() => setDialog(null)}
        onOpen={(opened) => {
          setPreset(opened);
          setIsEdited(true);
          setStatus("Opened the preset.");
        }}
      />
      <GetCodeDialog
        open={dialog === "code"}
        onClose={() => setDialog(null)}
        code={code}
      />
    </div>
  );
}
