"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Menu, X } from "lucide-react";
import { Avatar } from "@/ui/base/avatar";
import { Badge, type BadgeTone } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import { Alert } from "@/ui/components/alert";
import { Card } from "@/ui/components/card";
import { DataTable, type DataColumn } from "@/ui/components/data-table";
import { SearchInput } from "@/ui/components/search-input";
import { UsageMeter } from "@/ui/components/usage-meter";

interface Order {
  id: string;
  cloth: string;
  buyer: string;
  status: string;
  tone: BadgeTone;
}

const ORDERS: Order[] = [
  {
    id: "#1042",
    cloth: "Indigo wrapper",
    buyer: "Adunni Bello",
    status: "Dyeing",
    tone: "warning",
  },
  {
    id: "#1041",
    cloth: "Eleko table cloth",
    buyer: "Kemi Adeyemi",
    status: "Ready",
    tone: "success",
  },
  {
    id: "#1040",
    cloth: "Kampala throw",
    buyer: "Tolu Bakare",
    status: "Collected",
    tone: "neutral",
  },
];

const COLUMNS: DataColumn<Order>[] = [
  {
    id: "order",
    header: "Order",
    cell: (order) => (
      <span className="font-mono text-xs text-muted">{order.id}</span>
    ),
  },
  {
    id: "cloth",
    header: "Cloth",
    rowHeader: true,
    cell: (order) => order.cloth,
  },
  {
    id: "buyer",
    header: "Buyer",
    cell: (order) => (
      <span className="flex items-center gap-2">
        <Avatar
          name={order.buyer}
          size="xs"
          tone="secondary"
          aria-hidden="true"
          className="text-[0.625rem] font-semibold"
        />
        {order.buyer}
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: (order) => (
      <Badge
        tone={order.tone}
        size="sm"
        radius="md"
        className={order.tone === "neutral" ? "text-text" : undefined}
      >
        {order.status}
      </Badge>
    ),
  },
];

const PAGES = ["Overview", "Orders", "Cloths", "Dyers", "Settings"];

const STAT_CARD = "gap-1 border border-border bg-surface-raised";

/** Indigo House, a dye house's dashboard built from Adire's components, which the theme being made dresses. */
export function BuilderPreview() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const openRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  /* flushSync shows the panel before focus moves, since a hidden button can't take focus. */
  const openMenu = () => {
    flushSync(() => setIsMenuOpen(true));
    closeRef.current?.focus();
  };
  const closeMenu = () => {
    setIsMenuOpen(false);
    openRef.current?.focus();
  };
  /* A listener on the shell, not an onKeyDown prop: the shell is a plain div, not a control. */
  const shellRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const shell = shellRef.current;
    if (!isMenuOpen || !shell) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsMenuOpen(false);
      openRef.current?.focus();
    };
    shell.addEventListener("keydown", closeOnEscape);
    return () => shell.removeEventListener("keydown", closeOnEscape);
  }, [isMenuOpen]);

  return (
    <div className="@container flex min-h-[46rem] flex-col text-sm">
      <div
        data-nav={isMenuOpen ? "open" : "closed"}
        ref={shellRef}
        className="group/pp relative flex flex-1"
      >
        <div
          aria-hidden="true"
          onClick={closeMenu}
          className="absolute inset-0 z-20 hidden bg-overlay group-data-[nav=open]/pp:block @3xl:hidden!"
        />
        <div
          id="indigo-house-menu"
          role="group"
          aria-label="Indigo House menu"
          className="absolute inset-y-0 left-0 z-30 hidden w-60 max-w-[85%] shrink-0 flex-col border-r border-border bg-bg-subtle p-4 shadow-4 group-data-[nav=open]/pp:flex @3xl:static @3xl:flex @3xl:w-52 @3xl:max-w-none @3xl:shadow-none"
        >
          <div className="flex items-center gap-2 px-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-accent text-xs font-bold text-on-accent">
              IH
            </span>
            <span className="font-semibold text-heading">Indigo House</span>
            <IconButton
              ref={closeRef}
              label="Close the menu"
              variant="ghost"
              tone="neutral"
              size="xs"
              radius="md"
              onClick={closeMenu}
              className="-mr-2 ml-auto @3xl:hidden [&_svg]:size-4"
            >
              <X />
            </IconButton>
          </div>
          <ul className="mt-6 flex flex-col gap-0.5">
            {PAGES.map((page) => (
              <li
                key={page}
                aria-current={page === "Overview" ? "page" : undefined}
                className="rounded-md px-2.5 py-2 text-muted aria-[current=page]:bg-accent-soft aria-[current=page]:font-medium aria-[current=page]:text-accent-text"
              >
                {page}
              </li>
            ))}
          </ul>
          <UsageMeter
            label="Indigo in the dye pot"
            value={70}
            limit={100}
            summary="70%"
            tone="secondary"
            size="sm"
            thresholds={false}
            className="mt-auto gap-2 rounded-lg [&>div:first-child]:flex-nowrap [&>div:first-child]:gap-x-2 border border-border bg-surface-raised p-3 [&_[data-slot=usage-meter-label]]:font-normal [&_[data-slot=usage-meter-label]]:whitespace-nowrap [&_[data-slot=usage-meter-label]]:text-muted [&_[data-slot=usage-meter-track]]:bg-secondary-soft [&_[data-slot=usage-meter-value]]:font-medium [&_[data-slot=usage-meter-value]]:text-heading"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4 @md:px-5">
            <IconButton
              ref={openRef}
              label="Open the menu"
              aria-expanded={isMenuOpen}
              aria-controls="indigo-house-menu"
              variant="ghost"
              tone="neutral"
              radius="md"
              onClick={openMenu}
              className="-ml-1.5 size-9 shrink-0 @3xl:hidden [&_svg]:size-4.5"
            >
              <Menu />
            </IconButton>
            <span className="flex min-w-0 items-center gap-2 @md:hidden">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent text-xs font-bold text-on-accent">
                IH
              </span>
              <span className="truncate font-semibold text-heading">
                Indigo House
              </span>
            </span>
            <div className="max-w-72 min-w-0 flex-1 @max-md:hidden">
              <SearchInput
                aria-label="Search orders"
                placeholder="Search orders"
                size="sm"
                className="h-9 rounded-md border-border-strong bg-field"
              />
            </div>
            <Button
              variant="soft"
              tone="secondary"
              radius="md"
              className="ml-auto h-9 px-3 @max-md:hidden"
            >
              Export
            </Button>
            <Button radius="md" className="h-9 shrink-0 px-3.5 @max-md:ml-auto">
              New order
            </Button>
          </div>

          <div className="p-4 @md:p-5">
            <h2 className="text-xl font-semibold text-heading">Overview</h2>
            <p className="mt-1 text-muted">Market day is Saturday.</p>
            <Alert
              tone="info"
              icon={false}
              className="mt-4 border border-info-border bg-info-bg px-4 py-3 text-sm text-info-text"
            >
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="flex-1">
                  Six orders are still in the dye pot, and Saturday is market
                  day.
                </span>
                <Button
                  variant="link"
                  tone="info"
                  className="h-auto px-0 font-semibold text-info-text underline"
                >
                  Review orders
                </Button>
              </span>
            </Alert>

            <div className="mt-4 grid grid-cols-2 gap-3 @md:grid-cols-3">
              <Card
                variant="outline"
                elevation="1"
                className={`col-span-2 @md:col-span-1 ${STAT_CARD}`}
              >
                <p className="text-xs text-muted">Orders this week</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-semibold text-heading tabular-nums">
                    128
                  </span>
                  <Badge
                    tone="success"
                    size="sm"
                    radius="md"
                    className="px-1.5"
                  >
                    +12%
                  </Badge>
                </div>
              </Card>
              <Card variant="outline" elevation="1" className={STAT_CARD}>
                <p className="text-xs text-muted">Yards in the dye pot</p>
                <p className="text-2xl font-semibold text-heading tabular-nums">
                  42
                </p>
              </Card>
              <Card variant="outline" elevation="1" className={STAT_CARD}>
                <p className="text-xs text-muted">Ready to collect</p>
                <p className="text-2xl font-semibold text-heading tabular-nums">
                  18
                </p>
              </Card>
            </div>

            <Card
              as="section"
              aria-labelledby="indigo-house-recent"
              variant="outline"
              elevation="1"
              className="mt-4 gap-0 p-0 border border-border bg-surface-raised"
            >
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <h3
                  id="indigo-house-recent"
                  className="text-sm font-semibold text-heading"
                >
                  Recent orders
                </h3>
                <Button variant="link" className="h-auto px-0 font-medium">
                  View all
                </Button>
              </div>
              <DataTable
                caption="Recent orders"
                columns={COLUMNS}
                rows={ORDERS}
                rowKey={(order) => order.id}
                size="lg"
                radius="none"
                footer={false}
                tableClassName="text-sm text-left [&_thead]:bg-bg-subtle [&_thead_tr]:border-b-0 [&_thead_th]:px-4 [&_thead_th]:py-2 [&_thead_th]:text-xs [&_thead_th]:font-medium [&_thead_th]:text-muted [&_tbody_:is(th,td)]:px-4 [&_tbody_:is(th,td)]:py-2.5 [&_tbody_th]:font-normal [&_tbody_th]:text-heading @max-md:[&_:is(th,td):nth-child(1)]:hidden @max-md:[&_:is(th,td):nth-child(3)]:hidden"
              />
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
