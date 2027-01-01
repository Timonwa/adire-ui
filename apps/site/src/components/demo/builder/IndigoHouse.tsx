"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Avatar } from "@/ui/base/avatar";
import { Badge, type BadgeTone } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import { Link } from "@/ui/base/link";
import { List, ListItem } from "@/ui/base/list";
import { Alert } from "@/ui/composites/alert";
import { Card } from "@/ui/composites/card";
import { Stat } from "@/ui/composites/stat";
import {
  DataTable,
  DataTableToolbar,
  type DataColumn,
} from "@/ui/composites/data-table";
import { Drawer } from "@/ui/composites/drawer";
import { useListControls } from "@/ui/composites/list-controls";
import { SearchInput } from "@/ui/composites/search-input";
import { Meter } from "@/ui/composites/meter";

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
    cloth: "Eleko tablecloth",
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
    nowrap: true,
    cell: (order) => (
      <span className="font-mono text-xs text-muted">{order.id}</span>
    ),
  },
  {
    id: "cloth",
    header: "Cloth",
    rowHeader: true,
    nowrap: true,
    cell: (order) => order.cloth,
  },
  {
    id: "buyer",
    header: "Buyer",
    nowrap: true,
    cell: (order) => (
      <span className="flex items-center gap-2">
        <Avatar
          name={order.buyer}
          size="xs"
          tone="secondary"
          aria-hidden="true"
        />
        {order.buyer}
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: (order) => <Badge tone={order.tone}>{order.status}</Badge>,
  },
];

const PAGES = ["Overview", "Orders", "Cloths", "Dyers", "Settings"];

/* The sample app has one page, so its links go nowhere. */
function DemoLink({ children }: { children: string }) {
  return (
    <Link
      href="#orders"
      variant="underline"
      onClick={(event) => event.preventDefault()}
    >
      {children}
    </Link>
  );
}

function BrandMark() {
  return (
    <Avatar
      name="Indigo House"
      variant="solid"
      tone="primary"
      size="sm"
      radius="md"
      aria-hidden="true"
    />
  );
}

/** The dye house's pages and the indigo left, in the wide sidebar and in the drawer alike. */
function HouseMenu() {
  return (
    <div className="flex flex-1 flex-col">
      <List marker="none" size="xs">
        {PAGES.map((page) => (
          <ListItem key={page}>
            <Button
              variant={page === "Overview" ? "soft" : "ghost"}
              tone={page === "Overview" ? "primary" : "neutral"}
              fullWidth
              justify="start"
              aria-current={page === "Overview" ? "page" : undefined}
            >
              {page}
            </Button>
          </ListItem>
        ))}
      </List>
      <Card size="sm" className="mt-auto">
        <Meter
          label="Indigo left"
          value={70}
          limit={100}
          formatValue={(amount) => `${amount}%`}
          summary="70%"
          tone="secondary"
          size="sm"
        />
      </Card>
    </div>
  );
}

/** Indigo House, a dye house's dashboard built only from Adire UI's components, which the theme being made dresses. */
export function IndigoHouse() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const orderList = useListControls({});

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
          onOpenChange={setIsMenuOpen}
          title="Indigo House"
          edge="start"
          depth="xs"
          size="sm"
        >
          <nav aria-label="Indigo House" className="flex min-h-full flex-col">
            <HouseMenu />
          </nav>
        </Drawer>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-2 @md:px-5">
            <IconButton
              label="Open the menu"
              aria-haspopup="dialog"
              aria-expanded={isMenuOpen}
              edge="start"
              onClick={() => setIsMenuOpen(true)}
              className="shrink-0 @3xl:hidden"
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
              />
            </div>
            <Button
              variant="soft"
              tone="secondary"
              className="ms-auto @max-md:hidden"
            >
              Export
            </Button>
            <Button className="shrink-0 @max-md:ms-auto">New order</Button>
          </div>

          <main className="p-4 @md:p-5">
            <h1 className="text-xl font-semibold text-heading">Overview</h1>
            <Alert
              title="Six orders are still in the dye pot"
              actions={
                <>
                  <Button size="sm">Review orders</Button>
                  <Button size="sm" variant="ghost">
                    Remind me later
                  </Button>
                </>
              }
              className="mt-4"
            >
              Rinse them by Friday so they dry in time.
            </Alert>

            <div className="mt-4 grid grid-cols-2 gap-3 @md:grid-cols-3">
              <Stat label="Orders this week" value="128" variant="raised" />
              <Stat label="Yards dyed this week" value="42" variant="raised" />
              <Stat label="Ready to collect" value="18" variant="raised" />
            </div>

            <Card elevation="1" className="mt-4">
              <DataTable
                list={orderList}
                toolbar={
                  <DataTableToolbar list={orderList} title="Recent orders">
                    <DemoLink>View all orders</DemoLink>
                  </DataTableToolbar>
                }
                caption="Recent orders"
                columns={COLUMNS}
                rows={ORDERS}
                rowKey={(order) => order.id}
                headerFilled
                pageBar={false}
              />
            </Card>
          </main>
        </div>
      </div>
    </div>
  );
}
