import { DocsLayout } from "@/ui/layouts/DocsLayout";
import { getLiveNav } from "@/lib/server";

export default function DocsSegmentLayout({ children }: LayoutProps<"/docs">) {
  return <DocsLayout nav={getLiveNav()}>{children}</DocsLayout>;
}
