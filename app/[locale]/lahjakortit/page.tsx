import type { Metadata } from 'next';
import VibeGiftCardsPage from '@/components/vibe/VibeGiftCardsPage';
import { GIFT_CARD_PRODUCTS, giftCardCopy } from '@/components/vibe/giftCardContent';
import type { Locale } from '@/components/vibe/content';
import {
  generateBreadcrumbSchema,
  getHomeLabel,
  getLanguageAlternates,
  getLocalizedPageUrl,
  getOpenGraphLocale,
  normalizePageLocale,
} from '../schema';
import { SITE_URL } from '@/lib/site';

const PAGE_PATH = '/lahjakortit';
const PAGE_IMAGE = `${SITE_URL}/images/gallery-sunset-raft.webp`;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale = normalizePageLocale(locale) as Locale;
  const copy = giftCardCopy[safeLocale];
  const pageUrl = getLocalizedPageUrl(PAGE_PATH, safeLocale);

  return {
    title: { absolute: copy.metaTitle },
    description: copy.metaDescription,
    alternates: {
      canonical: pageUrl,
      languages: getLanguageAlternates(PAGE_PATH),
    },
    openGraph: {
      title: copy.metaTitle,
      description: copy.metaDescription,
      url: pageUrl,
      locale: getOpenGraphLocale(safeLocale),
      images: [{ url: PAGE_IMAGE, alt: copy.heroTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: copy.metaTitle,
      description: copy.metaDescription,
      images: [{ url: PAGE_IMAGE, alt: copy.heroTitle }],
    },
  };
}

export default async function GiftCardsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = normalizePageLocale(locale) as Locale;
  const copy = giftCardCopy[safeLocale];
  const pageUrl = getLocalizedPageUrl(PAGE_PATH, safeLocale);

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: getHomeLabel(safeLocale), url: getLocalizedPageUrl('/', safeLocale) },
    { name: copy.metaTitle.split(' | ')[0], url: pageUrl },
  ]);

  const giftCardsSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: copy.metaTitle,
    description: copy.metaDescription,
    url: pageUrl,
    mainEntity: {
      '@type': 'OfferCatalog',
      name: copy.shopTitle,
      itemListElement: GIFT_CARD_PRODUCTS.map((product, index) => ({
        '@type': 'Offer',
        name: copy.productNames[index],
        description: copy.productDescriptions[index],
        price: product.amount / 100,
        priceCurrency: 'EUR',
        availability: 'https://schema.org/InStock',
        url: `${pageUrl}#lahjakortit`,
        seller: { '@id': `${SITE_URL}/#organization` },
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbSchema, giftCardsSchema]) }}
      />
      <VibeGiftCardsPage locale={safeLocale} />
    </>
  );
}
