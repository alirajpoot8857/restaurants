import React from 'react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';

const DAY_CODES = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

export function RestaurantJsonLd() {
  const openingHoursSpecification = RESTAURANT_CONFIG.hours
    .filter((h) => !h.closed)
    .map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: DAY_CODES[h.dayIndex] ?? 'Mo',
      opens: h.open,
      closes: h.close,
    }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: RESTAURANT_CONFIG.name,
    description: RESTAURANT_CONFIG.seo.description,
    servesCuisine: RESTAURANT_CONFIG.cuisineLabel,
    priceRange: RESTAURANT_CONFIG.seo.priceRange,
    telephone: RESTAURANT_CONFIG.contact.phone,
    url: RESTAURANT_CONFIG.seo.canonicalUrl,
    hasMenu: `${RESTAURANT_CONFIG.seo.canonicalUrl}/#menu`,
    image: RESTAURANT_CONFIG.seo.ogImage,
    address: {
      '@type': 'PostalAddress',
      streetAddress: RESTAURANT_CONFIG.location.address,
      addressLocality: RESTAURANT_CONFIG.location.city,
      postalCode: RESTAURANT_CONFIG.location.postalCode,
      addressCountry: RESTAURANT_CONFIG.location.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: RESTAURANT_CONFIG.location.coordinates.lat,
      longitude: RESTAURANT_CONFIG.location.coordinates.lng,
    },
    openingHoursSpecification,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
