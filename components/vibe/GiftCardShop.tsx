'use client';

import Image from 'next/image';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Gift, Loader2, X } from 'lucide-react';
import type { Locale } from './content';
import { GIFT_CARD_PRODUCTS, giftCardCopy } from './giftCardContent';
import { trackBookingStarted, trackLead } from '@/lib/analytics';
import { trackInitiateCheckout } from '@/lib/meta';
import { getAttribution } from '@/lib/attribution';

interface GiftCardProduct {
  id: string;
  amount: number;
  image: string;
  imageAlt: string;
}

export default function GiftCardShop({ locale }: { locale: Locale }) {
  const copy = giftCardCopy[locale];
  const [products, setProducts] = useState<GiftCardProduct[]>([...GIFT_CARD_PRODUCTS]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '' });
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/bookla/giftcards', { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Gift cards unavailable')))
      .then((data: { giftCards?: Array<{ id: string; amount: number }> }) => {
        if (!data.giftCards?.length) return;
        const available = GIFT_CARD_PRODUCTS.flatMap((product) => {
          const booklaProduct = data.giftCards?.find((item) => item.id === product.id);
          return booklaProduct ? [{ ...product, amount: booklaProduct.amount }] : [];
        });
        if (available.length) setProducts(available);
      })
      .catch((fetchError: unknown) => {
        if (fetchError instanceof Error && fetchError.name !== 'AbortError') {
          console.error('Could not refresh gift cards:', fetchError.message);
        }
      });
    return () => controller.abort();
  }, []);

  const selectedIndex = products.findIndex((product) => product.id === selectedId);
  const selected = selectedIndex >= 0 ? products[selectedIndex] : null;

  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) setSelectedId(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedId, submitting]);

  const openCheckout = (id: string) => {
    setSelectedId(id);
    setError(null);
    trackLead({ form_name: 'Gift card checkout opened' });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || selectedIndex < 0) return;
    setSubmitting(true);
    setError(null);
    const name = copy.productNames[selectedIndex];
    const value = selected.amount / 100;

    trackBookingStarted({ value, currency: 'EUR' });
    trackInitiateCheckout({
      content_ids: [selected.id],
      content_name: name,
      currency: 'EUR',
      value,
    });

    try {
      const response = await fetch('/api/bookla/giftcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          giftCardId: selected.id,
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          marketingConsent,
          attribution: getAttribution(),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success || !data.paymentURL) {
        throw new Error(data.error || copy.error);
      }
      window.location.assign(data.paymentURL);
    } catch (submitError) {
      console.error('Gift card purchase failed:', submitError);
      setError(copy.error);
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="vibe-gift-card-grid">
        {products.map((product) => {
          const productIndex = GIFT_CARD_PRODUCTS.findIndex((item) => item.id === product.id);
          return (
            <article className="vibe-gift-card" key={product.id}>
              <div className="vibe-gift-card-image">
                <Image src={product.image} alt={product.imageAlt} fill sizes="(max-width: 760px) 100vw, 50vw" />
                <span><Gift size={15} aria-hidden="true" />{productIndex < 2 ? copy.valueCard : copy.privateSession}</span>
              </div>
              <div className="vibe-gift-card-body">
                <p className="vibe-gift-card-validity">{copy.validity}</p>
                <h3>{copy.productNames[productIndex]}</h3>
                <p>{copy.productDescriptions[productIndex]}</p>
                <div className="vibe-gift-card-footer">
                  <strong>{product.amount / 100} €</strong>
                  <button type="button" onClick={() => openCheckout(product.id)}>
                    {copy.buy}<ArrowUpRight size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {selected && (
        <div className="vibe-gift-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !submitting) setSelectedId(null);
        }}>
          <section className="vibe-gift-modal" role="dialog" aria-modal="true" aria-labelledby="vibe-gift-modal-title">
            <button className="vibe-gift-modal-close" type="button" onClick={() => setSelectedId(null)} disabled={submitting} aria-label={copy.close}>
              <X size={22} aria-hidden="true" />
            </button>
            <p className="vibe-eyebrow">{copy.productNames[selectedIndex]} · {selected.amount / 100} €</p>
            <h2 id="vibe-gift-modal-title">{copy.modalTitle}</h2>
            <p>{copy.modalText}</p>
            <form onSubmit={handleSubmit}>
              <div className="vibe-gift-form-row">
                <label>
                  {copy.firstName}
                  <input type="text" autoComplete="given-name" required value={form.firstName} disabled={submitting} onChange={(event) => setForm({ ...form, firstName: event.target.value })} />
                </label>
                <label>
                  {copy.lastName}
                  <input type="text" autoComplete="family-name" required value={form.lastName} disabled={submitting} onChange={(event) => setForm({ ...form, lastName: event.target.value })} />
                </label>
              </div>
              <label>
                {copy.email}
                <input type="email" autoComplete="email" required value={form.email} disabled={submitting} onChange={(event) => setForm({ ...form, email: event.target.value })} />
              </label>
              <label>
                {copy.phone} <span>({copy.optional})</span>
                <input type="tel" autoComplete="tel" value={form.phone} disabled={submitting} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
              </label>
              <label className="vibe-gift-consent">
                <input type="checkbox" checked={marketingConsent} disabled={submitting} onChange={(event) => setMarketingConsent(event.target.checked)} />
                <span>{copy.marketingConsent}</span>
              </label>
              {error && <p className="vibe-gift-error" role="alert">{error}</p>}
              <button className="vibe-button vibe-gift-submit" type="submit" disabled={submitting}>
                {submitting ? <Loader2 className="vibe-gift-spinner" size={19} aria-hidden="true" /> : <ArrowUpRight size={19} aria-hidden="true" />}
                {submitting ? copy.submitting : copy.submit}
              </button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
