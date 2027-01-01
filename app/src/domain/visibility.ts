import type { Hotel } from './hotel';

export const CONFIRMATION_MONTHS = 12;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value: string | undefined): value is string {
  if (!value || !ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** The oldest ISO date that still counts as recent. */
export function oldestAccepted(today: string, months = CONFIRMATION_MONTHS): string {
  const [year = 0, month = 1, day = 1] = today.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, month - months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 - months, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

/** Every reason a hotel may not be public. An empty list means it may. */
export function reasonsHidden(hotel: Hotel, today: string): string[] {
  const reasons: string[] = [];
  if (hotel.country !== 'EG') reasons.push('not in Egypt');
  if (hotel.publication !== 'published') reasons.push(`publication is ${hotel.publication}`);
  if (hotel.verification !== 'verified') reasons.push(`verification is ${hotel.verification}`);

  const record = hotel.officialRecord;
  if (!record?.source || !isRealDate(record.on) || record.on > today) {
    reasons.push('no dated official record');
  }

  const recent = hotel.recentConfirmation;
  if (!recent?.source || !isRealDate(recent.on)) reasons.push('no dated recent confirmation');
  else if (recent.on > today) reasons.push('recent confirmation is in the future');
  else if (recent.on < oldestAccepted(today)) reasons.push('recent confirmation is too old');

  for (const [key, fact] of Object.entries(hotel.facts)) {
    const claims = fact.state === 'yes' || fact.state === 'no';
    if (claims && (!fact.source || !isRealDate(fact.checkedOn) || fact.checkedOn > today)) {
      reasons.push(`fact "${key}" has no dated source`);
    }
  }
  return reasons;
}

export function isPublic(hotel: Hotel, today: string): boolean {
  return reasonsHidden(hotel, today).length === 0;
}
