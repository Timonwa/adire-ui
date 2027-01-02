"use client";

import { useId, useRef, useState } from "react";
import type {
  ComponentProps,
  CSSProperties,
  KeyboardEvent,
  ReactNode,
} from "react";
import { getRowClasses } from "@/lib/utils/button-classes";
import { cn } from "@/lib/utils/cn";
import { getArrowKeyIndex, getNodeText, isRightToLeft } from "@/lib/utils/dom";
import {
  LABEL_TONE_CLASSES,
  TEXT_CLASSES,
  type Size,
  OPTION_DISABLED,
  ROW_ICON,
  TINT_HOVER_TONE_CLASSES,
} from "@/lib/utils/scales";
import { useControllableState } from "@/lib/utils/state";

/** A value of `size`: the rows' padding and text, from `xs` to `3xl`. */
export type TreeSize = Size;

/** One item in the tree, with its own items under it. */
export interface TreeNode {
  /** A unique id for the item, with no spaces in it. `selected`, `expanded`, and the callbacks use it. */
  id: string;
  /** The item's text. It also names the item for screen readers, and typing its first letters moves to it. */
  label: ReactNode;
  /** An icon before the label, such as a folder, sized to match `size`. Add `aria-hidden` to it, because the label names the item. */
  icon?: ReactNode;
  /** The items under this one, which make it open and close. With an empty list, it doesn't. */
  children?: readonly TreeNode[];
  /** Stops the reader selecting the item. The arrow keys still reach it, and its own items still open and close. */
  disabled?: boolean;
}

const ROW: Record<TreeSize, string> = {
  xs: "py-0.5 pe-2",
  sm: "py-1 pe-2",
  md: "py-1.5 pe-3",
  lg: "py-2 pe-3",
  xl: "py-2.5 pe-4",
  "2xl": "py-3 pe-4",
  "3xl": "py-3.5 pe-5",
};

interface VisibleNode {
  node: TreeNode;
  parentId: string | null;
}

/* The items the keys move through: every item whose ancestors are all open, in order. */
function visibleNodes(
  nodes: readonly TreeNode[],
  expanded: readonly string[],
  parentId: string | null = null,
): VisibleNode[] {
  return nodes.flatMap((node) => [
    { node, parentId },
    ...(node.children && expanded.includes(node.id)
      ? visibleNodes(node.children, expanded, node.id)
      : []),
  ]);
}

/** Tree's props, plus every other `<ul>` attribute, which goes to the tree. */
export interface TreeProps extends Omit<
  ComponentProps<"ul">,
  "children" | "onSelect"
> {
  /** The items at the top level, in order, each with its own items in `children`. */
  items: readonly TreeNode[];
  /** The tree's name for screen readers, such as "Pattern files". It isn't shown. */
  label: string;
  /** The ids of the open items, to control them. Pair it with `onExpandedChange`. */
  expanded?: string[];
  /**
   * The ids of the items open at first, when you don't pass `expanded`.
   * @default []
   */
  defaultExpanded?: string[];
  /** Called with the ids of every open item when the reader opens or closes one. */
  onExpandedChange?: (expanded: string[]) => void;
  /** The id of the selected item, to control it, or `""` for none. Pair it with `onSelectedChange`. */
  selected?: string;
  /**
   * The id of the item selected at first, when you don't pass `selected`. Open the items around it with `defaultExpanded`.
   * @default ""
   */
  defaultSelected?: string;
  /** Called with an item's id when the reader selects it, with Enter, Space, or a click. Selecting the same item again doesn't call it. */
  onSelectedChange?: (id: string) => void;
  /** Sets the rows' padding and text size together. Icons follow the text. */
  size?: TreeSize;
}

/**
 * A tree of items that open and close, such as folders of pattern files. It's the ARIA
 * tree view pattern: one Tab stop, Up and Down through the items that show, Right to open or
 * go in, Left to close or go up, typing to jump, and Enter or Space to select.
 */
export function Tree({
  items,
  label,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  selected: selectedProp,
  defaultSelected = "",
  onSelectedChange,
  size = "md",
  className,
  ...props
}: TreeProps) {
  const id = useId();
  const itemRefs = useRef(new Map<string, HTMLLIElement | null>());
  const typed = useRef({ query: "", at: 0 });
  const [expanded, setExpanded] = useControllableState(expandedProp, {
    defaultValue: defaultExpanded,
    onValueChange: onExpandedChange,
  });
  const [selected, setSelected] = useControllableState(selectedProp, {
    defaultValue: defaultSelected,
    onValueChange: onSelectedChange,
  });
  const visible = visibleNodes(items, expanded);
  /* The one Tab stop: the item focused last, or the selected one, or the first. */
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const tabStop =
    visible.find((entry) => entry.node.id === focusedId)?.node.id ??
    visible.find((entry) => entry.node.id === selected)?.node.id ??
    visible[0]?.node.id;

  const focusItem = (itemId: string | undefined) => {
    if (itemId === undefined) return;
    setFocusedId(itemId);
    itemRefs.current.get(itemId)?.focus();
  };

  const toggle = (itemId: string, open: boolean) => {
    const isOpen = expanded.includes(itemId);
    if (open === isOpen) return;
    setExpanded(
      open
        ? [...expanded, itemId]
        : expanded.filter((other) => other !== itemId),
    );
  };

  const select = (node: TreeNode) => {
    if (!node.disabled && node.id !== selected) setSelected(node.id);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLLIElement>, node: TreeNode) => {
    /* Each item handles its own keys; the parents it sits inside leave them alone. */
    if (event.target !== event.currentTarget) return;
    const at = visible.findIndex((entry) => entry.node.id === node.id);
    const entry = visible[at];
    if (!entry) return;
    const next = getArrowKeyIndex(event, {
      from: at,
      count: visible.length,
      orientation: "vertical",
      loop: false,
    });
    if (next !== null) {
      event.preventDefault();
      focusItem(visible[next]?.node.id);
      return;
    }
    /* In and out of a branch follow the reading direction. */
    const rtl = isRightToLeft(event.currentTarget);
    const inward = rtl ? "ArrowLeft" : "ArrowRight";
    const outward = rtl ? "ArrowRight" : "ArrowLeft";
    const isBranch = Boolean(node.children?.length);
    const isOpen = expanded.includes(node.id);
    switch (event.key) {
      case inward:
        event.preventDefault();
        if (isBranch && !isOpen) toggle(node.id, true);
        else if (isBranch) focusItem(node.children?.[0]?.id);
        break;
      case outward:
        event.preventDefault();
        if (isBranch && isOpen) toggle(node.id, false);
        else if (entry.parentId) focusItem(entry.parentId);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        select(node);
        break;
      default: {
        if (event.key.length !== 1 || event.metaKey || event.ctrlKey) return;
        /* The event's own time, so render stays pure. */
        const now = event.timeStamp;
        typed.current.query =
          now - typed.current.at > 700
            ? event.key.toLowerCase()
            : typed.current.query + event.key.toLowerCase();
        typed.current.at = now;
        const query = typed.current.query;
        for (let offset = 1; offset <= visible.length; offset++) {
          const candidate = visible[(at + offset) % visible.length];
          if (
            candidate &&
            getNodeText(candidate.node.label).toLowerCase().startsWith(query)
          ) {
            focusItem(candidate.node.id);
            break;
          }
        }
      }
    }
  };

  const renderNodes = (nodes: readonly TreeNode[], level: number): ReactNode =>
    nodes.map((node) => {
      const isBranch = Boolean(node.children?.length);
      const isOpen = isBranch && expanded.includes(node.id);
      const isSelected = node.id === selected;
      const labelId = `${id}-${node.id}`;
      return (
        <li
          key={node.id}
          ref={(element) => {
            itemRefs.current.set(node.id, element);
          }}
          role="treeitem"
          /* One item: its row, and the group of items under it while it's open. */
          data-slot="tree-item"
          /* Named by its own label, not by the items inside it. */
          aria-labelledby={labelId}
          aria-expanded={isBranch ? isOpen : undefined}
          aria-selected={isSelected}
          aria-disabled={node.disabled || undefined}
          tabIndex={node.id === tabStop ? 0 : -1}
          onKeyDown={(event) => onKeyDown(event, node)}
          onFocus={(event) => {
            if (event.target === event.currentTarget) setFocusedId(node.id);
          }}
          className="outline-hidden"
        >
          <div
            /* The item's row: the arrow, the icon, and the label. */
            data-slot="tree-item-row"
            onClick={() => {
              focusItem(node.id);
              if (isBranch) toggle(node.id, !isOpen);
              select(node);
            }}
            style={
              {
                "--tree-indent": `${(level - 1) * 1.25 + 0.25}rem`,
              } as CSSProperties
            }
            className={getRowClasses({
              className: cn(
                "cursor-pointer gap-1.5",
                ROW_ICON,
                /* Indented by the item's level, with room for the arrow at the first. */
                "ps-(--tree-indent)",
                /* The ring on the row, not the whole item, which holds the items under it too. */
                "[li:focus-visible>&]:outline-2 [li:focus-visible>&]:-outline-offset-2 [li:focus-visible>&]:outline-border-focus",
                isSelected && [
                  "font-medium hover:text-accent-text",
                  LABEL_TONE_CLASSES.soft.primary,
                  TINT_HOVER_TONE_CLASSES.primary,
                ],
                node.disabled && [
                  OPTION_DISABLED,
                  "hover:bg-transparent hover:text-subtle",
                ],
                ROW[size],
              ),
            })}
          >
            <span
              aria-hidden="true"
              className="inline-flex w-[1.1em] shrink-0 justify-center text-subtle"
            >
              {isBranch && (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={cn(
                    "size-[1em] transition-transform duration-fast rtl:-scale-x-100",
                    isOpen && "rotate-90 rtl:-rotate-90",
                  )}
                >
                  <path d="m9 6 6 6-6 6" />
                </svg>
              )}
            </span>
            {node.icon}
            <span
              id={labelId}
              /* The item's label, which names it. */
              data-slot="tree-item-label"
              className="truncate"
            >
              {node.label}
            </span>
          </div>
          {isOpen && node.children && (
            <ul
              role="group"
              /* The items under an open item. */
              data-slot="tree-group"
            >
              {renderNodes(node.children, level + 1)}
            </ul>
          )}
        </li>
      );
    });

  return (
    <ul
      {...props}
      role="tree"
      aria-label={label}
      /* The tree. It takes `className`. */
      data-slot="tree"
      className={cn("flex flex-col", TEXT_CLASSES[size], className)}
    >
      {renderNodes(items, 1)}
    </ul>
  );
}
