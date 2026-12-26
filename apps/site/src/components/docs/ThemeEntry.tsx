import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { ExternalLink } from "@/ui/base/external-link";
import { CodePanel } from "@/ui/blocks/CodePanel";
import { CopyButton } from "@/ui/components/docs";
import { ROUTES } from "@/lib/config";
import type { ThemeSummary } from "@/lib/types";
import { getThemePreviewUrl } from "@/lib/utils";
import { ThemePreviewFrame } from "./ThemePreviewMode";

const TERM = "text-sm font-medium text-muted";
const DETAIL = "text-sm text-text";

/** One of Adire UI's themes: its name and what it suits, Indigo House wearing it, what it's made of, and the ways to use it. */
export function ThemeEntry({ theme }: { theme: ThemeSummary }) {
  const command = `npx adire-ui theme ${theme.name}`;

  return (
    <section
      aria-labelledby={theme.name}
      className="border-b border-border py-12 last:border-b-0"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {/* The id is the one On this page lists for the ThemeList block (docs.data.ts); the margin clears the pinned Previews bar. */}
        <h2
          id={theme.name}
          className="scroll-mt-44 text-2xl font-semibold tracking-tight text-heading xl:scroll-mt-32"
        >
          {theme.title}
        </h2>
        {theme.isDefault && (
          <Badge tone="neutral" variant="soft" size="sm">
            Installed by <code className="font-mono">npx adire-ui init</code>
          </Badge>
        )}
      </div>
      {theme.suits && <p className="mt-1.5 text-muted">Suits {theme.suits}</p>}

      <div className="mt-6">
        <ThemePreviewFrame
          name={theme.name}
          title={`Indigo House in the ${theme.title} theme`}
          className="aspect-3/4 overflow-hidden rounded-xl border border-border sm:aspect-16/10"
        />
        <p className="mt-2 text-sm">
          <ExternalLink href={getThemePreviewUrl(theme.name)}>
            Open full preview
          </ExternalLink>
        </p>
      </div>

      <dl className="mt-6 grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 gap-y-3">
        {theme.style && (
          <>
            <dt className={TERM}>Style</dt>
            <dd className={DETAIL}>
              {theme.style}
              {theme.styleNote && (
                <span className="text-muted">: {theme.styleNote}</span>
              )}
            </dd>
          </>
        )}
        {theme.colors.length > 0 && (
          <>
            <dt className={TERM}>Colors</dt>
            <dd>
              <ul role="list" className="flex flex-wrap gap-x-5 gap-y-1.5">
                {theme.colors.map((color) => (
                  <li
                    key={color.hex}
                    className={`flex items-center gap-2 ${DETAIL}`}
                  >
                    <span
                      aria-hidden="true"
                      className="size-3.5 shrink-0 rounded-full ring-1 ring-border-strong ring-inset"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span>
                      <code className="font-mono text-xs">{color.hex}</code>{" "}
                      <span className="text-muted">({color.name})</span>
                    </span>
                  </li>
                ))}
              </ul>
            </dd>
          </>
        )}
        {theme.fonts && (
          <>
            <dt className={TERM}>Fonts</dt>
            <dd className={`flex flex-col gap-1 ${DETAIL}`}>
              {theme.fonts.headings === theme.fonts.body ? (
                <span>{theme.fonts.headings} throughout</span>
              ) : (
                <>
                  <span>
                    <span className="text-muted">Headings:</span>{" "}
                    {theme.fonts.headings}
                  </span>
                  <span>
                    <span className="text-muted">Body text:</span>{" "}
                    {theme.fonts.body}
                  </span>
                </>
              )}
            </dd>
          </>
        )}
      </dl>

      <div className="mt-6 flex flex-col gap-3" data-pagefind-ignore>
        <CodePanel code={command} lang="bash" prompt="$" tone="dark" />
        {theme.preset && (
          <>
            {/* One field, drawn like the command above it: the code truncates and Copy takes all of it. */}
            <div className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-surface-raised ps-5 pe-2.5">
              <span className="shrink-0 text-sm text-muted">Preset</span>
              <code className="min-w-0 flex-1 truncate py-4 font-mono text-[0.8125rem] leading-6 text-text">
                {theme.preset}
              </code>
              <CopyButton text={theme.preset} className="shrink-0" />
            </div>
            <Button
              href={`${ROUTES.site.builder}?preset=${theme.preset}`}
              variant="outline"
              tone="neutral"
              size="sm"
              className="self-start bg-surface-raised"
            >
              Open in the builder
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
