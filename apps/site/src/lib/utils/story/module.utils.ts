import { createElement, type ElementType, type ReactNode } from "react";

export type Args = Record<string, unknown>;

export interface ArgType {
  control?: string | false | { type?: string };
  options?: readonly unknown[];
  /** Storybook's: the value a control's choice stands for, such as an icon for `true`. */
  mapping?: Record<string, unknown>;
  description?: string;
}

export interface StoryContext {
  args: Args;
  argTypes: Record<string, ArgType>;
  parameters: Record<string, unknown>;
  globals: Record<string, unknown>;
  name: string;
  id: string;
  viewMode: "story";
}

type RenderFn = (args: Args, context: StoryContext) => ReactNode;
type Decorator = (Story: () => ReactNode, context: StoryContext) => ReactNode;

export interface StoryAnnotations {
  args?: Args;
  argTypes?: Record<string, ArgType>;
  parameters?: Record<string, unknown>;
  render?: RenderFn;
  decorators?: Decorator[];
}

export interface StoryMeta extends StoryAnnotations {
  title?: string;
  component?: ElementType;
}

export interface StoryModule {
  meta: StoryMeta;
  stories: Record<string, StoryAnnotations>;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/* CSF is plain objects and functions; these guards check the shape at the boundary. */
function isRenderFn(value: unknown): value is RenderFn {
  return typeof value === "function";
}

function isDecorator(value: unknown): value is Decorator {
  return typeof value === "function";
}

function isElementType(value: unknown): value is ElementType {
  return (
    typeof value === "function" || typeof value === "string" || isObject(value)
  );
}

function toArgTypes(value: unknown): Record<string, ArgType> {
  if (!isObject(value)) return {};
  return Object.fromEntries(
    Object.entries(value).flatMap(([name, entry]) => {
      if (!isObject(entry)) return [];
      const control = entry.control;
      return [
        [
          name,
          {
            control:
              typeof control === "string" || control === false
                ? control
                : isObject(control) && typeof control.type === "string"
                  ? control.type
                  : undefined,
            options: Array.isArray(entry.options) ? entry.options : undefined,
            description:
              typeof entry.description === "string"
                ? entry.description
                : undefined,
          },
        ],
      ];
    }),
  );
}

function toAnnotations(value: unknown): StoryAnnotations {
  if (!isObject(value)) return {};
  return {
    args: isObject(value.args) ? value.args : undefined,
    argTypes: toArgTypes(value.argTypes),
    parameters: isObject(value.parameters) ? value.parameters : undefined,
    render: isRenderFn(value.render) ? value.render : undefined,
    decorators: Array.isArray(value.decorators)
      ? value.decorators.filter(isDecorator)
      : undefined,
  };
}

/** A loaded stories file as the site reads it: its meta and each named story. */
export function toModule(value: unknown): StoryModule {
  if (!isObject(value) || !isObject(value.default)) {
    throw new Error("A stories file needs a default export: its meta.");
  }
  const meta = value.default;
  const stories: Record<string, StoryAnnotations> = {};
  for (const [name, story] of Object.entries(value)) {
    if (name !== "default" && isObject(story))
      stories[name] = toAnnotations(story);
  }
  return {
    meta: {
      ...toAnnotations(meta),
      title: typeof meta.title === "string" ? meta.title : undefined,
      component: isElementType(meta.component) ? meta.component : undefined,
    },
    stories,
  };
}

/** The args a story renders with: the meta's, then the story's, then any the reader changed. */
export function getStoryArgs(
  storyModule: StoryModule,
  exportName: string,
  overrides: Args = {},
): Args {
  const story = storyModule.stories[exportName];
  return mapArgs(
    { ...storyModule.meta.argTypes, ...story?.argTypes },
    { ...storyModule.meta.args, ...story?.args, ...overrides },
  );
}

/** Swaps each arg for what its argType's `mapping` says it stands for, as Storybook does. */
export function mapArgs(argTypes: Record<string, ArgType>, args: Args): Args {
  return Object.fromEntries(
    Object.entries(args).map(([name, value]) => {
      const mapping = argTypes[name]?.mapping;
      const key = String(value);
      return [name, mapping && key in mapping ? mapping[key] : value];
    }),
  );
}

/** Renders a story the way Storybook does: its render function, or the meta's component, inside its decorators. */
export function renderStory(
  storyModule: StoryModule,
  exportName: string,
  args: Args,
): ReactNode {
  const story = storyModule.stories[exportName];
  if (!story) return null;
  const context: StoryContext = {
    args,
    argTypes: { ...storyModule.meta.argTypes, ...story.argTypes },
    parameters: { ...storyModule.meta.parameters, ...story.parameters },
    globals: {},
    name: exportName,
    id: exportName,
    viewMode: "story",
  };
  const component = storyModule.meta.component;
  const render: RenderFn =
    story.render ??
    storyModule.meta.render ??
    ((renderArgs) => (component ? createElement(component, renderArgs) : null));
  const decorators = [
    ...(story.decorators ?? []),
    ...(storyModule.meta.decorators ?? []),
  ];
  return decorators.reduce<() => ReactNode>(
    (inner, decorator) => () => decorator(inner, context),
    () => render(args, context),
  )();
}

const CHOICE_CONTROLS = new Set(["select", "radio", "inline-radio", "boolean"]);

/* The meta's args a reader leaves out: style choices and switches, which match the component's
   own defaults. Content the component needs, such as Tabs' items and label, always shows. */
export function getCodeDefaults(storyModule: StoryModule): Args {
  const argTypes = storyModule.meta.argTypes ?? {};
  return Object.fromEntries(
    Object.entries(storyModule.meta.args ?? {}).filter(([name, value]) => {
      const control = argTypes[name]?.control;
      return (
        typeof value === "boolean" ||
        (typeof control === "string" && CHOICE_CONTROLS.has(control))
      );
    }),
  );
}
