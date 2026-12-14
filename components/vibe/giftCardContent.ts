import type { Locale } from './content';

export const GIFT_CARD_PRODUCTS = [
  { id: 'c83b86c0-cc39-4a69-9a19-358fb8f834e3', amount: 3000, image: '/images/gallery-winter-sunset.webp', imageAlt: 'Saunalautta ja luminen laituri talvisessa auringonlaskussa' },
  { id: '21e76a08-f4fd-492d-8961-f93d472470c0', amount: 6000, image: '/images/gallery-sauna-interior.webp', imageAlt: 'Näkymä saunan ovesta puulauteille ja kiukaalle' },
  { id: '8d9f3b12-da29-47c5-9a6e-67506f901f23', amount: 12000, image: '/images/vibe-hero-upright.webp', imageAlt: 'Virta-saunalautta lumisessa talvimaisemassa iltahämärässä' },
  { id: '51230afb-b287-4ab3-b116-866215026103', amount: 14000, image: '/images/saunaboat-winter-sun.webp', imageAlt: 'Aalto-saunalautta jäätyneen meren äärellä talvisessa auringonpaisteessa' },
] as const;

export interface GiftCardCopy {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  heroTitle: string;
  heroText: string;
  heroCta: string;
  readMore: string;
  shopEyebrow: string;
  shopTitle: string;
  shopText: string;
  validity: string;
  buy: string;
  valueCard: string;
  privateSession: string;
  productNames: [string, string, string, string];
  productDescriptions: [string, string, string, string];
  howEyebrow: string;
  howTitle: string;
  steps: Array<{ number: string; title: string; text: string }>;
  modalTitle: string;
  modalText: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  optional: string;
  marketingConsent: string;
  submit: string;
  submitting: string;
  close: string;
  error: string;
  nextEyebrow: string;
  nextTitle: string;
  nextText: string;
  publicCta: string;
  privateCta: string;
}

export const giftCardCopy: Record<Locale, GiftCardCopy> = {
  fi: {
    metaTitle: 'Lahjakortit saunaan Helsingissä | Hyvän Tuulen Sauna',
    metaDescription: 'Anna lahjaksi saunaelämys Helsingissä. Arvolahjakortit 30 € ja 60 € tai yksityisvuoro Virrassa tai Aallossa. Voimassa 12 kk.',
    eyebrow: 'Lahjakortit · löylyjä lahjaksi',
    heroTitle: 'Anna lahjaksi hyvää tuulta.',
    heroText: 'Puulöylyt, meri ja kiireetön hetki Helsingissä. Valitse arvolahjakortti tai valmis yksityisvuoro.',
    heroCta: 'Valitse lahjakortti',
    readMore: 'Näin lahjakortti toimii',
    shopEyebrow: 'Lahja, joka lämmittää',
    shopTitle: 'Valitse sopiva saunalahja',
    shopText: 'Lahjakortti toimitetaan sähköpostitse maksun jälkeen. Kaikki lahjakortit ovat voimassa 12 kuukautta ostopäivästä.',
    validity: 'Voimassa 12 kk',
    buy: 'Osta lahjakortti',
    valueCard: 'Arvolahjakortti',
    privateSession: 'Yksityisvuoro',
    productNames: ['Lahjakortti 30 €', 'Lahjakortti 60 €', 'Yksityisvuoro Virta', 'Yksityisvuoro Aalto'],
    productDescriptions: [
      'Anna lahjaksi puulöylyjä ja meren äären hetkiä.',
      'Isompi lahja saunan ja meren ystävälle.',
      'Kahden tunnin yksityisvuoro enintään 6 hengelle.',
      'Kahden tunnin yksityisvuoro enintään 10 hengelle.',
    ],
    howEyebrow: 'Helppo lahja',
    howTitle: 'Näin annat saunaelämyksen lahjaksi',
    steps: [
      { number: '01', title: 'Valitse lahjakortti', text: 'Valitse arvolahjakortti tai yksityisvuoro Aallossa tai Virrassa.' },
      { number: '02', title: 'Maksa turvallisesti', text: 'Täytä yhteystietosi ja jatka turvalliseen Stripe-maksuun.' },
      { number: '03', title: 'Välitä lahja', text: 'Saat lahjakortin sähköpostiisi. Saaja voi käyttää sen varausta tehdessään.' },
    ],
    modalTitle: 'Osta lahjakortti',
    modalText: 'Täytä ostajan tiedot. Lahjakortti toimitetaan antamaasi sähköpostiosoitteeseen maksun jälkeen.',
    firstName: 'Etunimi',
    lastName: 'Sukunimi',
    email: 'Sähköposti',
    phone: 'Puhelinnumero',
    optional: 'vapaaehtoinen',
    marketingConsent: 'Haluan saada Hyvän Tuulen Saunan tarjouksia ja uutisia sähköpostiini. (Vapaaehtoinen)',
    submit: 'Jatka turvalliseen maksuun',
    submitting: 'Ohjataan maksuun…',
    close: 'Sulje',
    error: 'Ostoa ei voitu aloittaa. Tarkista tiedot ja yritä uudelleen.',
    nextEyebrow: 'Löylyt odottavat',
    nextTitle: 'Tule sellaisena kuin olet.',
    nextText: 'Tutustu yleisiin vuoroihin tai varaa koko sauna omalle porukalle.',
    publicCta: 'Katso yleiset vuorot',
    privateCta: 'Varaa yksityinen sauna',
  },
  en: {
    metaTitle: 'Sauna gift cards in Helsinki | Hyvän Tuulen Sauna',
    metaDescription: 'Give a sauna experience in Helsinki. Choose a €30 or €60 gift card or a private session on Virta or Aalto. Valid for 12 months.',
    eyebrow: 'Gift cards · share the löyly',
    heroTitle: 'Give the gift of good spirits.',
    heroText: 'Wood-fired löyly, the sea and an unhurried moment in Helsinki. Choose a value card or a private sauna session.',
    heroCta: 'Choose a gift card',
    readMore: 'How gift cards work',
    shopEyebrow: 'A gift that warms',
    shopTitle: 'Choose the right sauna gift',
    shopText: 'The gift card is delivered by email after payment. All gift cards are valid for 12 months from the purchase date.',
    validity: 'Valid for 12 months',
    buy: 'Buy gift card',
    valueCard: 'Value gift card',
    privateSession: 'Private session',
    productNames: ['€30 gift card', '€60 gift card', 'Private session on Virta', 'Private session on Aalto'],
    productDescriptions: [
      'Give wood-fired löyly and moments by the sea.',
      'A bigger gift for someone who loves sauna and the sea.',
      'A two-hour private session for up to 6 people.',
      'A two-hour private session for up to 10 people.',
    ],
    howEyebrow: 'An easy gift',
    howTitle: 'How to give a sauna experience',
    steps: [
      { number: '01', title: 'Choose a gift card', text: 'Choose a value card or a private session on Aalto or Virta.' },
      { number: '02', title: 'Pay securely', text: 'Enter your details and continue to secure Stripe checkout.' },
      { number: '03', title: 'Pass on the gift', text: 'You will receive the gift card by email. The recipient can use it when booking.' },
    ],
    modalTitle: 'Buy a gift card',
    modalText: 'Enter the purchaser’s details. The gift card will be sent to your email after payment.',
    firstName: 'First name',
    lastName: 'Last name',
    email: 'Email',
    phone: 'Phone number',
    optional: 'optional',
    marketingConsent: 'I want to receive offers and news from Hyvän Tuulen Sauna by email. (Optional)',
    submit: 'Continue to secure payment',
    submitting: 'Redirecting to payment…',
    close: 'Close',
    error: 'The purchase could not be started. Check your details and try again.',
    nextEyebrow: 'The löyly awaits',
    nextTitle: 'Come as you are.',
    nextText: 'Explore public sessions or book the whole sauna for your group.',
    publicCta: 'See public sessions',
    privateCta: 'Book a private sauna',
  },
  es: {
    metaTitle: 'Tarjetas regalo de sauna en Helsinki | Hyvän Tuulen Sauna',
    metaDescription: 'Regala una experiencia de sauna en Helsinki. Tarjetas de 30 € o 60 € o una sesión privada en Virta o Aalto. Válidas 12 meses.',
    eyebrow: 'Tarjetas regalo · comparte la sauna',
    heroTitle: 'Regala buenos momentos.',
    heroText: 'Sauna de leña, mar y un momento sin prisas en Helsinki. Elige una tarjeta de valor o una sesión privada.',
    heroCta: 'Elegir tarjeta regalo',
    readMore: 'Cómo funcionan',
    shopEyebrow: 'Un regalo que calienta',
    shopTitle: 'Elige el regalo de sauna adecuado',
    shopText: 'La tarjeta regalo se envía por correo electrónico después del pago. Todas son válidas durante 12 meses desde la compra.',
    validity: 'Válida 12 meses',
    buy: 'Comprar tarjeta regalo',
    valueCard: 'Tarjeta de valor',
    privateSession: 'Sesión privada',
    productNames: ['Tarjeta regalo de 30 €', 'Tarjeta regalo de 60 €', 'Sesión privada en Virta', 'Sesión privada en Aalto'],
    productDescriptions: [
      'Regala sauna de leña y momentos junto al mar.',
      'Un regalo mayor para quien ama la sauna y el mar.',
      'Sesión privada de dos horas para un máximo de 6 personas.',
      'Sesión privada de dos horas para un máximo de 10 personas.',
    ],
    howEyebrow: 'Un regalo fácil',
    howTitle: 'Cómo regalar una experiencia de sauna',
    steps: [
      { number: '01', title: 'Elige una tarjeta', text: 'Elige una tarjeta de valor o una sesión privada en Aalto o Virta.' },
      { number: '02', title: 'Paga de forma segura', text: 'Introduce tus datos y continúa al pago seguro de Stripe.' },
      { number: '03', title: 'Entrega el regalo', text: 'Recibirás la tarjeta por correo electrónico. El destinatario podrá usarla al reservar.' },
    ],
    modalTitle: 'Comprar una tarjeta regalo',
    modalText: 'Introduce los datos del comprador. La tarjeta se enviará a tu correo electrónico después del pago.',
    firstName: 'Nombre',
    lastName: 'Apellidos',
    email: 'Correo electrónico',
    phone: 'Número de teléfono',
    optional: 'opcional',
    marketingConsent: 'Quiero recibir ofertas y noticias de Hyvän Tuulen Sauna por correo electrónico. (Opcional)',
    submit: 'Continuar al pago seguro',
    submitting: 'Redirigiendo al pago…',
    close: 'Cerrar',
    error: 'No se pudo iniciar la compra. Comprueba los datos e inténtalo de nuevo.',
    nextEyebrow: 'La sauna te espera',
    nextTitle: 'Ven tal como eres.',
    nextText: 'Descubre las sesiones públicas o reserva toda la sauna para tu grupo.',
    publicCta: 'Ver sesiones públicas',
    privateCta: 'Reservar sauna privada',
  },
  fr: {
    metaTitle: 'Cartes cadeaux sauna à Helsinki | Hyvän Tuulen Sauna',
    metaDescription: 'Offrez une expérience de sauna à Helsinki. Cartes de 30 € ou 60 € ou séance privée sur Virta ou Aalto. Valables 12 mois.',
    eyebrow: 'Cartes cadeaux · partagez le sauna',
    heroTitle: 'Offrez un moment de bien-être.',
    heroText: 'Sauna au bois, mer et moment sans hâte à Helsinki. Choisissez une carte de valeur ou une séance privée.',
    heroCta: 'Choisir une carte cadeau',
    readMore: 'Comment ça marche',
    shopEyebrow: 'Un cadeau qui réchauffe',
    shopTitle: 'Choisissez le bon cadeau sauna',
    shopText: 'La carte cadeau est envoyée par e-mail après le paiement. Toutes les cartes sont valables 12 mois à partir de la date d’achat.',
    validity: 'Valable 12 mois',
    buy: 'Acheter la carte cadeau',
    valueCard: 'Carte de valeur',
    privateSession: 'Séance privée',
    productNames: ['Carte cadeau de 30 €', 'Carte cadeau de 60 €', 'Séance privée sur Virta', 'Séance privée sur Aalto'],
    productDescriptions: [
      'Offrez un sauna au bois et des moments au bord de la mer.',
      'Un plus grand cadeau pour les amoureux du sauna et de la mer.',
      'Une séance privée de deux heures pour 6 personnes maximum.',
      'Une séance privée de deux heures pour 10 personnes maximum.',
    ],
    howEyebrow: 'Un cadeau facile',
    howTitle: 'Comment offrir une expérience de sauna',
    steps: [
      { number: '01', title: 'Choisissez une carte', text: 'Choisissez une carte de valeur ou une séance privée sur Aalto ou Virta.' },
      { number: '02', title: 'Payez en toute sécurité', text: 'Saisissez vos coordonnées et accédez au paiement sécurisé Stripe.' },
      { number: '03', title: 'Transmettez le cadeau', text: 'Vous recevrez la carte par e-mail. Le destinataire pourra l’utiliser lors de la réservation.' },
    ],
    modalTitle: 'Acheter une carte cadeau',
    modalText: 'Saisissez les coordonnées de l’acheteur. La carte sera envoyée à votre adresse e-mail après le paiement.',
    firstName: 'Prénom',
    lastName: 'Nom',
    email: 'E-mail',
    phone: 'Numéro de téléphone',
    optional: 'facultatif',
    marketingConsent: 'Je souhaite recevoir les offres et actualités de Hyvän Tuulen Sauna par e-mail. (Facultatif)',
    submit: 'Continuer vers le paiement sécurisé',
    submitting: 'Redirection vers le paiement…',
    close: 'Fermer',
    error: 'Impossible de lancer l’achat. Vérifiez vos coordonnées et réessayez.',
    nextEyebrow: 'Le sauna vous attend',
    nextTitle: 'Venez comme vous êtes.',
    nextText: 'Découvrez les séances publiques ou réservez tout le sauna pour votre groupe.',
    publicCta: 'Voir les séances publiques',
    privateCta: 'Réserver un sauna privé',
  },
  de: {
    metaTitle: 'Sauna-Geschenkkarten in Helsinki | Hyvän Tuulen Sauna',
    metaDescription: 'Verschenken Sie ein Saunaerlebnis in Helsinki. Geschenkkarten über 30 € oder 60 € oder eine private Sitzung. 12 Monate gültig.',
    eyebrow: 'Geschenkkarten · Sauna verschenken',
    heroTitle: 'Verschenken Sie gute Momente.',
    heroText: 'Holzbeheizte Sauna, Meer und Zeit ohne Eile in Helsinki. Wählen Sie eine Wertkarte oder eine private Saunasitzung.',
    heroCta: 'Geschenkkarte wählen',
    readMore: 'So funktioniert es',
    shopEyebrow: 'Ein Geschenk, das wärmt',
    shopTitle: 'Wählen Sie das passende Saunageschenk',
    shopText: 'Die Geschenkkarte wird nach der Zahlung per E-Mail zugestellt. Alle Karten sind ab Kaufdatum 12 Monate gültig.',
    validity: '12 Monate gültig',
    buy: 'Geschenkkarte kaufen',
    valueCard: 'Wertkarte',
    privateSession: 'Private Sitzung',
    productNames: ['Geschenkkarte über 30 €', 'Geschenkkarte über 60 €', 'Private Sitzung auf Virta', 'Private Sitzung auf Aalto'],
    productDescriptions: [
      'Verschenken Sie holzbeheizte Sauna und Momente am Meer.',
      'Ein größeres Geschenk für Sauna- und Meerliebhaber.',
      'Eine zweistündige private Sitzung für bis zu 6 Personen.',
      'Eine zweistündige private Sitzung für bis zu 10 Personen.',
    ],
    howEyebrow: 'Ein einfaches Geschenk',
    howTitle: 'So verschenken Sie ein Saunaerlebnis',
    steps: [
      { number: '01', title: 'Geschenkkarte wählen', text: 'Wählen Sie eine Wertkarte oder eine private Sitzung auf Aalto oder Virta.' },
      { number: '02', title: 'Sicher bezahlen', text: 'Geben Sie Ihre Daten ein und fahren Sie mit der sicheren Stripe-Zahlung fort.' },
      { number: '03', title: 'Geschenk übergeben', text: 'Sie erhalten die Karte per E-Mail. Der Empfänger kann sie bei der Buchung verwenden.' },
    ],
    modalTitle: 'Geschenkkarte kaufen',
    modalText: 'Geben Sie die Daten des Käufers ein. Die Geschenkkarte wird nach der Zahlung an Ihre E-Mail-Adresse gesendet.',
    firstName: 'Vorname',
    lastName: 'Nachname',
    email: 'E-Mail',
    phone: 'Telefonnummer',
    optional: 'optional',
    marketingConsent: 'Ich möchte Angebote und Neuigkeiten von Hyvän Tuulen Sauna per E-Mail erhalten. (Optional)',
    submit: 'Weiter zur sicheren Zahlung',
    submitting: 'Weiterleitung zur Zahlung…',
    close: 'Schließen',
    error: 'Der Kauf konnte nicht gestartet werden. Überprüfen Sie Ihre Daten und versuchen Sie es erneut.',
    nextEyebrow: 'Die Sauna erwartet Sie',
    nextTitle: 'Kommen Sie, wie Sie sind.',
    nextText: 'Entdecken Sie öffentliche Sitzungen oder buchen Sie die ganze Sauna für Ihre Gruppe.',
    publicCta: 'Öffentliche Sitzungen ansehen',
    privateCta: 'Private Sauna buchen',
  },
};
