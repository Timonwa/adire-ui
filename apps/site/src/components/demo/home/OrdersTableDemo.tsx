"use client";

import { useState } from "react";
import { Badge } from "@/ui/base/badge";
import {
  DataTable,
  DataTableFilter,
  DataTableSearch,
  DataTableToolbar,
  type DataColumn,
} from "@/ui/composites/data-table";
import { DEFAULT_LIST_LABELS } from "@/ui/composites/data-table-shared";
import {
  getFilterValues,
  useListControls,
} from "@/ui/composites/list-controls";
import { useSequence } from "@/lib/hooks";
import { Stage } from "../Stage";
import { usePreviewFrame, useReportToPage } from "../use-preview-frame";
import {
  ORDERS,
  ORDERS_TABLE_STATES,
  quote,
  type Order,
  type OrderStatus,
  type OrdersTableState,
} from "./landing-demo.data";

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

/** What the page's state switch sends: a state, with a count so choosing the same one again sends again. */
function readRequest(
  value: unknown,
): { state: OrdersTableState; count: number } | null {
  if (typeof value !== "object" || value === null) return null;
  const { state, count } = value as Record<string, unknown>;
  const known = ORDERS_TABLE_STATES.find((option) => option.value === state);
  return known && typeof count === "number"
    ? { state: known.value, count }
    : null;
}

/** A live DataTable: the page's state switch drives the same list the search and Status filter do, and hears what it says. */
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
  const { search, filters, sortBy, sortOrder, page, pageSize } = list.params;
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
  const state: OrdersTableState = loading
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
    loading: LOADING_LABEL,
  };
  /* What the table's own status line says; the inner quotes turn single inside the box's own. */
  const hears = loading
    ? LOADING_LABEL
    : matched.length === 0
      ? `No orders match ‘${search}’`
      : DEFAULT_LIST_LABELS.results(matched.length);
  useReportToPage({ state, hears });

  const statusFilter = list.filters.find((filter) => filter.key === "status");
  const setStatus = (value: string) => {
    if (statusFilter && !statusFilter.multiple)
      statusFilter.onValueChange(value);
  };
  const choose = (next: OrdersTableState) => {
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
  /* The page's state switch sends a state to choose, applied as it arrives. */
  usePreviewFrame((args) => {
    const request = readRequest(args.request);
    if (request) choose(request.state);
  });

  return (
    <Stage className="p-5 text-sm text-text">
      <div
        className={
          loading && hasSpun ? "[&_.animate-spin]:animate-none" : undefined
        }
      >
        <DataTable
          list={list}
          caption="Cloth orders"
          columns={COLUMNS}
          rows={
            loading ? [] : sorted.slice((page - 1) * pageSize, page * pageSize)
          }
          totalCount={matched.length}
          rowKey={(order) => order.id}
          loading={loading}
          labels={labels}
          variant="outline"
          size="md"
          toolbar={
            <DataTableToolbar list={list}>
              <DataTableSearch
                list={list}
                className="min-w-0 flex-1 @lg:w-auto"
              />
              <DataTableFilter list={list} filter="status" />
            </DataTableToolbar>
          }
        />
      </div>
    </Stage>
  );
}
