"use client";

import { useState } from "react";
import { Badge } from "@/ui/base/badge";
import {
  DataTable,
  DataTableFilter,
  DataTableSearch,
  DataTableToolbar,
  type DataColumn,
} from "@/ui/components/data-table";
import { DEFAULT_LIST_LABELS } from "@/ui/components/data-table-shared";
import {
  getFilterValues,
  useListControls,
} from "@/ui/components/list-controls-shared";
import { useSequence } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import {
  ComponentDemoPanel,
  DemoStateSwitch,
  quote,
} from "./ComponentDemoPanel";

type OrderStatus = "ready" | "dyeing";

interface Order {
  id: string;
  cloth: string;
  buyer: string;
  collectBy: string;
  collectLabel: string;
  status: OrderStatus;
}

const ORDERS: Order[] = [
  {
    id: "A-1041",
    cloth: "Alabere, two-tone",
    buyer: "Tunde Okafor",
    collectBy: "2027-01-08",
    collectLabel: "Fri 8 Jan",
    status: "ready",
  },
  {
    id: "A-1042",
    cloth: "Eleko, indigo",
    buyer: "Bisi Adeyemi",
    collectBy: "2027-01-09",
    collectLabel: "Sat 9 Jan",
    status: "dyeing",
  },
  {
    id: "A-1043",
    cloth: "Oniko, tied",
    buyer: "Ngozi Eze",
    collectBy: "2027-01-11",
    collectLabel: "Mon 11 Jan",
    status: "ready",
  },
  {
    id: "A-1044",
    cloth: "Alabere, indigo",
    buyer: "Kemi Balogun",
    collectBy: "2027-01-12",
    collectLabel: "Tue 12 Jan",
    status: "dyeing",
  },
  {
    id: "A-1045",
    cloth: "Eleko, starch",
    buyer: "Femi Ogunleye",
    collectBy: "2027-01-13",
    collectLabel: "Wed 13 Jan",
    status: "ready",
  },
  {
    id: "A-1046",
    cloth: "Oniko, sewn",
    buyer: "Amaka Obi",
    collectBy: "2027-01-14",
    collectLabel: "Thu 14 Jan",
    status: "dyeing",
  },
  {
    id: "A-1047",
    cloth: "Alabere, deep blue",
    buyer: "Yemi Alade",
    collectBy: "2027-01-15",
    collectLabel: "Fri 15 Jan",
    status: "ready",
  },
  {
    id: "A-1048",
    cloth: "Eleko, pale",
    buyer: "Chidi Nwosu",
    collectBy: "2027-01-16",
    collectLabel: "Sat 16 Jan",
    status: "dyeing",
  },
  {
    id: "A-1049",
    cloth: "Oniko, folded",
    buyer: "Sade Bello",
    collectBy: "2027-01-18",
    collectLabel: "Mon 18 Jan",
    status: "ready",
  },
];

const STATUS_OPTIONS = [
  { value: "ready", label: "Ready" },
  { value: "dyeing", label: "Dyeing" },
];

const STATUS_BADGE: Record<
  OrderStatus,
  { tone: "success" | "warning"; label: string }
> = {
  ready: { tone: "success", label: "Ready" },
  dyeing: { tone: "warning", label: "Dyeing" },
};

const COLUMNS: DataColumn<Order>[] = [
  {
    id: "cloth",
    header: "Cloth",
    cell: (order) => order.cloth,
    rowHeader: true,
    sortable: true,
    nowrap: true,
  },
  { id: "buyer", header: "Buyer", cell: (order) => order.buyer, nowrap: true },
  {
    id: "collectBy",
    header: "Collect by",
    cell: (order) => <span className="tabular-nums">{order.collectLabel}</span>,
    sortable: true,
    nowrap: true,
  },
  {
    id: "status",
    header: "Status",
    cell: (order) => (
      <Badge
        tone={STATUS_BADGE[order.status].tone}
        className="px-2 py-0.5 text-xs"
      >
        {STATUS_BADGE[order.status].label}
      </Badge>
    ),
  },
];

const STATES = [
  { value: "results", label: "Results" },
  { value: "filtered", label: "Filtered" },
  { value: "empty", label: "Empty" },
  { value: "loading", label: "Loading" },
];

const NO_MATCH_SEARCH = "adinkra";
const LOADING_LABEL = "Loading orders";
const SPIN_MS = 4000;

const matchOrders = (search: string, statuses: string[]) => {
  const query = search.trim().toLowerCase();
  return ORDERS.filter(
    (order) =>
      (query === "" ||
        `${order.cloth} ${order.buyer}`.toLowerCase().includes(query)) &&
      (statuses.length === 0 || statuses.includes(order.status)),
  );
};

/** A live DataTable: the state switch drives the same list the search and Status filter do. */
export function OrdersTableDemo() {
  const [loading, setLoading] = useState(false);
  /* The spinner stills after a few seconds: nothing may move on its own past five (WCAG 2.2.2). */
  const { isDone: hasSpun } = useSequence({
    length: 2,
    delay: () => SPIN_MS,
    running: loading,
  });
  const list = useListControls({
    search: { label: "Search orders", placeholder: "Search orders" },
    filters: [{ key: "status", label: "Status", options: STATUS_OPTIONS }],
    sortOptions: [
      { value: "collectBy", label: "Collect by" },
      { value: "cloth", label: "Cloth" },
    ],
    defaultSortBy: "collectBy",
    pageSize: 3,
  });
  const { search, filters, sortBy, sortOrder, page, limit } = list.params;
  const statuses = getFilterValues(filters, "status");
  const matched = matchOrders(search, statuses);
  const factor = sortOrder === "asc" ? 1 : -1;
  const sorted = [...matched].sort((a, b) =>
    sortBy === "cloth"
      ? a.cloth.localeCompare(b.cloth) * factor
      : a.collectBy.localeCompare(b.collectBy) * factor,
  );

  /* Read from the search draft, so the switch answers at once rather than after the search's pause. */
  const draft = list.search?.draft ?? search;
  const state = loading
    ? "loading"
    : matchOrders(draft, statuses).length === 0
      ? "empty"
      : draft.trim() !== "" || statuses.length > 0
        ? "filtered"
        : "results";

  const labels = {
    noMatchesTitle: `No orders match ${quote(search)}`,
    noMatchesDescription: "Try another search, or clear the filters.",
    clearSearchAndFilters: "Clear filters",
  };
  /* What the table's own status line says; the inner quotes turn single inside the box's own. */
  const hears = loading
    ? LOADING_LABEL
    : matched.length === 0
      ? `No orders match ‘${search}’`
      : DEFAULT_LIST_LABELS.results(matched.length);

  const statusFilter = list.filters.find((filter) => filter.key === "status");
  const setStatus = (value: string) => {
    if (statusFilter && !statusFilter.multiple)
      statusFilter.onValueChange(value);
  };
  const choose = (next: string) => {
    setLoading(next === "loading");
    if (next === "loading") return;
    if (next === "empty") {
      setStatus("all");
      list.search?.onValueChange(NO_MATCH_SEARCH);
      return;
    }
    list.search?.clear();
    setStatus(next === "filtered" ? "ready" : "all");
  };

  return (
    <ComponentDemoPanel
      bar={
        <DemoStateSwitch
          label="DataTable state"
          name="home-table-state"
          options={STATES}
          value={state}
          onValueChange={choose}
        />
      }
      handles={[
        "Search, filters and chips",
        "Sorting and paging",
        "Empty and loading states",
        "A result count, announced",
      ]}
      hears={quote(hears)}
    >
      {/* One card around toolbar, chips, table and paging, as drawn; the table's own frame goes flat inside it. */}
      <div
        className={cn(
          "overflow-hidden rounded-lg border border-border bg-surface-raised [&_[data-slot=data-table-container]]:gap-0 [&_tbody_th]:font-normal [&_thead]:bg-bg-subtle [&_thead_th]:text-xs [&_thead_th]:font-medium [&_thead_th]:text-muted [&_thead_th[aria-sort=ascending]]:text-heading [&_thead_th[aria-sort=descending]]:text-heading",
          loading && hasSpun && "[&_.animate-spin]:animate-none",
        )}
      >
        <DataTable
          list={list}
          caption="Cloth orders"
          columns={COLUMNS}
          rows={loading ? [] : sorted.slice((page - 1) * limit, page * limit)}
          totalRows={matched.length}
          rowKey={(order) => order.id}
          loading={loading}
          loadingLabel={LOADING_LABEL}
          labels={labels}
          size="md"
          radius="none"
          toolbar={
            <DataTableToolbar
              list={list}
              className="border-b border-border p-3"
            >
              <DataTableSearch
                list={list}
                className="min-w-0 flex-1 @lg:w-auto"
              />
              <DataTableFilter list={list} filter="status" />
            </DataTableToolbar>
          }
        />
      </div>
    </ComponentDemoPanel>
  );
}
