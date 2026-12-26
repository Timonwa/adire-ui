/* The theme builder runs the CLI's built modules (Turbopack can't follow the source's `.js`
   imports to `.ts` files); their types come from the source the build is made from. */
declare module "adire-ui/dist/preset.js" {
  export * from "@adire-ui/cli/preset";
}

declare module "adire-ui/dist/custom-theme.js" {
  export * from "@adire-ui/cli/custom-theme";
}

declare module "adire-ui/dist/contrast.js" {
  export * from "@adire-ui/cli/contrast";
}

declare module "adire-ui/dist/colors.js" {
  export * from "@adire-ui/cli/colors";
}

declare module "adire-ui/dist/design-tokens.js" {
  export * from "@adire-ui/cli/design-tokens";
}

declare module "adire-ui/dist/check.js" {
  export * from "@adire-ui/cli/check";
}
