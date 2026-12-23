/* Stands in for "storybook/test" when the site renders Adire's stories (next.config.ts
   aliases it). The site never runs a story's play function, so only fn() is called, to
   fill args like onClick; the testing helpers exist so the imports resolve. */
const unavailable = () => {
  throw new Error("Story tests run in Storybook, not on the site.");
};

export const fn = () => () => {};
export const expect = unavailable;
export const userEvent = new Proxy({}, { get: () => unavailable });
export const within = unavailable;
export const waitFor = unavailable;
export const fireEvent = new Proxy({}, { get: () => unavailable });
export const spyOn = unavailable;
