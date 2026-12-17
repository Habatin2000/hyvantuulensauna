import { NextRequest, NextResponse } from 'next/server';
import { authenticateClient, booklaClientBooking } from '../../lib/booking';

const BOOKLA_BASE_URL = process.env.BOOKLA_BASE_URL || 'https://eu.bookla.com/api/v1';
const COMPANY_ID = process.env.BOOKLA_COMPANY_ID;
const API_KEY = process.env.BOOKLA_API_KEY;
const WINTER_SERVICE_ID = '8ecd1d49-ae5b-4c56-a62d-2cffb2314143';
const MINI_CRUISE_SERVICE_ID = '533f08d0-c5ab-4358-a300-6d87295a2a26';
const RESOURCE_NAMES: Record<string, string> = {
  '3dd71bee-f303-463e-ad78-e05b4faa2234': 'Aalto',
  '3bffeff6-4ef4-4865-a99b-370b956e355e': 'Virta',
};

function formatDuration(duration: string): string {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  const hours = Number(match?.[1] ?? 0);
  const minutes = Number(match?.[2] ?? 0);
  if (hours && minutes === 30) return `${hours},5 h`;
  if (hours && minutes) return `${hours} h ${minutes} min`;
  if (hours) return `${hours} h`;
  return `${minutes} min`;
}

export async function POST(request: NextRequest) {
  if (!COMPANY_ID || !API_KEY) {
    return NextResponse.json(
      { error: 'Missing Bookla configuration' },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { serviceId, resourceId, startTime, duration, client, spots, attribution } = body;

    if (!serviceId || !resourceId || !startTime || !client?.email || !client?.firstName || !client?.lastName) {
      return NextResponse.json(
        { error: 'Missing required fields: serviceId, resourceId, startTime, client.email, client.firstName, client.lastName' },
        { status: 400 }
      );
    }

    const giftCardCode = typeof body.giftCardCode === 'string'
      ? body.giftCardCode.trim().slice(0, 200)
      : '';

    console.log('[MINICRUISE-BOOKING] Creating booking:', { serviceId, resourceId, startTime, duration: duration || 'PT1H30M', spots: spots || 1 });

    const auth = await authenticateClient({
      baseUrl: BOOKLA_BASE_URL,
      apiKey: API_KEY,
      companyId: COMPANY_ID,
      email: client.email,
      firstName: client.firstName,
      lastName: client.lastName,
    });

    // metaData travels with the booking and is echoed back in the Bookla
    // webhook payload — this is how the server-side conversion recovers the
    // ad click id (gclid), GA4 client id and the exact item/value.
    const metaData: Record<string, unknown> = {};
    if (client.phone) metaData.phone = client.phone;
    if (attribution?.gclid) metaData.gclid = String(attribution.gclid);
    if (attribution?.gaClientId) metaData.gacid = String(attribution.gaClientId);
    if (attribution?.gaSessionId) metaData.gasid = String(attribution.gaSessionId);
    if (body.marketingConsent === true) metaData.mkconsent = true;
    if (typeof attribution?.value === 'number') metaData.anvalue = attribution.value;
    if (attribution?.itemName) metaData.anitem = String(attribution.itemName);

    const bookingDuration = duration || 'PT1H30M';
    const resourceName = RESOURCE_NAMES[resourceId];
    const productName = serviceId === WINTER_SERVICE_ID
      ? 'Yksityisvuoro'
      : serviceId === MINI_CRUISE_SERVICE_ID
        ? 'Miniristeily'
        : 'Saunavuoro';

    const result = await booklaClientBooking({
      baseUrl: BOOKLA_BASE_URL,
      accessToken: auth.accessToken,
      companyId: COMPANY_ID,
      serviceId: serviceId,
      resourceId: resourceId,
      startTime,
      duration: bookingDuration,
      spots: spots || 1,
      metaData: Object.keys(metaData).length > 0 ? metaData : undefined,
      customPurchaseDescription: `Hyvän Tuulen Sauna — ${productName}${resourceName ? ` ${resourceName}` : ''} (${formatDuration(bookingDuration)})`,
      code: giftCardCode || undefined,
    });

    if (!result.ok) {
      const status = result.status || 502;
      if (status === 400 && giftCardCode) {
        return NextResponse.json(
          { error: 'Lahjakorttikoodia ei voitu käyttää tähän varaukseen.', code: 'GIFT_CARD_INVALID' },
          { status: 400 }
        );
      }
      if (status === 409) {
        return NextResponse.json(
          { error: 'Tämä aika on jo varattu. Valitse toinen aika.', code: 'SLOT_UNAVAILABLE' },
          { status: 409 }
        );
      }
      if (status === 400) {
        console.error('[MINICRUISE-BOOKING] Bookla rejected booking:', typeof result.error === 'string' ? result.error.slice(0, 500) : result.error);
        return NextResponse.json(
          { error: 'Virheelliset varaustiedot. Tarkista tiedot ja yritä uudelleen.', code: 'BAD_REQUEST' },
          { status: 400 }
        );
      }
      console.error('[MINICRUISE-BOOKING] Bookla API error:', status, typeof result.error === 'string' ? result.error.slice(0, 500) : result.error);
      return NextResponse.json(
        { error: 'Varauksen luominen epäonnistui. Yritä myöhemmin uudelleen.', code: 'BOOKING_FAILED' },
        { status: 502 }
      );
    }

    if (result.isConfirmed) {
      return NextResponse.json({
        success: true,
        requiresPayment: false,
        bookingId: result.bookingId,
        confirmationCode: result.data?.confirmationCode,
      });
    }

    if (result.paymentURL) {
      return NextResponse.json({
        success: false,
        requiresPayment: true,
        paymentUrl: result.paymentURL,
        bookingId: result.bookingId,
      });
    }

    return NextResponse.json({
      success: true,
      requiresPayment: false,
      bookingId: result.bookingId,
    });

  } catch (error) {
    console.error('[MINICRUISE-BOOKING] Unexpected error:', error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: 'Varauksen luominen epäonnistui', code: 'BOOKING_FAILED' },
      { status: 500 }
    );
  }
}
