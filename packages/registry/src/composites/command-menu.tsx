"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, ReactNode } from "react";
import { CloseButton } from "@/ui/base/close-button";
import { Kbd } from "@/ui/base/kbd";
import { Spinner } from "@/ui/base/spinner";
import { Modal } from "@/ui/composites/modal";
import { cn } from "@/lib/utils/cn";
import { useControllableState } from "@/lib/utils/state";
import {
  TEXT_CLASSES,
  TEXT_SUPPORTING_CLASSES,
  type SelectOption,
  type PanelWidth,
  type Size,
  BARE_INPUT,
  FIELD_BUTTON_SIZE_FOR,
  OPTION_GROUP_DIVIDER,
  OPTION_GROUP_LABEL,
} from "@/lib/utils/scales";
import {
  ListOption,
  OPTION_PADDING,
  flattenOptions,
  getOptionText,
  moveActiveOption,
  scrollOptionIntoView,
  type ListOptionSlots,
} from "@/ui/composites/listbox-shared";

/** A value of `size`: the search text and the commands' padding and text, from `xs` to `3xl`. */
export type CommandMenuSize = Size;

/** A value of `width`: the menu's maximum width, from `xs` to `3xl`. */
export type CommandMenuWidth = PanelWidth;

/** One command: an option with words to find it by, a shortcut to show, and what it does. */
export interface CommandMenuItem extends SelectOption {
  /** More words the search matches, such as "colour" for a "Change the dye" command. */
  keywords?: readonly string[];
  /** The command's own keyboard shortcut, shown at its end, such as "⌘ D". Handling it is your app's job. */
  shortcut?: ReactNode;
  /** The page the command opens, through your router's link. The reader can also open it in a new tab, which leaves the menu open. */
  href?: string;
  /** Runs when the reader chooses the command, before the menu closes. */
  onSelect?: () => void;
}

/** Commands listed under one heading. */
export interface CommandMenuGroup {
  /** The group's heading. */
  label: ReactNode;
  /** The commands in the group, in order. */
  options: readonly CommandMenuItem[];
}

/** Decides whether a command shows for the typed text. It isn't called while the search is empty. */
export type CommandMenuFilter = (
  item: CommandMenuItem,
  text: string,
) => boolean;

/** The words CommandMenu shows and reads, so they can be in your app's language. */
export interface CommandMenuLabels {
  /** The word beside the Enter key in the footer. */
  choose: string;
  /** The close button's accessible name, and the word beside the Esc key in the footer. */
  close: string;
  /** Shown when no command matches the search. */
  empty: string;
  /** Shown in place of the commands while `loading`, until there are some to show. */
  loading: string;
  /** What a screen reader hears after typing, from how many commands match. */
  matches: (count: number) => string;
  /** The word beside the arrow keys in the footer. */
  move: string;
  /** The search field's accessible name. */
  search: string;
}

/** The English words, which `labels` overrides one by one. */
export const DEFAULT_COMMAND_MENU_LABELS: CommandMenuLabels = {
  choose: "Choose",
  close: "Close",
  empty: "No commands found",
  loading: "Loading…",
  matches: (count) => (count === 1 ? "1 result" : `${count} results`),
  move: "Move",
  search: "Search commands",
};

/* The slots of each command's parts, which the shared list draws. */
const OPTION_SLOTS: ListOptionSlots = {
  option: {
    /* One command in the list. */
    "data-slot": "command-menu-item",
  },
  label: {
    /* The command's label. */
    "data-slot": "command-menu-item-label",
  },
  description: {
    /* The command's second line, from its `description`. */
    "data-slot": "command-menu-item-description",
  },
  indicator: {
    /* The box at the command's end, empty since a command is run, not chosen. */
    "data-slot": "command-menu-item-indicator",
  },
};

function isGroup(
  item: CommandMenuItem | CommandMenuGroup,
): item is CommandMenuGroup {
  return "options" in item;
}

/* With one of these keys held, the browser opens a link beside this page. */
const opensNewTab = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey;

/** The default filter: every typed word is in the command's text or keywords, in any order, ignoring case. Call it in a `filter` of your own to match more than those. */
export const matchCommand: CommandMenuFilter = (item, text) => {
  const haystack = [getOptionText(item), ...(item.keywords ?? [])]
    .join(" ")
    .toLocaleLowerCase();
  return text
    .toLocaleLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
};

/** CommandMenu's props. It takes only these: no other attribute reaches the dialog. */
export interface CommandMenuProps {
  /** Whether the menu is open. Set it from your own state, or let `shortcut` open it. */
  open: boolean;
  /** Called with `true` when `shortcut` opens the menu and `false` when it closes. Pass your state's setter. */
  onOpenChange: (open: boolean) => void;
  /** The commands, in order. Put a group in the array to list its commands under a heading. */
  items: readonly (CommandMenuItem | CommandMenuGroup)[];
  /** Called with a command's `value` when the reader chooses it, after its own `onSelect`. */
  onSelect?: (value: string) => void;
  /** The typed text, to control it, such as to fetch results for it. Pair it with `onInputValueChange`. */
  inputValue?: string;
  /** Called with the typed text as the reader types, and with `""` when the menu closes. */
  onInputValueChange?: (text: string) => void;
  /**
   * Which commands show for the typed text. Pass `false` when you search yourself, such as
   * on a server, and the menu shows `items` as given.
   * @default matchCommand
   */
  filter?: CommandMenuFilter | false;
  /** Shows that results are arriving: a spinner beside the search field, and `labels.loading` when there are no commands to show. Commands already in the list stay. */
  loading?: boolean;
  /**
   * What shows in place of the commands when there are none, such as a hint before the reader types.
   * @default labels.empty
   */
  empty?: ReactNode;
  /** The key that opens the menu, and closes it again, when the reader presses it with Cmd or Ctrl anywhere on the page, such as `"k"`. */
  shortcut?: string;
  /**
   * The menu's accessible name.
   * @default "Command menu"
   */
  label?: string;
  /** The text in the search field while it's empty. */
  placeholder?: string;
  /**
   * The row under the commands, which stays in place while they scroll. By default it shows
   * the keys that move, choose, and close, except on a touch screen. Pass your own content
   * to replace them, or `null` for no footer.
   */
  footer?: ReactNode;
  /** Sets the search text, and the commands' and footer's padding and text. */
  size?: CommandMenuSize;
  /** The menu's maximum width, for long commands or descriptions. It doesn't change the text size, which `size` sets. */
  width?: CommandMenuWidth;
  /** The words CommandMenu shows and reads, merged over `DEFAULT_COMMAND_MENU_LABELS`. */
  labels?: Partial<CommandMenuLabels>;
  /** Classes for the panel. */
  className?: string;
}

/**
 * A command palette: a search field over a list of commands in a modal, such as "New
 * pattern" or "Go to orders". Typing narrows the list by each word, the arrows move, and
 * Enter runs the command and closes the menu. A footer shows those keys. `shortcut` opens
 * it from anywhere. `filter={false}` hands the searching to you, for results from a server.
 */
export function CommandMenu({
  open,
  onOpenChange,
  items,
  onSelect,
  inputValue,
  onInputValueChange,
  filter = matchCommand,
  loading = false,
  empty,
  shortcut,
  label = "Command menu",
  placeholder = "Type a command or search…",
  footer,
  size = "md",
  width = "md",
  labels,
  className,
}: CommandMenuProps) {
  const words = { ...DEFAULT_COMMAND_MENU_LABELS, ...labels };
  const showsKeys = footer === undefined;
  const hasFooter = footer !== null && footer !== false;
  const keyHints = [
    { keys: ["↑", "↓"], word: words.move },
    { keys: ["↵"], word: words.choose },
    { keys: ["Esc"], word: words.close },
  ];
  const listId = `${useId()}-list`;
  const listRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useControllableState(inputValue, {
    defaultValue: "",
    onValueChange: onInputValueChange,
  });
  const [activeIndex, setActiveIndex] = useState(0);

  const query = text.trim();
  const isMatch = (item: CommandMenuItem) =>
    filter === false || query === "" || filter(item, query);
  const shown = items.flatMap(
    (item): (CommandMenuItem | CommandMenuGroup)[] => {
      if (!isGroup(item)) return isMatch(item) ? [item] : [];
      const kept = item.options.filter(isMatch);
      return kept.length > 0 ? [{ ...item, options: kept }] : [];
    },
  );
  const commands = flattenOptions(shown);
  /* Kept in range as the list narrows, so Enter always has a command to run. */
  const active = Math.min(activeIndex, Math.max(commands.length - 1, 0));

  useEffect(() => {
    scrollOptionIntoView(listRef.current, active);
  }, [active]);

  const onShortcut = useEffectEvent((event: globalThis.KeyboardEvent) => {
    if (
      shortcut &&
      event.key.toLowerCase() === shortcut.toLowerCase() &&
      (event.metaKey || event.ctrlKey)
    ) {
      event.preventDefault();
      onOpenChange(!open);
    }
  });
  useEffect(() => {
    const listener = (event: globalThis.KeyboardEvent) => onShortcut(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const close = () => {
    onOpenChange(false);
    setText("");
    setActiveIndex(0);
  };

  const run = (index: number) => {
    const command = commands[index];
    if (!command || command.disabled) return;
    command.onSelect?.();
    onSelect?.(command.value);
    close();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const moved = moveActiveOption(commands, active, event.key);
    /* Home and End stay with the text, so the reader can edit the search. */
    if (moved !== null && event.key !== "Home" && event.key !== "End") {
      event.preventDefault();
      setActiveIndex(Math.max(moved, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      /* A click, so a command with an `href` goes through your router's link. */
      listRef.current
        ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
        ?.click();
    }
  };

  const renderCommand = (command: CommandMenuItem) => {
    const index = commands.indexOf(command);
    return (
      <ListOption
        key={command.value}
        option={command}
        index={index}
        listId={listId}
        isActive={index === active}
        isSelected={false}
        size={size}
        slots={OPTION_SLOTS}
        end={
          command.shortcut != null ? <Kbd>{command.shortcut}</Kbd> : undefined
        }
        href={command.href}
        onChoose={(event) => {
          if (command.href !== undefined && opensNewTab(event)) return;
          run(index);
        }}
        onHover={() => setActiveIndex(index)}
      />
    );
  };

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
      label={label}
      padded={false}
      /* It sits beside the search field instead, in the menu's own row. */
      hideClose
      width={width}
      /* Near the top rather than centered, so the list grows down without the field moving. */
      className={cn("mt-[12vh] self-start", className)}
    >
      <div
        /* The search field and the commands under it. */
        data-slot="command-menu"
        className={cn("flex flex-col", TEXT_CLASSES[size])}
      >
        <div className="flex items-center border-b border-border pe-2">
          <input
            /* The search field, a combobox whose list is always open. */
            data-slot="command-menu-search"
            data-initial-focus=""
            type="text"
            role="combobox"
            aria-label={words.search}
            aria-autocomplete="list"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={
              commands[active] ? `${listId}-${active}` : undefined
            }
            aria-busy={loading || undefined}
            autoComplete="off"
            placeholder={placeholder}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            className={cn(
              /* The panel draws the frame, so the field is a bare line. */
              `${BARE_INPUT} min-w-0 flex-1`,
              OPTION_PADDING[size],
              "py-3",
            )}
          />
          {loading && <Spinner className="me-2 size-[1em] text-muted" />}
          <CloseButton
            /* The close button. */
            data-slot="command-menu-close"
            label={words.close}
            size={FIELD_BUTTON_SIZE_FOR[size]}
            onClick={close}
          />
        </div>
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          /* The commands that match the search. */
          data-slot="command-menu-list"
          aria-label={label}
          className="max-h-80 overflow-y-auto p-1"
        >
          {shown.map((item, groupIndex) => {
            if (!isGroup(item)) return renderCommand(item);
            const groupId = `${listId}-group-${groupIndex}`;
            return (
              <div
                key={groupId}
                role="group"
                aria-labelledby={groupId}
                /* Commands under one heading. */
                data-slot="command-menu-group"
                className={groupIndex > 0 ? OPTION_GROUP_DIVIDER : undefined}
              >
                <div
                  id={groupId}
                  /* The group's heading, which names it. */
                  data-slot="command-menu-group-label"
                  className={cn(OPTION_GROUP_LABEL, OPTION_PADDING[size])}
                >
                  {item.label}
                </div>
                {item.options.map(renderCommand)}
              </div>
            );
          })}
        </div>
        {/* Always here, because a screen reader only hears a live region change. */}
        <div
          /* The live region that says how many commands match, or that none do. */
          data-slot="command-menu-status"
          role="status"
        >
          {commands.length === 0 ? (
            <div
              /* The message shown when there are no commands. */
              data-slot="command-menu-empty"
              className={cn(
                "text-center text-muted",
                OPTION_PADDING[size],
                "py-6",
              )}
            >
              {loading ? words.loading : (empty ?? words.empty)}
            </div>
          ) : (
            query !== "" &&
            !loading && (
              <span className="sr-only">{words.matches(commands.length)}</span>
            )
          )}
        </div>
        {hasFooter && (
          <div
            /* The row under the commands, with the keys or your own content. */
            data-slot="command-menu-footer"
            /* A screen reader already says how to use the list, and would read the arrows as symbols. */
            aria-hidden={showsKeys || undefined}
            className={cn(
              "flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border text-muted",
              TEXT_SUPPORTING_CLASSES[size],
              OPTION_PADDING[size],
              /* A touch screen has no keys to press. */
              showsKeys && "pointer-coarse:hidden",
            )}
          >
            {showsKeys
              ? keyHints.map(({ keys, word }) => (
                  <span
                    key={keys[0]}
                    className="inline-flex items-center gap-1"
                  >
                    {keys.map((key) => (
                      <Kbd key={key}>{key}</Kbd>
                    ))}
                    {word}
                  </span>
                ))
              : footer}
          </div>
        )}
      </div>
    </Modal>
  );
}
