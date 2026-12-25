export type InvoiceLine = { quantity: number; unit_price: number };
export type InvoiceStatus = 'draft' | 'sent' | 'partially_paid' | 'paid' | 'overdue';

const cents = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export function calculateInvoiceTotal(items: InvoiceLine[], tax = 0) {
  const subtotal = cents(items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0));
  const safeTax = cents(Math.max(0, tax));
  return { subtotal, tax: safeTax, total: cents(subtotal + safeTax) };
}

export function outstandingBalance(total: number, amountPaid: number) {
  return cents(Math.max(0, total - amountPaid));
}

export function statusAfterVerifiedPayment(previous: InvoiceStatus, total: number, amountPaid: number, verified: boolean): InvoiceStatus {
  if (!verified) return previous;
  if (total > 0 && amountPaid >= total) return 'paid';
  if (amountPaid > 0) return 'partially_paid';
  return previous === 'draft' ? 'draft' : 'sent';
}
