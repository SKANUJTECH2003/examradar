begin;
create table if not exists public.workspaces (
 owner uuid primary key references auth.users(id) on delete cascade,
 version integer not null check (version > 0),
 data jsonb not null check(jsonb_typeof(data)='object' and octet_length(data::text)<8000000)
);
alter table public.workspaces enable row level security;
revoke all on public.workspaces from anon, public;
grant select, insert, update, delete on public.workspaces to authenticated;
drop policy if exists own_workspace on public.workspaces;
create policy own_workspace on public.workspaces for all to authenticated
using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('papers','papers',false,20971520,array['application/pdf','image/jpeg','image/png','text/plain'])
on conflict(id) do update set public=false,file_size_limit=20971520,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists own_papers on storage.objects;
create policy own_papers on storage.objects for all to authenticated
using (bucket_id='papers' and (storage.foldername(name))[1]=(select auth.uid())::text)
with check (bucket_id='papers' and (storage.foldername(name))[1]=(select auth.uid())::text);
create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 delete from auth.users where id=auth.uid();
end $$;
revoke all on function public.delete_my_account() from public,anon;
grant execute on function public.delete_my_account() to authenticated;
commit;
