"use client";

import { Suspense, createElement, use, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/ui/base/button";
import { Chip } from "@/ui/base/chip";
import { Input } from "@/ui/base/input";
import { Switch } from "@/ui/base/switch";
import { Select } from "@/ui/components/select";
import { PreviewModeToggle } from "@/ui/blocks/PreviewModeToggle";
import { PreviewStage } from "@/ui/blocks/PreviewStage";
import { WidthPicker } from "@/ui/blocks/WidthPicker";
import type { PreviewMode, PreviewWidth } from "@/lib/constants";
import { CodePanel } from "@/ui/blocks/CodePanel";
import {
  getCodeDefaults,
  getPreviewUrl,
  mapArgs,
  type ArgType,
  type Args,
  type StoryModule,
  toCode,
} from "@/lib/utils";
import { loadStoryModule } from "@/lib/utils/story/load.utils";
import type { Tier } from "@/lib/types";
import { useThemeMode } from "@/ui/base/theme-mode-provider";

interface Control {
  name: string;
  kind: "select" | "boolean" | "text";
  options: string[];
}

/* Only controls a reader can set from a field; functions, elements and objects stay as the story has them. */
function toControls(
  argTypes: Record<string, ArgType>,
  defaults: Args,
): Control[] {
  return Object.entries(argTypes).flatMap(([name, argType]): Control[] => {
    const control = argType.control;
    if (control === false) return [];
    const options = (argType.options ?? []).filter(
      (option): option is string => typeof option === "string",
    );
    if (
      (control === "select" ||
        control === "radio" ||
        control === "inline-radio") &&
      options.length > 0
    ) {
      return [{ name, kind: "select", options }];
    }
    if (control === "boolean" || typeof defaults[name] === "boolean")
      return [{ name, kind: "boolean", options: [] }];
    if (
      control === "text" &&
      (defaults[name] === undefined || typeof defaults[name] === "string")
    ) {
      return [{ name, kind: "text", options: [] }];
    }
    return [];
  });
}

/* Named for the component, so the code reads <Button> however the bundle renamed the function. */
function argsToCode(title: string, args: Args, defaults: Args): string {
  const Named = Object.assign(() => null, { displayName: title });
  return toCode(createElement(Named, args), { defaults });
}

/** Code that follows every control when Default only fills args; otherwise Default's own code. */
function getPlaygroundCode(
  storyModule: StoryModule,
  title: string,
  args: Args,
  staticCode: string,
): string {
  const isArgsOnly =
    !storyModule.stories.Default?.render && !storyModule.meta.render;
  return isArgsOnly
    ? argsToCode(
        title,
        mapArgs(storyModule.meta.argTypes ?? {}, args),
        mapArgs(storyModule.meta.argTypes ?? {}, getCodeDefaults(storyModule)),
      )
    : staticCode;
}

interface PlaygroundProps {
  tier: Tier;
  name: string;
  title: string;
  /** The Default story's code, written at build time. */
  staticCode: string;
}

function Controls({ tier, name, title, staticCode }: PlaygroundProps) {
  const storyModule = use(loadStoryModule(tier, name));
  const defaults: Args = {
    ...storyModule.meta.args,
    ...storyModule.stories.Default?.args,
  };
  const controls = toControls(storyModule.meta.argTypes ?? {}, defaults);
  const [overrides, setOverrides] = useState<Args>({});
  const [width, setWidth] = useState<PreviewWidth>("desktop");
  const pageMode = useThemeMode().resolvedMode;
  /* Null follows the page's mode until the reader picks one for the preview. */
  const [chosenMode, setChosenMode] = useState<PreviewMode | null>(null);
  const mode = chosenMode ?? pageMode;
  const value = (control: Control) =>
    overrides[control.name] ?? defaults[control.name];
  const set = (key: string, next: unknown) =>
    setOverrides((current) => ({ ...current, [key]: next }));

  const fields = controls.filter((control) => control.kind !== "boolean");
  const switches = controls.filter((control) => control.kind === "boolean");
  const fieldLabel = (text: string) => (
    <span className="text-xs font-medium text-muted">{text}</span>
  );

  return (
    <form
      id="playground"
      aria-label={`${title} playground`}
      onSubmit={(event) => event.preventDefault()}
      className="overflow-hidden rounded-xl border border-border bg-surface-raised shadow-1"
    >
      <div className="flex h-11 items-center gap-1 border-b border-border px-3 text-xs">
        <span className="me-auto ps-1 font-medium text-heading">
          Playground
        </span>
        <span className="hidden sm:inline-flex">
          <WidthPicker value={width} onValueChange={setWidth} />
        </span>
        <PreviewModeToggle mode={mode} onModeChange={setChosenMode} />
        <Button
          variant="ghost"
          tone="neutral"
          size="xs"
          start={<RotateCcw />}
          className="font-normal text-muted"
          onClick={() => setOverrides({})}
        >
          Reset
        </Button>
      </div>
      <div className="grid md:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="flex min-w-0 flex-col">
          <div className="bg-bg-subtle p-3">
            <PreviewStage
              src={getPreviewUrl(tier, name, "Default")}
              title={`${title} preview`}
              args={overrides}
              mode={mode}
              width={width}
              framed
              className="h-56 md:h-72"
            />
          </div>
          <CodePanel
            code={getPlaygroundCode(
              storyModule,
              title,
              { ...defaults, ...overrides },
              staticCode,
            )}
            tone="dark"
            heightClass="h-36 md:h-56"
            className="rounded-none border-x-0 border-b-0 md:rounded-es-xl"
          />
        </div>
        <div className="flex flex-col gap-4 border-t border-border p-4 text-sm md:border-t-0 md:border-s">
          {fields.map((control) => {
            const current = String(value(control) ?? "");
            if (control.kind === "select" && control.options.length <= 5) {
              /* A short set of options is a row of pills, one pressed, as the design draws it. */
              return (
                <fieldset key={control.name} className="flex flex-col gap-1.5">
                  <legend className="mb-1.5 text-xs font-medium text-muted">
                    {control.name}
                  </legend>
                  <div className="flex flex-wrap gap-1">
                    {control.options.map((option) => (
                      <Chip
                        key={option}
                        size="xs"
                        radius="md"
                        selected={current === option}
                        onClick={() => set(control.name, option)}
                      >
                        {option}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
              );
            }
            return control.kind === "select" ? (
              <Select
                key={control.name}
                label={fieldLabel(control.name)}
                size="sm"
                value={current}
                onValueChange={(next) => set(control.name, next)}
                options={control.options.map((option) => ({
                  value: option,
                  label: option,
                }))}
              />
            ) : (
              <Input
                key={control.name}
                label={fieldLabel(control.name)}
                size="sm"
                value={current}
                onChange={(event) =>
                  set(control.name, event.currentTarget.value || undefined)
                }
              />
            );
          })}
          {switches.length > 0 && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-border pt-4">
              {switches.map((control) => (
                <Switch
                  key={control.name}
                  label={
                    <span className="font-mono text-[0.8125rem] text-text">
                      {control.name}
                    </span>
                  }
                  labelPlacement="start"
                  size="sm"
                  checked={value(control) === true}
                  onChange={(event) =>
                    set(control.name, event.currentTarget.checked)
                  }
                  className="justify-between"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </form>
  );
}

export function Playground(props: PlaygroundProps) {
  return (
    <Suspense
      fallback={
        <div className="h-[34rem] rounded-xl border border-border bg-surface-raised shadow-1" />
      }
    >
      <Controls {...props} />
    </Suspense>
  );
}
