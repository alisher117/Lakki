import { defineCliConfig } from "sanity/cli";

/** For `npx sanity …` commands (deploying a hosted Studio, managing datasets, CORS, tokens). */
export default defineCliConfig({
  api: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  },
});
