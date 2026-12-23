import { DocsLayout } from "@/ui/layouts/DocsLayout";
import { getDocsNav } from "@/lib/server";

export default function DocsSegmentLayout({ children }: LayoutProps<"/docs">) {
  return <DocsLayout nav={getDocsNav()}>{children}</DocsLayout>;
}
