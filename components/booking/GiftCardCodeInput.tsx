'use client';

import { Gift } from 'lucide-react';

type BookingLocale = 'fi' | 'en' | 'es' | 'fr' | 'de';

const copy = {
  fi: {
    summary: 'Onko sinulla lahjakortti?',
    label: 'Lahjakorttikoodi',
    placeholder: 'Syötä lahjakorttikoodi',
    hint: 'Koodi otetaan käyttöön varauksen yhteydessä.',
    membershipHint: 'Jos syötät lahjakorttikoodin, sarjakorttia ei käytetä tässä varauksessa.',
    invalid: 'Lahjakorttikoodia ei voitu käyttää tähän varaukseen. Tarkista koodi ja kortin voimassaolo.',
  },
  en: {
    summary: 'Do you have a gift card?',
    label: 'Gift card code',
    placeholder: 'Enter gift card code',
    hint: 'The code will be applied when you complete the booking.',
    membershipHint: 'If you enter a gift card code, your sauna card will not be used for this booking.',
    invalid: 'The gift card code could not be used for this booking. Check the code and its validity.',
  },
  es: {
    summary: '¿Tienes una tarjeta regalo?',
    label: 'Código de la tarjeta regalo',
    placeholder: 'Introduce el código',
    hint: 'El código se aplicará al completar la reserva.',
    membershipHint: 'Si introduces una tarjeta regalo, tu bono de sauna no se utilizará en esta reserva.',
    invalid: 'No se pudo utilizar la tarjeta regalo en esta reserva. Comprueba el código y su validez.',
  },
  fr: {
    summary: 'Avez-vous une carte cadeau ?',
    label: 'Code de la carte cadeau',
    placeholder: 'Saisissez le code',
    hint: 'Le code sera appliqué lors de la réservation.',
    membershipHint: 'Si vous saisissez une carte cadeau, votre carte multi-entrées ne sera pas utilisée pour cette réservation.',
    invalid: 'La carte cadeau n’a pas pu être utilisée pour cette réservation. Vérifiez le code et sa validité.',
  },
  de: {
    summary: 'Haben Sie eine Geschenkkarte?',
    label: 'Geschenkkarten-Code',
    placeholder: 'Code eingeben',
    hint: 'Der Code wird beim Abschluss der Buchung angewendet.',
    membershipHint: 'Wenn Sie eine Geschenkkarte eingeben, wird Ihre Mehrfachkarte für diese Buchung nicht verwendet.',
    invalid: 'Die Geschenkkarte konnte für diese Buchung nicht verwendet werden. Prüfen Sie den Code und seine Gültigkeit.',
  },
} as const;

export function getGiftCardErrorMessage(locale: BookingLocale): string {
  return copy[locale].invalid;
}

interface GiftCardCodeInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  locale: BookingLocale;
  showMembershipHint?: boolean;
  disabled?: boolean;
}

export default function GiftCardCodeInput({
  id,
  value,
  onChange,
  locale,
  showMembershipHint = false,
  disabled = false,
}: GiftCardCodeInputProps) {
  const t = copy[locale];

  return (
    <details className="rounded-lg border border-stone-200 bg-stone-50 p-3">
      <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium text-stone-700">
        <Gift className="h-4 w-4 text-lake" aria-hidden="true" />
        {t.summary}
      </summary>
      <div className="mt-3">
        <label htmlFor={id} className="block text-sm font-medium text-stone-700">
          {t.label}
        </label>
        <input
          id={id}
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={t.placeholder}
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          maxLength={200}
          className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-lake focus:outline-none focus:ring-1 focus:ring-lake disabled:opacity-60"
        />
        <p className="mt-2 text-xs leading-relaxed text-stone-500">
          {t.hint}{showMembershipHint ? ` ${t.membershipHint}` : ''}
        </p>
      </div>
    </details>
  );
}
