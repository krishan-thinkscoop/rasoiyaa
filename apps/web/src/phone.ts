/**
 * Reduces what the customer types or pastes to a ten-digit Indian mobile number.
 * A country code (+91 or 91) or a leading 0 is dropped once the full number is present;
 * until then it is left alone so typing "+91 98765 43210" digit by digit still works.
 */
export function cleanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  const withPlus = raw.trim().startsWith('+');
  if (digits.startsWith('91') && digits.length >= 12) return digits.slice(2, 12);
  if (withPlus) return `+${digits}`.slice(0, 13);
  if (digits.startsWith('0') && digits.length >= 11) return digits.slice(1, 11);
  if ((digits.startsWith('91') || digits.startsWith('0')) && digits.length === 11) return digits;
  return digits.slice(0, 10);
}
