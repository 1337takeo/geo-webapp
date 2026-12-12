import type { Site } from './site';

export function buildJsonLd(site: Site) {
  const base = `https://${site.domain}`;
  const { person } = site;
  const sameAs = [
    ...person.sameAs,
    ...(person.wikidataId ? [`https://www.wikidata.org/wiki/${person.wikidataId}`] : []),
  ];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${base}/#website`,
        url: `${base}/`,
        name: person.name,
        inLanguage: site.lang,
      },
      {
        '@type': 'ProfilePage',
        '@id': `${base}/#profile`,
        url: `${base}/`,
        dateModified: site.updated,
        mainEntity: { '@id': `${base}/#person` },
        isPartOf: { '@id': `${base}/#website` },
      },
      {
        '@type': 'Person',
        '@id': `${base}/#person`,
        url: `${base}/`,
        name: person.name,
        givenName: person.givenName,
        familyName: person.familyName,
        ...(person.alternateName.length ? { alternateName: person.alternateName } : {}),
        description: person.description,
        jobTitle: person.jobTitle,
        ...(person.worksFor
          ? { worksFor: { '@type': 'Organization', name: person.worksFor.name, url: person.worksFor.url } }
          : {}),
        ...(person.location ? { homeLocation: { '@type': 'Place', name: person.location } } : {}),
        ...(person.knowsAbout.length ? { knowsAbout: person.knowsAbout } : {}),
        ...(person.image ? { image: `${base}${person.image.src}` } : {}),
        ...(sameAs.length ? { sameAs } : {}),
      },
    ],
  };
}

/** Serialise for an inline script tag; "<" is escaped so the data cannot close the tag. */
export function jsonLdString(site: Site): string {
  return JSON.stringify(buildJsonLd(site)).replace(/</g, '\\u003c');
}
