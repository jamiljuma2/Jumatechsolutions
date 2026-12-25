insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('project-files','project-files',false,10485760,array['application/pdf','image/jpeg','image/png','image/webp','text/plain','application/zip']),
       ('portfolio','portfolio',true,10485760,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;

create policy "admins upload project files" on storage.objects for insert to authenticated
with check(bucket_id='project-files' and public.is_admin());
create policy "admins update project files" on storage.objects for update to authenticated
using(bucket_id='project-files' and public.is_admin()) with check(bucket_id='project-files' and public.is_admin());
create policy "admins delete project files" on storage.objects for delete to authenticated
using(bucket_id='project-files' and public.is_admin());
create policy "clients read linked visible project files" on storage.objects for select to authenticated
using(bucket_id='project-files' and exists (
  select 1 from public.project_files f
  join public.projects p on p.id=f.project_id
  where f.storage_path=storage.objects.name and f.client_visible and public.owns_customer(p.customer_id)
));
create policy "public read portfolio images" on storage.objects for select to anon, authenticated
using(bucket_id='portfolio');
create policy "admins upload portfolio images" on storage.objects for insert to authenticated
with check(bucket_id='portfolio' and public.is_admin());
create policy "admins update portfolio images" on storage.objects for update to authenticated
using(bucket_id='portfolio' and public.is_admin()) with check(bucket_id='portfolio' and public.is_admin());
create policy "admins delete portfolio images" on storage.objects for delete to authenticated
using(bucket_id='portfolio' and public.is_admin());
