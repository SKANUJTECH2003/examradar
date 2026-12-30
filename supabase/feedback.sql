begin;
create table public.examradar_feedback (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 page text not null, category text not null, message text not null,
 resolved boolean not null default false
);
create index feedback_time on public.examradar_feedback(created_at);
alter table public.examradar_feedback enable row level security;
revoke all on public.examradar_feedback from public, anon, authenticated;
create function public.report_examradar(page_name text, kind text, note text) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if page_name is null or page_name not in ('/','/login','/signup','/forgot','/reset','/demo','/dashboard','/papers','/syllabus','/analyze','/analytics','/questions','/planner','/cheatsheet','/reports','/settings','/privacy','other') or kind is null or note is null or length(note)>800 then return false; end if;
 if kind in ('Bug','Idea','Other') then
   if length(trim(note))<5 then return false; end if;
 elsif kind not in ('Import error','Load error','Save error','Browser error','Login error') or note<>'' then return false;
 end if;
 perform pg_advisory_xact_lock(65823319);
 if (select count(*) from public.examradar_feedback where created_at>now()-interval '1 hour' and (message='')=(note=''))>=100 then return false; end if;
 delete from public.examradar_feedback where created_at<now()-interval '60 days';
 insert into public.examradar_feedback(page,category,message) values(page_name,kind,trim(note));
 return true;
end $$;
revoke all on function public.report_examradar(text,text,text) from public;
grant execute on function public.report_examradar(text,text,text) to anon, authenticated;
commit;
