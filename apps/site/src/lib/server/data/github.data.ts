import "server-only";
import { cache } from "react";

/**
 * The headers for a request to GitHub's API. A token lifts GitHub's limit from 60 requests an
 * hour to 5,000; it stays on the server, read at build time, and is optional.
 */
export function getGitHubHeaders(): Record<string, string> {
  return {
    Accept: "application/vnd.github+json",
    ...(process.env.GITHUB_ACCESS_TOKEN
      ? { Authorization: `Bearer ${process.env.GITHUB_ACCESS_TOKEN}` }
      : {}),
  };
}

/** The repository's star count, read once per build. Null when GitHub can't be reached. */
export const fetchStarCount = cache(async (): Promise<number | null> => {
  try {
    const response = await fetch(
      "https://api.github.com/repos/Timonwa/adire-ui",
      {
        headers: getGitHubHeaders(),
        /* Kept for an hour, so dev doesn't spend a request on every page render. */
        next: { revalidate: 3600 },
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
