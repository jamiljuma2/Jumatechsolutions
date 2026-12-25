-- Remove the sample content previously installed with the starter migration.
delete from public.blog_posts where slug in (
  'what-a-business-website-needs',
  'when-a-spreadsheet-is-no-longer-enough',
  'how-to-prepare-for-a-software-project'
);
delete from public.blog_categories where slug in (
  'digital-foundations',
  'business-systems',
  'working-together'
);
delete from public.portfolio_projects where slug in (
  'retail-operations-demo',
  'hospitality-booking-demo',
  'education-portal-demo'
);
delete from public.faqs where question in (
  'How long does a website take?',
  'What does the price include?',
  'Can you build something bespoke?',
  'Do you support the site after launch?'
);
delete from public.pricing_packages
where (name, price) in (('Starter', 15000), ('Professional', 25000), ('Business', 35000));
delete from public.services where
  (slug = 'websites' and summary = 'High-performing websites that turn first impressions into real enquiries.') or
  (slug = 'ecommerce' and summary = 'Thoughtful ecommerce experiences built to make buying feel effortless.') or
  (slug = 'software' and summary = 'Purpose-built tools that replace repetitive work.') or
  (slug = 'systems' and summary = 'Practical systems for stock, sales, schools and bookings.') or
  (slug = 'support' and summary = 'Reliable updates and technical support as your business grows.');
delete from public.business_settings
where key = 'additional_pricing'
  and value = '[{"name":"E-commerce","price":"KSh 40,000–65,000","cadence":"project"},{"name":"Custom management systems","price":"KSh 40,000–100,000+","cadence":"project"},{"name":"Booking systems","price":"KSh 30,000–55,000","cadence":"project"},{"name":"Basic maintenance","price":"KSh 1,500","cadence":"month"},{"name":"Standard maintenance","price":"KSh 2,500","cadence":"month"},{"name":"Premium technical support","price":"KSh 4,000","cadence":"month"},{"name":"Business system support","price":"KSh 3,000–6,000","cadence":"month"}]'::jsonb;
delete from public.business_settings
where key = 'public_contact'
  and value = '{"location":"Embu, Kenya","email":"hello@digiforge.co.ke"}'::jsonb;
delete from public.business_settings
where key = 'seo_defaults'
  and value = '{"title":"DigiForge Solutions","description":"Professional websites and practical digital solutions in Embu, Kenya."}'::jsonb;

alter table public.portfolio_projects alter column is_demo set default false;
