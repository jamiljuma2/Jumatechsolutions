-- Keep existing public business settings in sync with the Jorvan Tech rebrand.
update public.business_settings
set value = jsonb_set(value, '{business_name}', '"Jorvan Tech"'::jsonb, true),
    updated_at = now()
where key = 'public_contact'
  and value->>'business_name' = 'DigiForge Solutions';

update public.business_settings
set value = jsonb_set(value, '{title}', '"Jorvan Tech"'::jsonb, true),
    updated_at = now()
where key = 'seo_defaults'
  and value->>'title' = 'DigiForge Solutions';

update public.services
set meta_title = replace(meta_title, 'DigiForge Solutions', 'Jorvan Tech')
where meta_title like '%DigiForge Solutions%';

update public.blog_posts
set seo_title = replace(seo_title, 'DigiForge Solutions', 'Jorvan Tech')
where seo_title like '%DigiForge Solutions%';
