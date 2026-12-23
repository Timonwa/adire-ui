"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Avatar } from "@adire/release/ui/base/avatar";
import { Badge, type BadgeTone } from "@adire/release/ui/base/badge";
import { Button } from "@adire/release/ui/base/button";
import { IconButton } from "@adire/release/ui/base/icon-button";
import { Alert } from "@adire/release/ui/components/alert";
import { Card } from "@adire/release/ui/components/card";
import {
  DataTable,
  type DataColumn,
} from "@adire/release/ui/components/data-table";
import { Drawer } from "@adire/release/ui/components/drawer";
import { SearchInput } from "@adire/release/ui/components/search-input";
import { UsageMeter } from "@adire/release/ui/components/usage-meter";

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

function BrandMark() {
  return (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent text-xs font-bold text-on-accent">
      IH
    </span>
  );
}

/** The dye house's pages and the indigo left, in the wide sidebar and in the drawer alike. */
function HouseMenu() {
  return (
    <div className="flex flex-1 flex-col">
      <ul className="flex flex-col gap-0.5">
        {PAGES.map((page) => (
          <li key={page}>
            <Button
              variant="ghost"
              tone="neutral"
              radius="md"
              fullWidth
              aria-current={page === "Overview" ? "page" : undefined}
              className="justify-start px-2.5 font-normal text-muted aria-[current=page]:bg-accent-soft aria-[current=page]:font-medium aria-[current=page]:text-accent-text"
            >
              {page}
            </Button>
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
        className="mt-auto gap-2 rounded-lg border border-border bg-surface-raised p-3 [&>div:first-child]:flex-nowrap [&>div:first-child]:gap-x-2 [&_[data-slot=usage-meter-label]]:font-normal [&_[data-slot=usage-meter-label]]:whitespace-nowrap [&_[data-slot=usage-meter-label]]:text-muted [&_[data-slot=usage-meter-track]]:bg-secondary-soft [&_[data-slot=usage-meter-value]]:font-medium [&_[data-slot=usage-meter-value]]:text-heading"
      />
    </div>
  );
}

/** Indigo House, a dye house's dashboard built only from the latest release's components, which the theme being made dresses. */
export function IndigoHouse() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="@container flex min-h-dvh flex-col text-sm">
      <div className="flex flex-1">
        <nav
          aria-label="Indigo House"
          className="hidden w-52 shrink-0 flex-col gap-6 border-e border-border bg-bg-subtle p-4 @3xl:flex"
        >
          <span className="flex items-center gap-2 px-2">
            <BrandMark />
            <span className="font-semibold text-heading">Indigo House</span>
          </span>
          <HouseMenu />
        </nav>
        {/* Below the wide layout the menu is a drawer from the start edge, as a phone shows it. */}
        <Drawer
          open={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          title="Indigo House"
          edge="start"
          depth="xs"
          size="sm"
          className="bg-bg-subtle"
        >
          <nav aria-label="Indigo House" className="flex min-h-full flex-col">
            <HouseMenu />
          </nav>
        </Drawer>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4 @md:px-5">
            <IconButton
              label="Open the menu"
              aria-haspopup="dialog"
              aria-expanded={isMenuOpen}
              variant="ghost"
              tone="neutral"
              radius="md"
              onClick={() => setIsMenuOpen(true)}
              className="-ms-1.5 size-9 shrink-0 @3xl:hidden [&_svg]:size-4.5"
            >
              <Menu />
            </IconButton>
            <span className="flex min-w-0 items-center gap-2 @md:hidden">
              <BrandMark />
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
              className="ms-auto h-9 px-3 @max-md:hidden"
            >
              Export
            </Button>
            <Button radius="md" className="h-9 shrink-0 px-3.5 @max-md:ms-auto">
              New order
            </Button>
          </div>

          <main className="p-4 @md:p-5">
            <h1 className="text-xl font-semibold text-heading">Overview</h1>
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
              className="mt-4 gap-0 border border-border bg-surface-raised p-0"
            >
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <h2
                  id="indigo-house-recent"
                  className="text-sm font-semibold text-heading"
                >
                  Recent orders
                </h2>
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
                tableClassName="text-sm text-start [&_:is(th,td)]:whitespace-nowrap [&_thead]:bg-bg-subtle [&_thead_tr]:border-b-0 [&_thead_th]:px-4 [&_thead_th]:py-2 [&_thead_th]:text-xs [&_thead_th]:font-medium [&_thead_th]:text-muted [&_tbody_:is(th,td)]:px-4 [&_tbody_:is(th,td)]:py-2.5 [&_tbody_th]:font-normal [&_tbody_th]:text-heading"
              />
            </Card>
          </main>
        </div>
      </div>
    </div>
  );
}
