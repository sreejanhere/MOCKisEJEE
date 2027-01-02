-- Resolve Security Advisor warnings without breaking the authenticated PYQ page.
-- 1) Only signed-in users may list objects in the public PYQ bucket.
--    Public file downloads remain available through public object URLs.
drop policy if exists "Public can list JEE 2026 PYQ files" on storage.objects;
drop policy if exists "Authenticated users can list JEE 2026 PYQ files" on storage.objects;
create policy "Authenticated users can list JEE 2026 PYQ files"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'JEE 2026 PYQ');

-- 2) The profile creation function is invoked by an auth.users trigger.
--    End users do not need permission to call it directly.
--    Trigger execution continues to work after revoking direct EXECUTE grants.
revoke execute on function public.handle_new_user() from public;
revoke execute on function public.handle_new_user() from anon;
revoke execute on function public.handle_new_user() from authenticated;
