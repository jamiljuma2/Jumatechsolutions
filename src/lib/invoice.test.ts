import { describe, expect, it } from 'vitest';
import { calculateInvoiceTotal, outstandingBalance, statusAfterVerifiedPayment } from './invoice';

describe('invoice calculations', () => {
  it('totals quantity based line items and tax', () => {
    expect(calculateInvoiceTotal([{ quantity: 2, unit_price: 1250.5 }, { quantity: 1, unit_price: 499 }], 150))
      .toEqual({ subtotal: 3000, tax: 150, total: 3150 });
  });

  it('rounds line item totals to cents', () => {
    expect(calculateInvoiceTotal([{ quantity: 3, unit_price: 0.1 }])).toEqual({ subtotal: 0.3, tax: 0, total: 0.3 });
  });

  it('never returns a negative invoice balance', () => {
    expect(outstandingBalance(1000, 400)).toBe(600);
    expect(outstandingBalance(1000, 1100)).toBe(0);
  });

  it('does not change invoice state for unverified payments', () => {
    expect(statusAfterVerifiedPayment('sent', 1000, 1000, false)).toBe('sent');
  });

  it('marks only verified payments as partial or paid', () => {
    expect(statusAfterVerifiedPayment('sent', 1000, 250, true)).toBe('partially_paid');
    expect(statusAfterVerifiedPayment('partially_paid', 1000, 1000, true)).toBe('paid');
  });
});
