alter table public.pastes add column if not exists description text not null default '';
alter table public.pastes add column if not exists note text not null default '';

create or replace view public.pastes_safe with (security_barrier = true) as
  select id,slug,user_id,title,case when password_hash is null then content else null end as content,
         language,visibility,(password_hash is not null) as is_protected,views,created_at,updated_at,description,note
  from public.pastes where visibility in ('public','unlisted');
grant select on public.pastes_safe to anon,authenticated;

create or replace function public.create_anonymous_paste_with_details(p_slug text,p_title text,p_description text,p_note text,p_content text,p_language text,p_visibility text,p_password_hash text)
returns text language plpgsql security definer set search_path = '' as $$
begin
  insert into public.pastes(slug,user_id,title,description,note,content,language,visibility,password_hash)
  values (p_slug,null,left(coalesce(p_title,''),120),left(coalesce(p_description,''),300),left(coalesce(p_note,''),500),p_content,left(coalesce(p_language,'plaintext'),40),case when p_visibility='unlisted' then 'unlisted' else 'public' end,p_password_hash);
  return p_slug;
end; $$;
revoke all on function public.create_anonymous_paste_with_details(text,text,text,text,text,text,text,text) from public;
grant execute on function public.create_anonymous_paste_with_details(text,text,text,text,text,text,text,text) to anon,authenticated;
