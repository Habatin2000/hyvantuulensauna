import { NextRequest, NextResponse } from 'next/server';
import { authenticateClient, booklaClientBooking } from '../../lib/booking';

const BOOKLA_BASE_URL = process.env.BOOKLA_BASE_URL || 'https://eu.bookla.com/api/v1';
const COMPANY_ID = process.env.BOOKLA_COMPANY_ID;
const API_KEY = process.env.BOOKLA_API_KEY;
const SUMMER_SERVICE_ID = '3ea1445e-c830-4604-a294-3dbe124446a5';
const RESOURCE_NAMES: Record<string, string> = {
  '3dd71bee-f303-463e-ad78-e05b4faa2234': 'Aalto',
  '3bffeff6-4ef4-4865-a99b-370b956e355e': 'Virta',
};

interface SummerBookingRequest {
  startTime: string;
  duration: string;
  resourceId: string;
  client: {
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
  };
  spots?: number;
  giftCardCode?: string;
}

export async function POST(request: NextRequest) {
  if (!COMPANY_ID || !API_KEY) {
    return NextResponse.json(
      { error: 'Missing Bookla configuration' },
      { status: 500 }
    );
  }

  try {
    const body: SummerBookingRequest = await request.json();

    const { startTime, duration, resourceId, client, spots } = body;
    const giftCardCode = body.giftCardCode?.trim().slice(0, 200) ?? '';

    // Don't log the full body — it contains customer PII (name, email, phone).
    console.log('[SUMMER-BOOKING] Request:', { startTime, duration, resourceId, spots });

    // Validate required fields
    if (!startTime || !duration || !resourceId || !client?.email || !client?.firstName || !client?.lastName) {
      return NextResponse.json(
        { error: 'Missing required fields: startTime, duration, resourceId, client.email, client.firstName, client.lastName' },
        { status: 400 }
      );
    }

    // Validate minimum duration: 2h on Mon-Thu, 3h on Fri-Sun (Helsinki time)
    const durationMatch = duration.match(/PT(\d+)H/);
    const durationHours = durationMatch ? parseInt(durationMatch[1]) : 0;
    const startDayName = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Helsinki',
      weekday: 'short',
    }).format(new Date(startTime));
    // Mon-Thu -> 2h, Fri-Sun -> 3h
    const isWeekend = ['Fri', 'Sat', 'Sun'].includes(startDayName);
    const minHours = isWeekend ? 3 : 2;

    if (!durationMatch || durationHours < minHours) {
      return NextResponse.json(
        {
          error: `Minimi varausaika on ${minHours} tuntia`,
          code: 'MIN_DURATION',
          minHours,
        },
        { status: 400 }
      );
    }

    // Step 1: Authenticate client with Bookla
    const auth = await authenticateClient({
      baseUrl: BOOKLA_BASE_URL,
      apiKey: API_KEY,
      companyId: COMPANY_ID,
      email: client.email,
      firstName: client.firstName,
      lastName: client.lastName,
    });

    // Step 2: Create booking via client endpoint
    const result = await booklaClientBooking({
      baseUrl: BOOKLA_BASE_URL,
      accessToken: auth.accessToken,
      companyId: COMPANY_ID,
      serviceId: SUMMER_SERVICE_ID,
      resourceId: resourceId,
      startTime,
      duration,
      spots: spots || 1,
      metaData: client.phone ? { phone: client.phone } : undefined,
      customPurchaseDescription: `Hyvän Tuulen Sauna — Saunalauttaristeily${RESOURCE_NAMES[resourceId] ? ` ${RESOURCE_NAMES[resourceId]}` : ''} (${durationHours} h)`,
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
        console.error('[SUMMER-BOOKING] Bookla rejected booking:', typeof result.error === 'string' ? result.error.slice(0, 500) : result.error);
        return NextResponse.json(
          { error: 'Virheelliset varaustiedot. Tarkista tiedot ja yritä uudelleen.', code: 'BAD_REQUEST' },
          { status: 400 }
        );
      }
      console.error('[SUMMER-BOOKING] Bookla API error:', status, typeof result.error === 'string' ? result.error.slice(0, 500) : result.error);
      return NextResponse.json(
        { error: 'Varauksen luominen epäonnistui. Yritä myöhemmin uudelleen.', code: 'BOOKING_FAILED' },
        { status: 502 }
      );
    }

    // Step 3: Return response based on Bookla's confirmation/payment status
    if (result.isConfirmed) {
      return NextResponse.json({
        success: true,
        requiresPayment: false,
        bookingId: result.bookingId,
        status: result.bookingStatus,
        confirmationCode: result.data?.confirmationCode || result.data?.code,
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

    // Fallback — booking created but no payment required and not confirmed
    return NextResponse.json({
      success: true,
      requiresPayment: false,
      bookingId: result.bookingId,
      status: result.bookingStatus,
    });

  } catch (error) {
    console.error('[SUMMER-BOOKING] Unexpected error:', error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: 'Varauksen luominen epäonnistui', code: 'BOOKING_FAILED' },
      { status: 500 }
    );
  }
}
