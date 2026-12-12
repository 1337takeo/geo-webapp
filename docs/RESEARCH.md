# Research summary (sources checked 2026-12-12)

Grades: **A** peer-reviewed · **B** preprint · **D** official vendor or standards documentation (authoritative only
for that vendor's own product) · **E** industry study (correlational, often run by a vendor) · **L** law, court or
regulator text (applying it to this project is interpretation, not legal advice).
"(inference)" = our reasoning, not stated by the source. Many B sources were read at abstract level only.

## Bottom line

GEO for a personal profile site is mostly good technical SEO plus exact, checkable, consistent facts about one
person. Relevance and retrieval rank are the most reliable levers; structure helps a little; tone and formatting
recipes do not carry over between engines. No technique has a shown stable, cross-engine, long-term causal effect.
B https://arxiv.org/abs/2607.14035 (survey of 45 studies, single author).
So: build the best normal page, measure per engine, promise nothing.

## Practices we follow

| # | Practice | Grade | Source |
|---|---|---|---|
| 1 | All content, meta tags, JSON-LD and links in the initial static HTML. Most AI crawlers (OpenAI, Anthropic, Perplexity, Common Crawl) did not run JavaScript; Googlebot and Applebot do. | E (Dec 2024, may be dated); D | https://vercel.com/blog/the-rise-of-the-ai-crawler ; https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics |
| 2 | Retrieval rank first: crawlable, indexable, fast, topically exact pages. Most "conversational SEO" rewrites were ineffective or harmful. | A (NeurIPS 2025 D&B) | https://arxiv.org/abs/2506.11097 |
| 3 | For Google, AI features need normal SEO only: indexed, snippet-eligible, no special files, markup, chunking or "AI rewriting". | D (2026-05-15) | https://developers.google.com/search/docs/fundamentals/ai-optimization-guide |
| 4 | Assume the model does not know the person. Full name plus distinguishing facts (role, employer or field, city, works) in title, h1 and first paragraph; one spelling; variants in `alternateName`. Models know little about less-known entities and mix up people with the same name. | A; A; B | https://arxiv.org/abs/2212.10511 ; https://arxiv.org/abs/2211.08411 ; https://arxiv.org/abs/2404.12447 |
| 5 | Self-contained sentences that use the name, not "he" or "I", so quoted snippets stay attributed (inference from: only 74.5% of AI citations support their sentence). | A | https://arxiv.org/abs/2304.09848 |
| 6 | Checkable evidence: dates, numbers, links to primary proof (publisher, employer, repository). Citations, quotations and statistics raised visibility 30-40% in a fixed-context test; this is not a traffic forecast. | A (KDD 2024) | https://arxiv.org/abs/2311.09735 |
| 7 | Semantic HTML: one h1, h2 sections, a short fact list. Structure shifts citation credit more than it gets a page cited at all. | B; D | https://arxiv.org/abs/2609.15164 ; Google guide (row 3) |
| 8 | `ProfilePage` with `mainEntity` Person (required: name; recommended: alternateName, description, identifier, image, sameAs, dateModified). Stable `@id`. `sameAs` only to profiles that clearly are this person. Markup only visible content. | D | https://developers.google.com/search/docs/appearance/structured-data/profile-page ; https://developers.google.com/search/docs/appearance/structured-data/sd-policies ; https://schema.org/Person |
| 9 | JSON-LD is for SEO and entity clarity, not an AI-citation lever: no significant lift after adding it (1,885 pages, 30 days). | E | https://ahrefs.com/blog/schema-ai-citations/ |
| 10 | Unique descriptive `<title>` and meta description per page; self-referencing absolute canonical; one host. | D | https://developers.google.com/search/docs/appearance/title-link ; https://developers.google.com/search/docs/appearance/snippet ; https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls |
| 11 | sitemap.xml with `lastmod` only when accurate; `priority`/`changefreq` are ignored; `Sitemap:` line in robots.txt. Robots controls crawling, not indexing. | D | https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap ; https://developers.google.com/search/docs/crawling-indexing/robots/intro |
| 12 | Open Graph: og:title, og:type, og:image, og:url; type `profile` with first/last name; og:image:alt. | D | https://ogp.me/ |
| 13 | One domain or subdomain per person, not `/person/` paths (site names are not supported for subdirectories). | D | https://developers.google.com/search/docs/appearance/site-names |
| 14 | Crawler policy per bot. Search bots allowed (OAI-SearchBot, Claude-SearchBot, Claude-User, PerplexityBot, Googlebot, Applebot). Training bots (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot) are a separate choice of the person. Blocking a training bot does not remove search visibility. ChatGPT-User and Perplexity-User may ignore robots.txt. | D | https://developers.openai.com/api/docs/bots ; https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler ; https://docs.perplexity.ai/guides/bots ; https://developers.google.com/search/docs/fundamentals/gen-ai-controls ; https://support.apple.com/en-us/119829 ; https://commoncrawl.org/ccbot |
| 15 | Bing training opt-out: `User-Agent: __usage_ai-training` + `Disallow: /`, honoured from 2027-02-01. NOARCHIVE/NOCACHE stop acting as AI controls after 2027-03-01. | D (2026-10-30) | https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/ |
| 16 | Check CDN bot settings per zone. Cloudflare docs: new domains allow search, agents and training; ad-funded sites get other presets; older zones may still block. | D (sources disagree on details) | https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/ ; https://blog.cloudflare.com/accountable-mixed-use-ai-crawlers |
| 17 | Real "last updated" date tied to real edits; no date bumping. Freshness helps only time-sensitive queries. | B; D | survey (bottom line) ; sitemap doc (row 11) |
| 18 | The site is the fact hub, but not enough alone: same name, role and bio on external profiles, linked both ways. AI search prefers third-party sources; small entities appear far less. Do not mass-generate pages. | B; E (brands, correlation only) | https://arxiv.org/abs/2509.08919 ; https://ahrefs.com/blog/ai-brand-visibility-correlations/ |
| 19 | No manipulation: no hidden text, no instructions to models, no fake numbers, no query-variant pages. It can work short-term, but Google's spam policies name it explicitly. | A (ICLR 2025); D | https://arxiv.org/abs/2406.18382 ; https://developers.google.com/search/docs/essentials/spam-policies |
| 20 | Measure per engine, with repeats and paraphrases; record mentioned / cited / correct separately. Engines share almost no cited URLs (Jaccard 0.008); 67% day-to-day URL turnover. | B | https://arxiv.org/abs/2609.22655 ; https://arxiv.org/abs/2611.30819 |
| 21 | Measurement tools: Search Console generative-AI reports and API; Bing Webmaster Tools AI Performance (citations are not clicks). | D | https://developers.google.com/search/blog/2026/12/search-console-api-ai-platforms ; https://blogs.bing.com/search/2026/6/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare/ |
| 22 | Accessibility WCAG 2.2 AA: `lang`, alt text, contrast 4.5:1, page titles, link purpose, targets >= 24x24 px. | D (W3C Rec) | https://www.w3.org/TR/WCAG22/ |
| 23 | Core Web Vitals good: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1. We get there with zero client JS, sized images, system fonts (inference). | D | https://web.dev/articles/vitals |
| 24 | No analytics, cookies, embeds or remote fonts, so no consent banner. Remote Google Fonts without consent were ruled unlawful by one German regional court. | L | https://www.gesetze-im-internet.de/ttdsg/__25.html ; https://datenschutzkonferenz-online.de/media/oh/OH_Digitale_Dienste.pdf ; https://www.gesetze-bayern.de/Content/Document/Y-300-Z-GRURRS-B-2022-N-612 |
| 25 | Impressum (name, address, e-mail) and privacy page on every site. Whether a purely private page needs one is interpretive; we assume yes. | L | https://www.gesetze-im-internet.de/ddg/__5.html ; https://www.gesetze-bayern.de/Content/Document/MStV-18 |
| 26 | A public page naming a person is GDPR processing. Page about someone else: consent (Art. 6(1)(a)) or a documented legitimate-interest test; withdrawal as easy as giving; no special-category data (Art. 9); inform them (Art. 14); erase on request within one month (Art. 17, 12(3)). Photos need the depicted person's consent (KUG §22). | L | https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62001CJ0101 ; https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32016R0679 ; https://www.gesetze-im-internet.de/kunsturhg/__22.html |

## Myths and things not worth doing

- **"llms.txt is needed / raises AI citations."** Google Search ignores it; 97% of published files got zero
  requests in May 2026. D Google guide (row 3); E https://ahrefs.com/blog/llmstxt-study/ . Not built.
- **"Google needs special AI schema, chunking or LLM-style rewriting."** No (D, row 3). LLM rewrites of body text
  can even lower retrieval: B https://arxiv.org/abs/2602.12187 .
- **"JSON-LD boosts AI citations."** No measurable lift (E, row 9). We emit it for SEO only.
- **"Blocking Google-Extended removes you from AI Overviews."** No, it only affects Gemini training/grounding (D, row 14).
- **"Blocking GPTBot/ClaudeBot removes you from ChatGPT/Claude search."** No, search bots are separate (D, row 14).
- **"robots.txt stops all AI fetches."** User-triggered fetchers may ignore it (D, row 14).
- **"Cloudflare blocks AI bots by default."** Stale for new zones; check each zone anyway (D, row 16).
- **"FAQPage/HowTo markup gives rich results."** FAQ rich results ended 2026-05-07, HowTo in 2023.
  D https://developers.google.com/search/updates . Not built.
- **"Keywords and an authoritative tone help."** Keyword stuffing did nothing or was ~10% worse on Perplexity;
  authoritative tone gave no significant gain (A, row 6).
- **"GEO gives +40% traffic."** A misreading of a fixed-context visibility metric (A, row 6).
- **"IndexNow gets you into ChatGPT/Copilot faster."** Unproven; Microsoft only says it may prompt a recrawl (D, row 15). Not built.
- **"You can build a knowledge panel or Wikidata entry."** Panels are automatic; Wikidata only for notable
  entities, never created by this project. D https://support.google.com/knowledgepanel/answer/9163198 ;
  https://www.wikidata.org/wiki/Wikidata:Notability

## Gaps

No study on a private person's own site and name queries. No German-language evidence. No causal traffic data,
no long-term durability data. Legal applicability (Impressum, accessibility law for private pages, hosting
outside the EU) is interpretive; the hosting data-processing agreement was not researched.
