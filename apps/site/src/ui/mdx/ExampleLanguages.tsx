"use client";

import { createContext, use, useId, useState, type ReactNode } from "react";
import { Label } from "@/ui/base/label";
import { Select } from "@/ui/components/select";

/** The languages a right-to-left example shows, in the order the picker lists them; Arabic, the file's default export, comes first. */
export const EXAMPLE_LANGUAGES = [
  { value: "arabic", label: "Arabic" },
  { value: "english", label: "English" },
] as const;

/** One of the languages a right-to-left example shows. */
export type ExampleLanguage = (typeof EXAMPLE_LANGUAGES)[number]["value"];

const isExampleLanguage = (value: string): value is ExampleLanguage =>
  EXAMPLE_LANGUAGES.some((language) => language.value === value);

const ExampleLanguageContext = createContext<{
  language: ExampleLanguage;
  setLanguage: (language: ExampleLanguage) => void;
} | null>(null);

function useExampleLanguage() {
  const value = use(ExampleLanguageContext);
  if (!value)
    throw new Error(
      "ExampleLanguagePicker and ExampleLanguageDemo go inside ExampleLanguageProvider.",
    );
  return value;
}

/** Holds the language one example shows, shared by its toolbar's picker and its preview. */
export function ExampleLanguageProvider({
  children,
  defaultLanguage = "arabic",
}: {
  children?: ReactNode;
  defaultLanguage?: ExampleLanguage;
}) {
  const [language, setLanguage] = useState<ExampleLanguage>(defaultLanguage);
  return (
    <ExampleLanguageContext value={{ language, setLanguage }}>
      {children}
    </ExampleLanguageContext>
  );
}

/** The toolbar's language dropdown, with a visible label. */
export function ExampleLanguagePicker() {
  const id = useId();
  const { language, setLanguage } = useExampleLanguage();
  return (
    <span className="flex items-center gap-2">
      <Label htmlFor={id} size="xs">
        Language
      </Label>
      <Select
        id={id}
        /* Select's own label stacks above the field, so the label sits beside it and this repeats its words. */
        aria-label="Language"
        size="xs"
        className="w-28"
        options={EXAMPLE_LANGUAGES}
        value={language}
        onValueChange={(next) => {
          if (isExampleLanguage(next)) setLanguage(next);
        }}
      />
    </span>
  );
}

/** The version of the example in the chosen language; only that one is mounted. */
export function ExampleLanguageDemo({
  arabic,
  english,
}: {
  arabic: ReactNode;
  english: ReactNode;
}) {
  const { language } = useExampleLanguage();
  return language === "english" ? english : arabic;
}
