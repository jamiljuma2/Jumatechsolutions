import { describe, expect, it } from 'vitest';
import { enquirySchema } from './validation';

describe('public enquiry validation', () => {
  it('accepts a well-formed consultation request', () => {
    expect(enquirySchema.safeParse({ full_name: 'Amina Wanjiku', email: 'amina@example.co.ke', description: 'I need a booking website.' }).success).toBe(true);
  });

  it('rejects a malformed email and missing project details', () => {
    expect(enquirySchema.safeParse({ full_name: 'Amina', email: 'wrong', description: '' }).success).toBe(false);
  });
});

it('accepts quote fields including an optional completion date', () => {
  expect(enquirySchema.safeParse({
    full_name: 'Amina Wanjiku',
    email: 'amina@example.co.ke',
    description: 'Build an online store with M-Pesa checkout.',
    category_id: '3dfc4a38-31c8-4ed3-8cda-7543e5f33879',
    service_id: '06c1545f-b447-4cc2-9548-90faf7abfc53',
    preferred_completion_date: '2027-03-20',
    budget: '40000',
  }).success).toBe(true);
});

it('rejects malformed category ids and completion dates', () => {
  expect(enquirySchema.safeParse({
    full_name: 'Amina Wanjiku',
    email: 'amina@example.co.ke',
    description: 'Build an online store.',
    category_id: 'not-a-uuid',
    preferred_completion_date: 'next month',
  }).success).toBe(false);
});
