import type { StorybookConfig } from "@storybook/react-vite";

process.env.VITE_SUPABASE_URL ??= "http://127.0.0.1:54321";
process.env.VITE_SUPABASE_ANON_KEY ??= "placeholder";

const config: StorybookConfig = {
  stories: ["../src/ui/docs/**/*.mdx", "../src/ui/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  core: {
    disableTelemetry: true,
  },
  typescript: {
    reactDocgen: "react-docgen-typescript",
  },
};

export default config;
