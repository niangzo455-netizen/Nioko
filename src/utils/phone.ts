/**
 * Utilitaires de normalisation et validation téléphonique E.164 (priorité Sénégal +221).
 */

export const DEFAULT_ALLOWED_SMS_REGIONS = ['SN'] as const;

const SENEGAL_LOCAL_REGEX = /^(70|75|76|77|78|33)[0-9]{7}$/;
const E164_REGEX = /^\+[1-9][0-9]{6,14}$/;

export function getAllowedSmsRegions(): string[] {
  const configured =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_ALLOWED_SMS_REGIONS
      : undefined;

  if (!configured || typeof configured !== 'string') {
    return [...DEFAULT_ALLOWED_SMS_REGIONS];
  }

  const parsed = configured
    .split(',')
    .map((item) => item.trim().toUpperCase())
    .filter((item) => /^[A-Z]{2}$/.test(item));

  return parsed.length > 0 ? parsed : [...DEFAULT_ALLOWED_SMS_REGIONS];
}

export function normalizeToE164(raw: string, defaultCountryCode = '+221'): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';

  if (hasPlus) {
    return `+${digits}`;
  }

  if (digits.startsWith('00') && digits.length > 4) {
    return `+${digits.slice(2)}`;
  }

  if (digits.startsWith('221') && digits.length === 12) {
    return `+${digits}`;
  }

  if (digits.length === 9 && SENEGAL_LOCAL_REGEX.test(digits)) {
    return `${defaultCountryCode}${digits}`;
  }

  return `${defaultCountryCode}${digits}`;
}

export function isValidE164(phone: string): boolean {
  return E164_REGEX.test(phone.trim());
}

export function isAllowedSmsRegionNumber(
  e164Phone: string,
  allowedRegions: string[] = getAllowedSmsRegions()
): boolean {
  if (!isValidE164(e164Phone)) return false;
  if (allowedRegions.includes('SN') && e164Phone.startsWith('+221')) {
    const local = e164Phone.slice(4);
    return local.length === 9 && SENEGAL_LOCAL_REGEX.test(local);
  }
  // If other country codes are explicitly configured in allowedRegions, allow valid E.164
  return allowedRegions.some((code) => code !== 'SN');
}
