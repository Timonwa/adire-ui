const simplify = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

/* Foundations pages show tokens, not components. */
export const listStories = (index) =>
  Object.values(index.entries).filter(
    (entry) => entry.type === "story" && !entry.title.startsWith("Foundations"),
  );

/**
 * The stories of the components named, as `alert-dialog` or `AlertDialog`, or every story
 * for `all`. A name that matches no component throws, so a typo never passes as a clean run.
 */
export function pickStories(stories, names) {
  if (names.includes("all")) return stories;
  const component = (story) => simplify(story.title.split("/").at(-1));
  const wanted = names.map(simplify);
  const unknown = names.filter(
    (_, i) => !stories.some((story) => component(story) === wanted[i]),
  );
  if (unknown.length > 0)
    throw new Error(
      `No component called ${unknown.join(", ")} in the Storybook build. Check the name, or run \`pnpm build-storybook\` if it's new.`,
    );
  return stories.filter((story) => wanted.includes(component(story)));
}
