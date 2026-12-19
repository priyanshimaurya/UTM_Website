const SITE_ORIGIN = 'https://www.umtpackaging.com';
const DEFAULT_IMAGE = `${SITE_ORIGIN}/assets/umt-logo.png`;

function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function setDynamicJsonLd(payload) {
  const existing = document.getElementById('umt-dynamic-jsonld');
  if (!payload) {
    if (existing) existing.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.id = 'umt-dynamic-jsonld';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(payload);
  if (!existing) {
    document.head.appendChild(script);
  }
}

export function buildBreadcrumbJsonLd(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith('http') ? item.path : `${SITE_ORIGIN}${item.path}`,
    })),
  };
}

export function buildFaqJsonLd(faqs) {
  if (!Array.isArray(faqs) || faqs.length === 0) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildProductJsonLd(machine, canonicalPath) {
  const url = `${SITE_ORIGIN}${canonicalPath}`;
  const img = machine.image?.startsWith('http')
    ? machine.image
    : `${SITE_ORIGIN}${machine.image || '/assets/umt-logo.png'}`;

  return {
    '@type': 'Product',
    name: `${machine.code} ${machine.categoryLabel}`.trim(),
    model: machine.code,
    sku: machine.id.toUpperCase(),
    brand: {
      '@type': 'Brand',
      name: 'Usha Machine Tools',
    },
    manufacturer: {
      '@type': 'Organization',
      '@id': `${SITE_ORIGIN}/#organization`,
      name: 'Usha Machine Tools',
    },
    category: machine.categoryLabel,
    image: img,
    description: `${machine.tagline} ${machine.description}`,
    url,
  };
}

export function buildArticleJsonLd(post) {
  const url = `${SITE_ORIGIN}/blogs/${post.slug}`;
  const img = post.image?.startsWith('http')
    ? post.image
    : `${SITE_ORIGIN}${post.image || '/assets/umt-logo.png'}`;

  return {
    '@type': 'Article',
    headline: post.title,
    description: post.metaDescription || post.excerpt,
    image: img,
    datePublished: '2026-12-17',
    dateModified: '2026-12-19',
    author: {
      '@type': 'Person',
      name: 'Tanmay Nayak',
      jobTitle: 'Operations & Packaging Automation Lead',
      worksFor: {
        '@type': 'Organization',
        name: 'Usha Machine Tools',
      },
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE_ORIGIN}/#organization`,
      name: 'Usha Machine Tools',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_ORIGIN}/assets/umt-logo.png`,
      },
    },
    mainEntityOfPage: url,
  };
}

export function applySeoMeta({
  title,
  description,
  keywords,
  canonicalPath = '/',
  ogType = 'website',
  imagePath = '/assets/umt-logo.png',
  jsonLdGraph = null,
}) {
  const fullTitle = title || 'Usha Machine Tools | Packaging Machine Manufacturer in India';
  const fullDesc =
    description ||
    'Usha Machine Tools, Vasai East: packaging machine manufacturer since 1984. Bottle unscramblers, vision orientation, soap billeting, string folding machines.';
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath === '/' ? '/' : canonicalPath}`;
  const imageUrl = imagePath.startsWith('http') ? imagePath : `${SITE_ORIGIN}${imagePath}`;

  document.title = fullTitle;
  upsertMeta('name', 'description', fullDesc);
  if (keywords) {
    upsertMeta('name', 'keywords', keywords);
  }
  upsertCanonical(canonicalUrl);

  upsertMeta('property', 'og:type', ogType);
  upsertMeta('property', 'og:site_name', 'Usha Machine Tools');
  upsertMeta('property', 'og:title', fullTitle);
  upsertMeta('property', 'og:description', fullDesc);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', imageUrl || DEFAULT_IMAGE);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', fullTitle);
  upsertMeta('name', 'twitter:description', fullDesc);
  upsertMeta('name', 'twitter:image', imageUrl || DEFAULT_IMAGE);

  const validNodes = Array.isArray(jsonLdGraph) ? jsonLdGraph.filter(Boolean) : [];
  if (validNodes.length > 0) {
    setDynamicJsonLd({
      '@context': 'https://schema.org',
      '@graph': validNodes,
    });
  } else {
    setDynamicJsonLd(null);
  }
}
