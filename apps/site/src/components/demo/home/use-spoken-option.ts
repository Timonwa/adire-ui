import { useEffect, useState } from "react";

/** The words in the status regions this frame shows or reads aloud. */
function readStatuses(): string[] {
  return [...document.querySelectorAll<HTMLElement>('[role="status"]')]
    .filter((element) => element.checkVisibility())
    .map((element) => element.textContent)
    .filter(Boolean);
}

/** The option the arrow keys are on, as a screen reader says it. */
function readActiveOption(): string | null {
  const field = document.querySelector("input[aria-activedescendant]");
  /* A closed dialog keeps its field in the page. */
  if (!field?.checkVisibility()) return null;
  const id = field.getAttribute("aria-activedescendant");
  const option = id ? document.getElementById(id) : null;
  if (!option) return null;
  const isSelected = option.getAttribute("aria-selected") === "true";
  const isChoice = option.closest('[aria-multiselectable="true"]') !== null;
  return `${option.textContent.trim()}${isChoice && isSelected ? ", selected" : ""}`;
}

/** What a screen reader last heard from a list of options in this frame: a status message or the option the arrow keys are on. Null when neither is there. */
export function useSpokenOption(): string | null {
  const [spoken, setSpoken] = useState<string | null>(null);
  useEffect(() => {
    let statuses = readStatuses();
    let option = readActiveOption();
    const observer = new MutationObserver(() => {
      const nextStatuses = readStatuses();
      const nextOption = readActiveOption();
      const added = nextStatuses.find((text) => !statuses.includes(text));
      const hasLost = statuses.some((text) => !nextStatuses.includes(text));
      /* What changed is what was just read; a new message is read after the option. */
      if (added) setSpoken(added);
      else if (nextOption !== option || hasLost) setSpoken(nextOption);
      statuses = nextStatuses;
      option = nextOption;
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributeFilter: ["aria-activedescendant", "aria-selected", "open"],
    });
    return () => observer.disconnect();
  }, []);
  return spoken;
}
