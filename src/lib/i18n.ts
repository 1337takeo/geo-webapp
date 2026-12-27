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
    impressumDescription: 'Anbieterkennzeichnung (Impressum) dieser Website.',
    privacyDescription: 'Informationen zur Verarbeitung personenbezogener Daten auf dieser Website.',
    operator: 'Verantwortlich für diese Website',
    email: 'E-Mail',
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
    impressumDescription: 'Legal notice identifying the operator of this website.',
    privacyDescription: 'Information on how personal data is processed on this website.',
    operator: 'Responsible for this website',
    email: 'Email',
  },
} satisfies Record<Lang, Record<string, string>>;

export interface PrivacyText {
  intro: string;
  sections: { heading: string; text: string }[];
}

/** Privacy page template text. `controller` is legal.name, `contact` its e-mail address. */
export function privacyText(lang: Lang, controller: string, contact: string): PrivacyText {
  if (lang === 'de') {
    return {
      intro: 'Diese Seite informiert darüber, welche personenbezogenen Daten beim Besuch dieser Website verarbeitet werden.',
      sections: [
        { heading: 'Verantwortlicher', text: `${controller}, erreichbar unter ${contact}.` },
        {
          heading: 'Welche Daten verarbeitet werden',
          text: 'Die Seiten enthalten Angaben über die dargestellte Person. Beim Aufruf speichert der Hosting-Anbieter technisch notwendige Server-Logdaten (zum Beispiel IP-Adresse, Zeitpunkt, aufgerufene Seite). Wir selbst setzen keine Cookies, keine Analyse- oder Tracking-Werkzeuge und binden keine Inhalte von Dritten ein.',
        },
        {
          heading: 'Rechtsgrundlage',
          text: 'Server-Logs: berechtigtes Interesse an einem sicheren und stabilen Betrieb (Art. 6 Abs. 1 lit. f DSGVO). Veröffentlichung von Angaben über eine andere Person: deren Einwilligung (Art. 6 Abs. 1 lit. a DSGVO).',
        },
        {
          heading: 'Empfänger und Drittlandübermittlung',
          text: 'Hosting-Anbieter ist Cloudflare, Inc. als Auftragsverarbeiter. Eine Übermittlung in Länder außerhalb der EU kann dabei stattfinden; sie stützt sich auf die vom Anbieter bereitgestellten Garantien, etwa Standardvertragsklauseln oder den EU-US Data Privacy Framework.',
        },
        {
          heading: 'Speicherdauer',
          text: 'Server-Logs werden vom Hosting-Anbieter nach dessen Vorgaben nur kurz aufbewahrt. Die Inhalte der Website bleiben bestehen, bis sie geändert oder gelöscht werden.',
        },
        {
          heading: 'Ihre Rechte',
          text: 'Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Widerspruch sowie, wo die Verarbeitung auf Einwilligung beruht, auf Widerruf mit Wirkung für die Zukunft. Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren.',
        },
        { heading: 'Cookies und Tracking', text: 'Diese Website verwendet keine Cookies und kein Tracking.' },
      ],
    };
  }
  return {
    intro: 'This page explains which personal data is processed when you visit this website.',
    sections: [
      { heading: 'Controller', text: `${controller}, reachable at ${contact}.` },
      {
        heading: 'What is processed',
        text: 'The pages contain information about the person presented. When you visit, the hosting provider stores technically necessary server logs (for example IP address, time, requested page). We do not set cookies, use no analytics or tracking tools and embed no third-party content.',
      },
      {
        heading: 'Legal basis',
        text: 'Server logs: legitimate interest in secure and stable operation (Art. 6(1)(f) GDPR). Publishing information about another person: that person’s consent (Art. 6(1)(a) GDPR).',
      },
      {
        heading: 'Recipients and transfers outside the EU',
        text: 'The hosting provider is Cloudflare, Inc., acting as processor. Data may be transferred to countries outside the EU; this relies on the safeguards the provider offers, such as standard contractual clauses or the EU-US Data Privacy Framework.',
      },
      {
        heading: 'Retention',
        text: 'Server logs are kept by the hosting provider only for a short time under its own rules. The content of the website stays until it is changed or deleted.',
      },
      {
        heading: 'Your rights',
        text: 'You have the right of access, correction, erasure, restriction of processing and objection, and, where processing is based on consent, to withdraw it with effect for the future. You may also lodge a complaint with a supervisory authority.',
      },
      { heading: 'Cookies and tracking', text: 'This website uses no cookies and no tracking.' },
    ],
  };
}
