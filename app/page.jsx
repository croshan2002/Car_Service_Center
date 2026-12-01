import Experience from '@/components/Experience'
import { SITE_URL, SHOP, HOURS, SERVICES, CAR_TYPES, VISIT_STEPS, FAQ, LAST_UPDATED, priceFor } from '@/lib/content'

// Structured data for search engines and AI assistants, built from lib/content.js.
function jsonLd() {
  const biz = { '@id': `${SITE_URL}/#business` }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AutoRepair',
        '@id': `${SITE_URL}/#business`,
        name: SHOP.name,
        legalName: SHOP.legalName,
        description: SHOP.summary,
        url: SITE_URL,
        image: [`${SITE_URL}/opengraph-image`],
        logo: `${SITE_URL}/icon.svg`,
        telephone: SHOP.phone,
        email: SHOP.email,
        priceRange: '₹₹',
        address: {
          '@type': 'PostalAddress',
          streetAddress: SHOP.street,
          addressLocality: SHOP.city,
          addressRegion: SHOP.region,
          postalCode: SHOP.postcode,
          addressCountry: SHOP.country,
        },
        geo: { '@type': 'GeoCoordinates', latitude: SHOP.geo.lat, longitude: SHOP.geo.lng },
        openingHoursSpecification: HOURS.filter((h) => h.open).map((h) => ({
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: `https://schema.org/${h.day}`,
          opens: h.open,
          closes: h.close,
        })),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Car services',
          itemListElement: SERVICES.map((s) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: s.name, description: s.text, provider: biz },
            priceSpecification: CAR_TYPES.map((c) => ({
              '@type': 'UnitPriceSpecification',
              price: priceFor(s, c.id),
              priceCurrency: 'INR',
              name: c.name,
            })),
          })),
        },
      },
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: SHOP.name, publisher: biz, inLanguage: 'en-IN' },
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/#webpage`,
        url: SITE_URL,
        name: `${SHOP.name}: car service in Madhapur, Hyderabad`,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: biz,
        dateModified: LAST_UPDATED,
        inLanguage: 'en-IN',
      },
      {
        '@type': 'HowTo',
        '@id': `${SITE_URL}/#how`,
        name: `How a car service visit works at ${SHOP.name}`,
        step: VISIT_STEPS.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.title, text: s.text })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/#faq`,
        mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ],
  }
}

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, '\\u003c') }} />
      <Experience />
    </>
  )
}
