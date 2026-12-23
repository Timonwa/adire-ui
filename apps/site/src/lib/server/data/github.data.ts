import "server-only";
import { cache } from "react";

/** The repository's star count, read once per build. Null when GitHub can't be reached. */
export const fetchStarCount = cache(async (): Promise<number | null> => {
  try {
    const response = await fetch(
      "https://api.github.com/repos/Timonwa/adire-ui",
      {
        headers: { Accept: "application/vnd.github+json" },
      },
    );
    if (!response.ok) return null;
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "stargazers_count" in body &&
      typeof body.stargazers_count === "number"
    ) {
      return body.stargazers_count;
    }
    return null;
  } catch {
    return null;
  }
});
