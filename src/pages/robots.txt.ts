import { loadSite } from '../lib/site';
import { buildRobots } from '../lib/robots';

export function GET() {
  const site = loadSite(process.env.SITE as string);
  return new Response(buildRobots(site.domain, site.allowTraining), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
