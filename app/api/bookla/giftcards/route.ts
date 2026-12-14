import { NextRequest, NextResponse } from 'next/server';
import { booklaFetch, getBooklaConfig } from '@/app/api/bookla/lib/bookla-fetch';
import { authenticateClient } from '@/app/api/bookla/lib/booking';
import { GIFT_CARD_PRODUCTS } from '@/components/vibe/giftCardContent';

const GIFT_CARD_IDS = GIFT_CARD_PRODUCTS.map((product) => product.id);

interface BooklaGiftCard {
  id: string;
  title: string;
  amount: number;
  currency: string;
  active: boolean;
  archivedAt?: string | null;
  availableFrom?: string | null;
  availableTo?: string | null;
  validityDuration?: string | null;
}

export async function GET() {
  const { companyId } = getBooklaConfig();
  if (!companyId) {
    return NextResponse.json({ error: 'Missing Bookla configuration' }, { status: 500 });
  }

  try {
    const response = await booklaFetch(`/companies/${companyId}/plugins/giftcards/list`, {
      cache: 'no-store',
    });
    if (!response.ok) {
      console.error('[GIFTCARDS] List failed:', response.status);
      return NextResponse.json({ error: 'Gift cards unavailable' }, { status: 502 });
    }

    const data = await response.json() as BooklaGiftCard[];
    const now = Date.now();
    const giftCards = GIFT_CARD_IDS.flatMap((id) => {
      const card = data.find((item) => item.id === id);
      if (!card || !card.active || card.archivedAt) return [];
      if (card.availableFrom && Date.parse(card.availableFrom) > now) return [];
      if (card.availableTo && Date.parse(card.availableTo) < now) return [];
      return [{
        id: card.id,
        title: card.title,
        amount: card.amount,
        currency: card.currency,
        validityDuration: card.validityDuration ?? null,
      }];
    });

    return NextResponse.json(
      { giftCards },
      { headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' } },
    );
  } catch (error) {
    console.error('[GIFTCARDS] Error:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Gift cards unavailable' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { baseUrl, companyId, apiKey } = getBooklaConfig();
  if (!companyId || !apiKey) {
    return NextResponse.json({ error: 'Missing Bookla configuration' }, { status: 500 });
  }

  try {
    const body = await request.json();
    const product = GIFT_CARD_PRODUCTS.find((item) => item.id === body.giftCardId);
    const firstName = typeof body.firstName === 'string' ? body.firstName.trim() : '';
    const lastName = typeof body.lastName === 'string' ? body.lastName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!product) {
      return NextResponse.json({ error: 'Invalid gift card selected' }, { status: 400 });
    }
    if (!firstName || !lastName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Valid name and email are required' }, { status: 400 });
    }

    const auth = await authenticateClient({
      baseUrl,
      apiKey,
      companyId,
      email,
      firstName,
      lastName,
    });

    const metaData: Record<string, unknown> = {
      anvalue: product.amount / 100,
      anitem: `Gift card ${product.amount / 100} EUR`,
    };
    if (typeof body.phone === 'string' && body.phone.trim()) metaData.phone = body.phone.trim();
    if (typeof body.attribution?.gclid === 'string') metaData.gclid = body.attribution.gclid;
    if (typeof body.attribution?.gaClientId === 'string') metaData.gacid = body.attribution.gaClientId;
    if (typeof body.attribution?.gaSessionId === 'string') metaData.gasid = body.attribution.gaSessionId;
    if (body.marketingConsent === true) metaData.mkconsent = true;

    const response = await fetch(`${baseUrl}/companies/${companyId}/plugins/giftcards/client/orders`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${auth.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ giftCardID: product.id, metaData }),
    });
    const responseText = await response.text();
    let data: {
      id?: string;
      paymentURL?: string;
      paymentUrl?: string;
      item?: { id?: string; paymentURL?: string; paymentUrl?: string };
    } | null = null;
    try {
      data = JSON.parse(responseText);
    } catch {
      // Bookla returned a non-JSON error response.
    }

    console.log('[GIFTCARDS] Purchase response:', {
      status: response.status,
      giftCardId: product.id,
      hasPaymentURL: Boolean(data?.paymentURL ?? data?.paymentUrl ?? data?.item?.paymentURL ?? data?.item?.paymentUrl),
    });

    if (!response.ok) {
      console.error('[GIFTCARDS] Purchase failed:', response.status, responseText.slice(0, 500));
      return NextResponse.json({ error: 'Gift card purchase failed' }, { status: 502 });
    }

    const paymentURL = data?.paymentURL ?? data?.paymentUrl ?? data?.item?.paymentURL ?? data?.item?.paymentUrl;
    if (!paymentURL) {
      console.error('[GIFTCARDS] No payment URL in Bookla response');
      return NextResponse.json({ error: 'Gift card purchase failed' }, { status: 502 });
    }

    return NextResponse.json({
      success: true,
      paymentURL,
      orderId: data?.id ?? data?.item?.id ?? null,
    });
  } catch (error) {
    console.error('[GIFTCARDS] Purchase error:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Gift card purchase failed' }, { status: 500 });
  }
}
