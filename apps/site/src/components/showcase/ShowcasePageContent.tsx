import { Image } from "@/ui/base/image";
import { Link } from "@/ui/base/link";
import { List, ListItem } from "@/ui/base/list";
import { VisuallyHidden } from "@/ui/base/visually-hidden";
import {
  Card,
  CardDescription,
  CardHeader,
  CardImage,
  CardTitle,
} from "@/ui/composites/card";
import { SitePage } from "@/ui/layouts/SitePage";
import { GITHUB_URL } from "@/lib/config";
import { listShowcaseProjects } from "@/lib/server";

export function ShowcasePageContent() {
  const projects = listShowcaseProjects();
  return (
    <SitePage
      title="Showcase"
      description="Apps and websites built with Adire UI."
    >
      <List
        marker="none"
        className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {projects.map((project) => (
          <ListItem key={project.url}>
            <Card
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="h-full"
            >
              <CardImage>
                {/* Decorative: the title names the project. */}
                <Image
                  src={project.image}
                  alt=""
                  aspect="video"
                  radius="none"
                  className="object-top"
                />
              </CardImage>
              <CardHeader>
                <CardTitle headingLevel={2}>{project.name}</CardTitle>
                <CardDescription>{project.tagline}</CardDescription>
              </CardHeader>
              <VisuallyHidden> (opens in new tab)</VisuallyHidden>
            </Card>
          </ListItem>
        ))}
      </List>
      <p className="mt-12 text-muted">
        Built something with Adire UI?{" "}
        <Link
          external
          href={`${GITHUB_URL}/tree/main/apps/site/content/showcase`}
          variant="underline"
        >
          Add it to the showcase
        </Link>
      </p>
    </SitePage>
  );
}
