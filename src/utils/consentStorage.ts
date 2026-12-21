import { MOU_DOC_VERSION, TERMS_DOC_VERSION } from '../data/legalData';

export const CONSENT_STORAGE_KEY = 'sahabat_holiday_booking_consent_v2';

export interface BookingConsentState {
  bookingRefId: string;
  termsAccepted: boolean;
  mouAccepted: boolean;
  fuelTermsAccepted: boolean;
  termsAcceptedAt: string | null;
  mouAcceptedAt: string | null;
  fuelTermsAcceptedAt: string | null;
  termsVersion: string;
  mouVersion: string;
}

function generateBookingRefId(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SH-${datePart}-${rand}`;
}

export function createInitialConsentState(): BookingConsentState {
  return {
    bookingRefId: generateBookingRefId(),
    termsAccepted: false,
    mouAccepted: false,
    fuelTermsAccepted: false,
    termsAcceptedAt: null,
    mouAcceptedAt: null,
    fuelTermsAcceptedAt: null,
    termsVersion: TERMS_DOC_VERSION,
    mouVersion: MOU_DOC_VERSION,
  };
}

export function loadSessionConsent(): BookingConsentState {
  try {
    const raw = window.sessionStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return createInitialConsentState();
    const parsed = JSON.parse(raw) as Partial<BookingConsentState>;
    // Reset consent if document version changed so customers always agree to the current version
    if (
      parsed.termsVersion !== TERMS_DOC_VERSION ||
      parsed.mouVersion !== MOU_DOC_VERSION
    ) {
      return createInitialConsentState();
    }
    return {
      bookingRefId:
        typeof parsed.bookingRefId === 'string' && parsed.bookingRefId.trim()
          ? parsed.bookingRefId
          : generateBookingRefId(),
      termsAccepted: Boolean(parsed.termsAccepted),
      mouAccepted: Boolean(parsed.mouAccepted),
      fuelTermsAccepted: Boolean(parsed.fuelTermsAccepted),
      termsAcceptedAt:
        typeof parsed.termsAcceptedAt === 'string' ? parsed.termsAcceptedAt : null,
      mouAcceptedAt: typeof parsed.mouAcceptedAt === 'string' ? parsed.mouAcceptedAt : null,
      fuelTermsAcceptedAt:
        typeof parsed.fuelTermsAcceptedAt === 'string' ? parsed.fuelTermsAcceptedAt : null,
      termsVersion: TERMS_DOC_VERSION,
      mouVersion: MOU_DOC_VERSION,
    };
  } catch {
    return createInitialConsentState();
  }
}

export function saveSessionConsent(state: BookingConsentState): void {
  try {
    window.sessionStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors in restricted browser contexts
  }
}

export function clearSessionConsent(): BookingConsentState {
  const fresh = createInitialConsentState();
  saveSessionConsent(fresh);
  return fresh;
}

export function hasFullConsent(state: BookingConsentState): boolean {
  return Boolean(state.termsAccepted && state.mouAccepted && state.fuelTermsAccepted);
}
