import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExampleFrame } from "@/components/demo/ExampleFrame";
import { HOME_DEMOS } from "@/components/demo/home/home-demos";
import { DOCS_EXAMPLES } from "@/generated/examples";

export const dynamicParams = false;

/* Frames inside the docs and the landing page, not pages to land on from search. */
export const metadata: Metadata = { robots: { index: false } };

export function generateStaticParams() {
  return [...Object.keys(HOME_DEMOS), ...Object.keys(DOCS_EXAMPLES)].map(
    (id) => ({ id }),
  );
}

/** Every example on the site: a landing page demo, or a ```tsx preview block from the docs. */
export default async function ExamplePage({
  params,
}: PageProps<"/preview/example/[id]">) {
  const { id } = await params;
  const Demo = HOME_DEMOS[id];
  if (Demo) return <Demo />;
  const load = DOCS_EXAMPLES[id];
  if (!load) notFound();
  const { default: Example } = await load();
  return (
    <ExampleFrame>
      <Example />
    </ExampleFrame>
  );
}
