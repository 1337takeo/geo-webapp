import { loadSite } from '../lib/site';

export function GET() {
  const site = loadSite(process.env.SITE as string);
  const paths = Object.keys(import.meta.glob('./*.astro'))
    .map((f) => f.replace(/^\.\//, '').replace(/\.astro$/, ''))
    .map((n) => (n === 'index' ? '/' : `/${n}/`))
    .sort();
  const urls = paths
    .map((p) => `  <url><loc>https://${site.domain}${p}</loc><lastmod>${site.updated}</lastmod></url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
