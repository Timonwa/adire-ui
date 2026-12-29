import { ExternalLink } from "@/ui/base/external-link";
import { Image } from "@/ui/base/image";
import { DocsDescription, DocsTitle } from "@/ui/base/docs";
import {
  Card,
  CardDescription,
  CardHeader,
  CardImage,
  CardTitle,
} from "@/ui/components/card";
import { GITHUB_URL } from "@/lib/config";
import { listShowcaseProjects } from "@/lib/server";

const LINK =
  "font-medium text-text underline decoration-border-strong underline-offset-2 hover:decoration-text";

export function ShowcasePageContent() {
  const projects = listShowcaseProjects();
  return (
    <div className="mx-auto w-full max-w-6xl px-6 pt-10 pb-24">
      <DocsTitle>Showcase</DocsTitle>
      <DocsDescription>Projects built with Adire UI.</DocsDescription>
      <ul
        role="list"
        className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {projects.map((project) => (
          <li key={project.url} className="flex">
            <Card
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              radius="xl"
              className="w-full"
            >
              <CardImage>
                {/* Decorative: the title names the project. */}
                <Image
                  src={project.image}
                  alt=""
                  aspect="video"
                  radius="none"
                  fit="cover"
                  className="object-top"
                />
              </CardImage>
              <CardHeader>
                <CardTitle headingLevel={2}>{project.name}</CardTitle>
                <CardDescription>{project.tagline}</CardDescription>
              </CardHeader>
              <span className="sr-only"> (opens in new tab)</span>
            </Card>
          </li>
        ))}
      </ul>
      <p className="mt-12 text-muted">
        Built something with Adire UI?{" "}
        <ExternalLink
          href={`${GITHUB_URL}/tree/main/apps/site/content/showcase`}
          variant="none"
          className={LINK}
        >
          Add your project
        </ExternalLink>
        .
      </p>
    </div>
  );
}
