import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'astro/zod';

const noTodo = (s: string) => !s.includes('TODO');
const str = z.string().min(1).refine(noTodo, 'TODO must be replaced');
const url = str.pipe(z.url());

const image = z
  .object({ src: str, alt: str, width: z.number().int().positive(), height: z.number().int().positive() })
  .strict();

const person = z
  .object({
    name: str,
    givenName: str,
    familyName: str,
    alternateName: z.array(str).default([]),
    jobTitle: str,
    worksFor: z.object({ name: str, url }).strict().optional(),
    location: str.optional(),
    description: str,
    knowsAbout: z.array(str).default([]),
    image: image.optional(),
    sameAs: z.array(url).default([]),
    wikidataId: str.optional(),
  })
  .strict();

const consent = z
  .object({
    ref: str,
    date: z.coerce.string().pipe(str),
    scope: z.array(z.enum(['name', 'bio', 'photo', 'links'])),
  })
  .strict();

export const siteSchema = z
  .object({
    domain: str,
    lang: z.enum(['de', 'en']),
    deploy: z.boolean(),
    updated: z.coerce.string().pipe(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    subject: z.enum(['self', 'other']),
    consent: consent.optional(),
    allowTraining: z.boolean(),
    person,
    facts: z.array(z.object({ label: str, value: str }).strict()).default([]),
    legal: z.object({ name: str, address: z.array(str), email: str }).strict(),
  })
  .strict();

export type Site = z.infer<typeof siteSchema>;

export function loadSite(slug: string, dir = 'sites'): Site {
  const raw = readFileSync(`${dir}/${slug}/site.yaml`, 'utf8');
  return siteSchema.parse(parse(raw, { customTags: [] }));
}
