export const TRAINING_BOTS = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  '__usage_ai-training',
];

export function buildRobots(domain: string, allowTraining: boolean): string {
  const lines = ['User-agent: *', 'Allow: /', ''];
  if (!allowTraining) {
    lines.push(...TRAINING_BOTS.map((b) => `User-agent: ${b}`), 'Disallow: /', '');
  }
  lines.push(`Sitemap: https://${domain}/sitemap.xml`, '');
  return lines.join('\n');
}
