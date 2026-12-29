export interface ContactLink {
  href: string;
  /** Just the number or address, without the card's wording around it. */
  text: string;
}

/**
 * Finds the phone number or email address inside a contact card's label, e.g.
 * "Direct Call: 053 115 2121". The cards are saved as plain text in the admin,
 * so reading the label keeps existing and future cards tappable without a
 * separate link field to fill in.
 */
export function contactLinkFor(label: string): ContactLink | null {
  const email = /[^\s@:<>]+@[^\s@<>]+\.[a-z]{2,}/i.exec(label)?.[0];
  if (email) return { href: `mailto:${email}`, text: email };

  const phone = /\+?\d[\d\s()-]{7,}\d/.exec(label)?.[0];
  if (!phone) return null;

  const digits = phone.replace(/\D/g, '');
  // Local Ghana numbers get the country code, so they also dial from abroad.
  const international = /^0\d{9}$/.test(digits) ? `+233${digits.slice(1)}` : phone.startsWith('+') ? `+${digits}` : digits;
  return { href: `tel:${international}`, text: phone };
}
