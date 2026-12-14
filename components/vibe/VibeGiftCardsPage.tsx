import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Locale } from './content';
import { giftCardCopy } from './giftCardContent';
import { getVibeRoute } from './routes';
import GiftCardShop from './GiftCardShop';
import VibeHeroBackdrop from './VibeHeroBackdrop';

const heroImageAlt: Record<Locale, string> = {
  fi: 'Kaksi saunalauttaa tyynellä merellä auringonlaskussa',
  en: 'Two sauna rafts on calm water at sunset',
  es: 'Dos saunas flotantes sobre el agua en calma al atardecer',
  fr: 'Deux saunas flottants sur une mer calme au coucher du soleil',
  de: 'Zwei Saunafloße auf ruhigem Wasser bei Sonnenuntergang',
};

export default function VibeGiftCardsPage({ locale }: { locale: Locale }) {
  const copy = giftCardCopy[locale];

  return (
    <main id="main-content">
      <section className="vibe-inner-hero" aria-labelledby="vibe-gift-title">
        <VibeHeroBackdrop />
        <div className="vibe-inner-hero-copy">
          <p className="vibe-eyebrow">{copy.eyebrow}</p>
          <h1 id="vibe-gift-title">{copy.heroTitle}</h1>
          <p>{copy.heroText}</p>
          <div className="vibe-inner-hero-actions">
            <a className="vibe-button" href="#lahjakortit">
              {copy.heroCta}<ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <a className="vibe-text-link" href="#lahjan-kaytto">
              {copy.readMore}<ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="vibe-inner-hero-image">
          <Image src="/images/gallery-sunset-raft.webp" alt={heroImageAlt[locale]} fill priority sizes="(max-width: 760px) 100vw, 45vw" />
        </div>
      </section>

      <section id="lahjakortit" className="vibe-gift-cards-section" aria-labelledby="vibe-gift-shop-title">
        <div className="vibe-gift-cards-heading">
          <p className="vibe-eyebrow">{copy.shopEyebrow}</p>
          <h2 id="vibe-gift-shop-title">{copy.shopTitle}</h2>
          <p>{copy.shopText}</p>
        </div>
        <GiftCardShop locale={locale} />
      </section>

      <section id="lahjan-kaytto" className="vibe-detail" aria-labelledby="vibe-gift-how-title">
        <div className="vibe-detail-intro">
          <p className="vibe-eyebrow">{copy.howEyebrow}</p>
          <h2 id="vibe-gift-how-title">{copy.howTitle}</h2>
        </div>
        <ol className="vibe-detail-list">
          {copy.steps.map((step) => (
            <li key={step.number}>
              <span>{step.number}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="vibe-next" aria-labelledby="vibe-gift-next-title">
        <p className="vibe-eyebrow">{copy.nextEyebrow}</p>
        <h2 id="vibe-gift-next-title">{copy.nextTitle}</h2>
        <p>{copy.nextText}</p>
        <div className="vibe-next-actions">
          <Link className="vibe-next-main" href={getVibeRoute('julkinen-sauna', locale)}>
            {copy.publicCta}<ArrowUpRight aria-hidden="true" />
          </Link>
          <Link className="vibe-next-secondary" href={getVibeRoute('avanto', locale)}>
            {copy.privateCta}<ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
