/* The theme builder runs the CLI's built modules (Turbopack can't follow the source's `.js`
   imports to `.ts` files); their types come from the source the build is made from. */
declare module "adire/dist/preset.js" {
  export * from "@adire/cli/preset";
}

declare module "adire/dist/custom-theme.js" {
  export * from "@adire/cli/custom-theme";
}

declare module "adire/dist/contrast.js" {
  export * from "@adire/cli/contrast";
}

declare module "adire/dist/colors.js" {
  export * from "@adire/cli/colors";
}

declare module "adire/dist/design-tokens.js" {
  export * from "@adire/cli/design-tokens";
}

declare module "adire/dist/check.js" {
  export * from "@adire/cli/check";
}
