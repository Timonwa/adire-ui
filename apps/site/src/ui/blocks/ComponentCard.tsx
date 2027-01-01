import { ComponentThumbnail } from "@/ui/assets/thumbnails/ComponentThumbnail";
import { Card, CardBody, CardImage } from "@/ui/composites/card";

export interface ComponentCardProps {
  name: string;
  title: string;
  description: string;
  href: string;
}

/** A component on the Components page: a drawing of what it is over its name and one line, all one link. */
export function ComponentCard({
  name,
  title,
  description,
  href,
}: ComponentCardProps) {
  return (
    <Card href={href} className="h-full">
      <CardImage>
        <div className="h-24 border-b border-border bg-bg-inset p-2 sm:h-32">
          <ComponentThumbnail name={name} />
        </div>
      </CardImage>
      <CardBody>
        <p className="text-sm font-medium text-heading sm:text-base">{title}</p>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
          {description}
        </p>
      </CardBody>
    </Card>
  );
}
