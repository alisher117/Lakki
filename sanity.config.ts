"use client";

/** Config for the Studio embedded at /studio (app/studio/[[...tool]]/page.tsx). */

import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { sanityEnv } from "@/sanity/env";
import { schemaTypes, singletonTypes } from "@/sanity/schemas";
import { structure } from "@/sanity/structure";

export default defineConfig({
  name: "lakki",
  title: "Lakki",
  basePath: "/studio",
  projectId: sanityEnv.projectId || "not-configured",
  dataset: sanityEnv.dataset,
  schema: {
    types: schemaTypes,
    // singletons are opened from the sidebar only, never created from "New document"
    templates: (templates) => templates.filter(({ schemaType }) => !singletonTypes.has(schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      singletonTypes.has(schemaType) ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action)) : actions,
  },
  plugins: [structureTool({ structure }), visionTool({ defaultApiVersion: sanityEnv.apiVersion })],
});
