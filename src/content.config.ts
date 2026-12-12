import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const sections = defineCollection({
  loader: glob({ pattern: '*.md', base: `./sites/${process.env.SITE}/content` }),
  schema: z.object({ title: z.string(), order: z.number() }),
});

export const collections = { sections };
