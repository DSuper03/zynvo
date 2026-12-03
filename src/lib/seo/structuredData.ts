export const SITE = 'https://www.zynvosocial.com';

export const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Zynvo',
  alternateName: 'Zynvo Social',
  url: SITE,
  logo: `${SITE}/zynvo-new-logo.png`,
  description:
    'Zynvo is the behavioral layer for campus life—connecting students, clubs, and colleges in one activity loop.',
  foundingDate: '2026',
  founders: [
    { '@type': 'Person', name: 'Anirban Ghosh', jobTitle: 'CEO & Founder' },
    { '@type': 'Person', name: 'Mohak Chakraborty', jobTitle: 'COO' },
    { '@type': 'Person', name: 'Swarnendu Ghosh', jobTitle: 'CTO' },
  ],
  sameAs: [
    'https://x.com/Zynvonow',
    'https://www.linkedin.com/company/dsuper03',
    'https://www.instagram.com/zynvo.social',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    email: 'zynvosocial@gmail.com',
    availableLanguage: 'English',
    url: `${SITE}/contact`,
  },
};

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: SITE + item.path,
    })),
  };
}

export function shareImage(path: string) {
  return {
    url: path,
    width: 1200,
    height: 630,
    alt: 'Zynvo',
    type: 'image/png' as const,
  };
}
