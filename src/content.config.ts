import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const clanky = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/clanky" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.date(),
    author: z.string().default("Telperion"),
    lang: z.enum(["cs", "en"]),
    /** File name (without .md) of the Czech article that this one translates. */
    translationOf: z.string().optional(),
  }),
});

export const collections = { clanky };
