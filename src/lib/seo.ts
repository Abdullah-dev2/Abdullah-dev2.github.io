import { PROFILE } from '../data/profile';
import { getCaseStudy } from '../data/caseStudies';
import { EDUCATION } from '../data/about';
import { resolve } from '../routes';

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function jsonLdScript(data: unknown): string {
  const serialized = JSON.stringify(data).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${serialized}</script>`;
}

export function headFor(path: string): string {
  const match = resolve(path);
  const ogImage = `${PROFILE.siteUrl}/og.jpg`;
  const ogAlt = `${PROFILE.name} — ${PROFILE.role} portfolio and 6-layer AI pipeline`;

  if (match.kind === 'home') {
    const title = `${PROFILE.name} — ${PROFILE.role}`;
    const desc = PROFILE.metaDescription;
    const canonical = `${PROFILE.siteUrl}/`;
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: canonical,
      mainEntity: {
        '@type': 'Person',
        '@id': `${PROFILE.siteUrl}/#person`,
        name: PROFILE.name,
        alternateName: PROFILE.alternateName,
        jobTitle: PROFILE.role,
        url: canonical,
        image: `${PROFILE.siteUrl}${PROFILE.portraitJpg}`,
        worksFor: {
          '@type': 'Organization',
          name: PROFILE.employer,
        },
        alumniOf: {
          '@type': 'EducationalOrganization',
          name: EDUCATION.fullSchool,
        },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Cairo',
          addressCountry: 'EG',
        },
        knowsAbout: [
          'Large language models',
          'Retrieval-augmented generation',
          'Semantic search',
          'Recommender systems',
          'Arabic NLP',
          'LLM evaluation',
          'Computer vision',
          'MLOps',
        ],
        sameAs: [PROFILE.githubUrl, PROFILE.linkedinUrl],
      },
    };

    return [
      `<title>${escapeHtml(title)}</title>`,
      `<meta name="description" content="${escapeAttr(desc)}" />`,
      `<link rel="canonical" href="${escapeAttr(canonical)}" />`,
      `<meta property="og:site_name" content="${escapeAttr(PROFILE.name)}" />`,
      `<meta property="og:locale" content="en_US" />`,
      `<meta property="og:title" content="${escapeAttr(title)}" />`,
      `<meta property="og:description" content="${escapeAttr(desc)}" />`,
      `<meta property="og:type" content="profile" />`,
      `<meta property="og:url" content="${escapeAttr(canonical)}" />`,
      `<meta property="og:image" content="${escapeAttr(ogImage)}" />`,
      `<meta property="og:image:alt" content="${escapeAttr(ogAlt)}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
      `<meta name="twitter:description" content="${escapeAttr(desc)}" />`,
      `<meta name="twitter:image" content="${escapeAttr(ogImage)}" />`,
      jsonLdScript(jsonLd),
    ].join('\n    ');
  }

  if (match.kind === 'case') {
    const study = getCaseStudy(match.slug);
    if (study) {
      const title = `${study.title} — ${PROFILE.name}`;
      const desc = study.plain;
      const canonical = `${PROFILE.siteUrl}${match.path}`;
      const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'TechArticle',
            headline: study.title,
            description: study.plain,
            url: canonical,
            author: {
              '@type': 'Person',
              '@id': `${PROFILE.siteUrl}/#person`,
              name: PROFILE.name,
              url: `${PROFILE.siteUrl}/`,
            },
            keywords: study.stack.join(', '),
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${PROFILE.siteUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Work', item: `${PROFILE.siteUrl}/#work` },
              { '@type': 'ListItem', position: 3, name: study.title, item: canonical },
            ],
          },
        ],
      };

      return [
        `<title>${escapeHtml(title)}</title>`,
        `<meta name="description" content="${escapeAttr(desc)}" />`,
        `<link rel="canonical" href="${escapeAttr(canonical)}" />`,
        `<meta property="og:site_name" content="${escapeAttr(PROFILE.name)}" />`,
        `<meta property="og:locale" content="en_US" />`,
        `<meta property="og:title" content="${escapeAttr(title)}" />`,
        `<meta property="og:description" content="${escapeAttr(desc)}" />`,
        `<meta property="og:type" content="article" />`,
        `<meta property="og:url" content="${escapeAttr(canonical)}" />`,
        `<meta property="og:image" content="${escapeAttr(ogImage)}" />`,
        `<meta property="og:image:alt" content="${escapeAttr(ogAlt)}" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
        `<meta name="twitter:description" content="${escapeAttr(desc)}" />`,
        `<meta name="twitter:image" content="${escapeAttr(ogImage)}" />`,
        jsonLdScript(jsonLd),
      ].join('\n    ');
    }
  }

  const title = `Page not found — ${PROFILE.name}`;
  const desc = `The page you requested does not exist on ${PROFILE.domain}.`;
  return [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeAttr(desc)}" />`,
    `<meta name="robots" content="noindex" />`,
  ].join('\n    ');
}
