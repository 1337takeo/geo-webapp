export type Lang = 'de' | 'en';

export const ui = {
  de: {
    facts: 'Auf einen Blick',
    jobTitle: 'Tätigkeit',
    worksFor: 'Arbeitgeber',
    location: 'Ort',
    knowsAbout: 'Themen',
    alternateName: 'Auch bekannt als',
    profiles: 'Profile',
    impressum: 'Impressum',
    privacy: 'Datenschutz',
    updated: 'Zuletzt aktualisiert',
  },
  en: {
    facts: 'At a glance',
    jobTitle: 'Occupation',
    worksFor: 'Employer',
    location: 'Location',
    knowsAbout: 'Topics',
    alternateName: 'Also known as',
    profiles: 'Profiles',
    impressum: 'Legal notice',
    privacy: 'Privacy',
    updated: 'Last updated',
  },
} satisfies Record<Lang, Record<string, string>>;
