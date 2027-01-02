import { JsonLd } from "@/components/seo/JsonLd";
import { HOME_DATA } from "@/components/seo/structured-data";
import { AccessibilitySection } from "./AccessibilitySection";
import { AiSection } from "./AiSection";
import { ComponentsSection } from "./ComponentsSection";
import { EverythingSection } from "./EverythingSection";
import { HeroSection } from "./HeroSection";
import { QuestionsSection } from "./QuestionsSection";
import { SetupSection } from "./SetupSection";
import { StartSection } from "./StartSection";
import { StorySection } from "./StorySection";
import { ThemeSection } from "./ThemeSection";

/** The landing page, in the order Adire UI's voice guide puts its messages. */
export function HomePageContent() {
  return (
    <>
      <JsonLd data={HOME_DATA} />
      <HeroSection />
      <ComponentsSection />
      <ThemeSection />
      <AccessibilitySection />
      <SetupSection />
      <AiSection />
      <EverythingSection />
      <StorySection />
      <QuestionsSection />
      <StartSection />
    </>
  );
}
