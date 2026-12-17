import { NextRequest, NextResponse } from 'next/server';
import { authenticateClient, booklaClientBooking, cancelClientBooking, validateClientCode } from '../lib/booking';
import { findActiveMembership } from '../lib/membership';

const BOOKLA_BASE_URL = process.env.BOOKLA_BASE_URL || 'https://eu.bookla.com/api/v1';
const COMPANY_ID = process.env.BOOKLA_COMPANY_ID;
const SERVICE_ID = process.env.BOOKLA_PUBLIC_SERVICE_ID;
const RESOURCE_ID = process.env.BOOKLA_PUBLIC_RESOURCE_ID;
const API_KEY = process.env.BOOKLA_BOOKING_API_KEY || process.env.BOOKLA_API_KEY;

// Time validation helpers
const TIME_ZONE = 'Europe/Helsinki';

const getHelsinkiDate = (dateStr: string): { dow: number; hour: number; localDate: string } => {
  const date = new Date(dateStr);
  const helsinkiStr = date.toLocaleString('en-US', { timeZone: TIME_ZONE });
  const helsinkiDate = new Date(helsinkiStr);
  const y = helsinkiDate.getFullYear();
  const m = String(helsinkiDate.getMonth() + 1).padStart(2, '0');
  const d = String(helsinkiDate.getDate()).padStart(2, '0');
  return {
    dow: helsinkiDate.getDay(),
    hour: helsinkiDate.getHours(),
    localDate: `${y}-${m}-${d}`,
  };
};

// No hardcoded time validation — Bookla is the source of truth for slot validity

export async function POST(request: NextRequest) {
  if (!COMPANY_ID || !SERVICE_ID || !API_KEY) {
    return NextResponse.json(
      { error: 'Missing Bookla configuration' },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { startTime, tickets, client, useMembership, resourceId: bodyResourceId, attribution } = body;

    if (!startTime || !tickets || !client?.email || !client?.firstName || !client?.lastName) {
      return NextResponse.json(
        { error: 'Missing required fields: startTime, tickets, client.email, client.firstName, client.lastName' },
        { status: 400 }
      );
    }

    const giftCardCode = typeof body.giftCardCode === 'string'
      ? body.giftCardCode.trim().slice(0, 200)
      : '';

    // Log time info for debugging
    const { dow, hour, localDate } = getHelsinkiDate(startTime);
    console.log('[BOOKING] Selected slot:', { dow, hour, localDate });

    // Build tickets map (Bookla expects {ticketId: quantity}, not array)
    const ticketsMap: Record<string, number> = {};
    for (const ticket of tickets) {
      if (ticket.ticketID && ticket.quantity > 0) {
        ticketsMap[ticket.ticketID] = ticket.quantity;
      }
    }

    if (Object.keys(ticketsMap).length === 0) {
      return NextResponse.json(
        { error: 'At least one ticket required' },
        { status: 400 }
      );
    }

    // If the client asks to use a membership, resolve the subscription code
    // server-side from the customer email — the code never leaves the server.
    // Never trust the client: verify the contract is active and has remaining
    // uses, and fall back to a normal paid booking when lookup fails.
    let subscriptionCode: string | undefined;
    if (useMembership === true && !giftCardCode) {
      try {
        const membership = await findActiveMembership(client.email);
        if (membership?.canUseSubscription && membership.code) {
          subscriptionCode = membership.code;
          // Never log the subscription code — it authorizes free bookings.
          console.log('[BOOKING] Member booking — subscription applied server-side');
        } else {
          console.log('[BOOKING] useMembership requested but no usable membership found — proceeding as paid booking');
        }
      } catch (e) {
        console.error('[BOOKING] Membership lookup failed, proceeding as paid booking:', e instanceof Error ? e.message : e);
      }
    }

    // Compute total spots from tickets
    const totalSpots = Object.values(ticketsMap).reduce((sum, qty) => sum + qty, 0);

    // Determine effective resourceID: prefer the one from the selected slot, fallback to env
    const effectiveResourceId = bodyResourceId || RESOURCE_ID || '';

    // Step 1: Authenticate client with Bookla
    const auth = await authenticateClient({
      baseUrl: BOOKLA_BASE_URL,
      apiKey: API_KEY,
      companyId: COMPANY_ID,
      email: client.email,
      firstName: client.firstName,
      lastName: client.lastName,
    });

    // Step 2: Authoritative eligibility — ask Bookla whether the resolved
    // code applies to THIS booking before using it. Never log the code.
    if (subscriptionCode) {
      const validation = await validateClientCode({
        baseUrl: BOOKLA_BASE_URL,
        accessToken: auth.accessToken,
        code: subscriptionCode,
        companyId: COMPANY_ID,
        serviceId: SERVICE_ID,
        resourceId: effectiveResourceId,
        startTime,
        duration: 'PT2H',
        spots: totalSpots,
        tickets: ticketsMap,
      });
      if (validation?.canApply === false) {
        // Bookla says the code does not apply — fall back to a paid booking.
        console.log('[BOOKING] Subscription code not applicable to this booking — proceeding as paid booking');
        subscriptionCode = undefined;
      }
      // validation === null → validation unavailable (network/5xx): keep the
      // local canUseSubscription result rather than blocking the booking.
    }

    const isMemberBooking = Boolean(subscriptionCode);

    // Step 3: Create booking via client endpoint. The code IS sent: Bookla's
    // Bearer-only bookings do NOT auto-redeem (verified E2E, Sep 2026), so the
    // validated code is required for member pricing. The validate pre-check
    // above guards eligibility; the paymentURL safety net below catches the
    // Bookla validate/redeem inconsistency (validate says yes, engine says no).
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

    const purchaseDate = new Intl.DateTimeFormat('fi-FI', {
      timeZone: TIME_ZONE,
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).format(new Date(startTime));
    const purchaseTime = new Intl.DateTimeFormat('fi-FI', {
      timeZone: TIME_ZONE,
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(startTime));
    const ticketCountLabel = `${totalSpots} ${totalSpots === 1 ? 'lippu' : 'lippua'}`;

    const result = await booklaClientBooking({
      baseUrl: BOOKLA_BASE_URL,
      accessToken: auth.accessToken,
      companyId: COMPANY_ID,
      serviceId: SERVICE_ID,
      resourceId: effectiveResourceId,
      startTime,
      duration: 'PT2H',
      spots: totalSpots,
      tickets: ticketsMap,
      metaData: Object.keys(metaData).length > 0 ? metaData : undefined,
      customPurchaseDescription: `Hyvän Tuulen Sauna — Yleinen saunavuoro ${purchaseDate} klo ${purchaseTime}, ${ticketCountLabel} (2 h)`,
      code: subscriptionCode || giftCardCode || undefined,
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
      console.error('[BOOKING] Bookla API error:', status, typeof result.error === 'string' ? result.error.slice(0, 500) : result.error);
      return NextResponse.json(
        { error: 'Varauksen luominen epäonnistui. Yritä myöhemmin uudelleen.', code: 'BOOKING_FAILED' },
        { status: 502 }
      );
    }

    // Step 4: Member fallback — if Bookla still returns a paymentURL for an
    // eligible member (e.g. contract exhausted between check and booking),
    // let the user pay normally instead of erroring.
    if (isMemberBooking && result.isConfirmed) {
      return NextResponse.json({
        success: true,
        requiresPayment: false,
        membershipApplied: true,
        bookingId: result.bookingId,
        status: result.bookingStatus,
        confirmationCode: result.data?.confirmationCode || result.data?.code,
      });
    }

    if (result.paymentURL) {
      if (isMemberBooking) {
        // Safety net: the membership validated but the booking still came back
        // payable (Bookla validate/redeem inconsistency). Cancel the pending
        // booking and surface an error — never send a validated member to
        // Stripe, and never leave orphan pending bookings behind.
        console.error('[BOOKING] Validated member booking returned paymentURL — cancelling and erroring out');
        if (result.bookingId) {
          await cancelClientBooking({
            baseUrl: BOOKLA_BASE_URL,
            accessToken: auth.accessToken,
            bookingId: result.bookingId,
          });
        }
        return NextResponse.json(
          {
            error: 'Jäsenyyttä ei voitu käyttää tähän varaukseen juuri nyt. Varausta ei tehty — kokeile hetken kuluttua uudelleen tai ota yhteyttä info@hyvantuulensauna.fi.',
            code: 'MEMBERSHIP_NOT_APPLIED',
          },
          { status: 502 }
        );
      }
      return NextResponse.json({
        success: false,
        requiresPayment: true,
        membershipApplied: false,
        paymentURL: result.paymentURL,
        bookingId: result.bookingId,
      });
    }

    return NextResponse.json({
      success: true,
      requiresPayment: false,
      membershipApplied: false,
      bookingId: result.bookingId,
      status: result.bookingStatus,
      confirmationCode: result.data?.confirmationCode || result.data?.code,
    });

  } catch (error) {
    console.error('[BOOKING] Unexpected error:', error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: 'Varauksen luominen epäonnistui', code: 'BOOKING_FAILED' },
      { status: 500 }
    );
  }
}
