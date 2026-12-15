import type { ReactNode } from 'react';
import { COMPANY, SHOW_PENDING_MARKERS } from './company';

export type FactRow = { label: string; value: ReactNode | null };

/**
 * Company facts as label/value rows. While drafting, an unknown value shows a
 * pending marker; in a launch build (markers off) the row is left out entirely,
 * so no label is ever published without its value.
 */
export const visibleFacts = (rows: FactRow[]) => rows.filter((r) => r.value != null || SHOW_PENDING_MARKERS);

/** Ready-made contact rows: links when confirmed. */
export const contactFacts = (keys: ('email' | 'phone' | 'address' | 'businessHours' | 'responseTime')[]): FactRow[] =>
  keys.map((k) => {
    switch (k) {
      case 'email':
        return { label: 'Email', value: COMPANY.email ? <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> : null };
      case 'phone':
        return { label: 'Phone', value: COMPANY.phone ? <a href={`tel:${COMPANY.phone.replace(/\s/g, '')}`}>{COMPANY.phone}</a> : null };
      case 'address':
        return { label: 'Office', value: COMPANY.address };
      case 'businessHours':
        return { label: 'Business hours', value: COMPANY.businessHours };
      case 'responseTime':
        return { label: 'Typical response time', value: COMPANY.responseTime };
    }
  });
