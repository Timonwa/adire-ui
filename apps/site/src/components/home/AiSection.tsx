import { ChevronDown } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const OFFERS = [
  { title: "llms.txt", detail: "The docs, for models" },
  { title: "Markdown copies", detail: "Every page as plain text" },
  { title: "Copy page", detail: "Any page, into any chat" },
  { title: "Open in an assistant", detail: "Claude, ChatGPT and more" },
];

/** How an assistant reads Adire UI's docs. */
export function AiSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-36">
      <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
        <div className="flex flex-col gap-6">
          <SectionHeading accent="reads the docs">Your AI tool</SectionHeading>
          <p className="text-lg text-muted">
            Every docs page has a plain-text copy, llms.txt lists them all, and
            Copy page sends any page to your assistant, so it builds from Adire
            UI&apos;s own docs instead of guessing.
          </p>
          <ul className="grid grid-cols-2 gap-3 text-sm">
            {OFFERS.map((offer) => (
              <li
                key={offer.title}
                className="rounded-lg border border-border bg-surface-raised px-4 py-3"
              >
                <p className="font-medium text-heading">{offer.title}</p>
                <p className="text-muted">{offer.detail}</p>
              </li>
            ))}
          </ul>
        </div>
        {/* A picture of the Copy page menu every docs page has. */}
        <div
          aria-hidden="true"
          className="rounded-2xl border border-border bg-surface-raised shadow-3"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <p className="text-sm font-medium text-heading">
              Docs · AlertDialog
            </p>
            <div className="relative">
              <div className="flex overflow-hidden rounded-md border border-border-strong text-sm">
                <span className="px-3 py-1.5">Copy page</span>
                <span className="flex items-center border-s border-border-strong px-2 py-1.5">
                  <ChevronDown className="size-3.5" />
                </span>
              </div>
              <ul className="absolute end-0 z-10 mt-1.5 w-52 rounded-lg border border-border bg-surface-raised p-1 text-sm shadow-4">
                <li className="rounded-md px-3 py-2">Copy as Markdown</li>
                <li className="rounded-md bg-accent-soft px-3 py-2 text-accent-text">
                  Open in Claude
                </li>
                <li className="rounded-md px-3 py-2">Open in ChatGPT</li>
                <li className="rounded-md px-3 py-2">View as Markdown</li>
              </ul>
            </div>
          </div>
          <div className="space-y-3 p-5 pb-40">
            <div className="h-3 w-2/3 rounded-full bg-neutral-soft" />
            <div className="h-3 w-full rounded-full bg-neutral-soft" />
            <div className="h-3 w-5/6 rounded-full bg-neutral-soft" />
          </div>
        </div>
      </div>
    </section>
  );
}
