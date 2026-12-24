"use client";

import { useMemo, useState } from "react";
import { DEFAULT_LIST_LABELS } from "@/ui/components/data-table-shared";
import { getExampleUrl } from "@/lib/utils";
import {
  ORDERS,
  ORDERS_TABLE_STATES,
  quote,
  type OrdersTableState,
} from "@/components/demo/home/landing-demo.data";
import { ComponentDemoPanel, DemoStateSwitch } from "./ComponentDemoPanel";

const isTableState = (value: unknown): value is OrdersTableState =>
  ORDERS_TABLE_STATES.some((option) => option.value === value);

/** A live DataTable: the state switch drives the same list the table's search and Status filter do, in its frame. */
export function OrdersTableDemoPanel() {
  /* The table reports its state and what it announces; the switch here sends a state to choose. */
  const [state, setState] = useState<OrdersTableState>("results");
  const [hears, setHears] = useState(
    DEFAULT_LIST_LABELS.results(ORDERS.length),
  );
  const [request, setRequest] = useState<{
    state: OrdersTableState;
    count: number;
  }>();
  const args = useMemo(() => (request ? { request } : undefined), [request]);

  return (
    <ComponentDemoPanel
      bar={
        <DemoStateSwitch
          label="DataTable state"
          name="home-table-state"
          options={ORDERS_TABLE_STATES}
          value={state}
          onValueChange={(value) => {
            if (!isTableState(value)) return;
            setState(value);
            setRequest((current) => ({
              state: value,
              count: (current?.count ?? 0) + 1,
            }));
          }}
        />
      }
      src={getExampleUrl("components-table")}
      title="DataTable preview"
      args={args}
      onReport={(report) => {
        if (isTableState(report.state)) setState(report.state);
        if (typeof report.hears === "string") setHears(report.hears);
      }}
      handles={[
        "Search, filters and chips",
        "Sorting and paging",
        "Empty and loading states",
        "A result count, announced",
      ]}
      hears={quote(hears)}
    />
  );
}
