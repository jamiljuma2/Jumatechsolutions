import { z } from 'zod';

const uuidOrEmpty = z.union([z.string().uuid(), z.literal('')]).optional();
const dateOrEmpty = z.string().optional().refine((value) => {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}, 'Enter a valid completion date.');

export const enquirySchema = z.object({
  full_name: z.string().trim().min(2, 'Please enter your full name.').max(160),
  email: z.string().trim().email('Please enter a valid email address.').max(254),
  description: z.string().trim().min(5, 'Please add more detail about your project.').max(8000),
  business_name: z.string().trim().max(200).optional().or(z.literal('')),
  phone: z.string().trim().max(50).optional().or(z.literal('')),
  location: z.string().trim().max(200).optional().or(z.literal('')),
  industry: z.string().trim().max(100).optional().or(z.literal('')),
  service: z.string().trim().max(120).optional().or(z.literal('')),
  budget: z.string().trim().max(80).optional().or(z.literal('')),
  contact_method: z.string().trim().max(40).optional().or(z.literal('')),
  category_id: uuidOrEmpty,
  service_id: uuidOrEmpty,
  preferred_completion_date: dateOrEmpty,
  request_key: uuidOrEmpty,
  website: z.string().max(200).optional().or(z.literal('')),
});
