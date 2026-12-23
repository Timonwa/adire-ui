import { getLibraryStats } from "@/lib/server";
import { AccessibilitySection } from "./AccessibilitySection";
import { AiSection } from "./AiSection";
import { CliSection } from "./CliSection";
import { ComponentsSection } from "./ComponentsSection";
import { DesignSystemSection } from "./DesignSystemSection";
import { EverythingSection } from "./EverythingSection";
import { FrameworksSection } from "./FrameworksSection";
import { HeroSection } from "./HeroSection";
import { PlatformSection } from "./PlatformSection";
import { QuestionsSection } from "./QuestionsSection";
import { StartSection } from "./StartSection";

/** The landing page, top to bottom as the design orders it. */
export function HomePageContent() {
  const stats = getLibraryStats();
  return (
    <>
      <HeroSection base={stats.base} components={stats.components} />
      <FrameworksSection />
      <DesignSystemSection />
      <AccessibilitySection
        stories={stats.stories}
        playTests={stats.playTests}
      />
      <CliSection />
      <ComponentsSection />
      <PlatformSection />
      <AiSection />
      <EverythingSection />
      <QuestionsSection />
      <StartSection />
    </>
  );
}
