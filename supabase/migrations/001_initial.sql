create table if not exists public.pastes (
  id bigint generated always as identity primary key,
  slug text unique not null,
  user_id uuid references auth.users(id) on delete set null,
  title text not null default '',
  content text not null,
  language text not null default 'plaintext',
  visibility text not null default 'public' check (visibility in ('public','unlisted')),
  password_hash text,
  views integer not null default 0 check (views >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists pastes_slug_idx on public.pastes(slug);
create index if not exists pastes_user_updated_idx on public.pastes(user_id, updated_at desc);
create index if not exists pastes_public_created_idx on public.pastes(created_at desc) where visibility = 'public';
alter table public.pastes enable row level security;
revoke all on public.pastes from anon;
grant select, insert, update, delete on public.pastes to authenticated;
drop policy if exists "owners can read own pastes" on public.pastes;
create policy "owners can read own pastes" on public.pastes for select to authenticated using (auth.uid() = user_id);
drop policy if exists "owners can create own pastes" on public.pastes;
create policy "owners can create own pastes" on public.pastes for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "owners can update own pastes" on public.pastes;
create policy "owners can update own pastes" on public.pastes for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "owners can delete own pastes" on public.pastes;
create policy "owners can delete own pastes" on public.pastes for delete to authenticated using (auth.uid() = user_id);

create or replace function public.create_anonymous_paste(p_slug text,p_title text,p_content text,p_language text,p_visibility text,p_password_hash text)
returns text language plpgsql security definer set search_path = '' as $$
begin
  insert into public.pastes(slug,user_id,title,content,language,visibility,password_hash)
  values (p_slug,null,left(coalesce(p_title,''),120),p_content,left(coalesce(p_language,'plaintext'),40),case when p_visibility='unlisted' then 'unlisted' else 'public' end,p_password_hash);
  return p_slug;
end; $$;
revoke all on function public.create_anonymous_paste(text,text,text,text,text,text) from public;
grant execute on function public.create_anonymous_paste(text,text,text,text,text,text) to anon,authenticated;

create or replace function public.claim_anonymous_pastes(p_slugs text[])
returns integer language plpgsql security definer set search_path = '' as $$
declare changed integer;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  update public.pastes set user_id=auth.uid(), updated_at=now()
  where user_id is null and slug=any(coalesce(p_slugs, array[]::text[]));
  get diagnostics changed = row_count;
  return changed;
end; $$;
revoke all on function public.claim_anonymous_pastes(text[]) from public;
grant execute on function public.claim_anonymous_pastes(text[]) to authenticated;

create or replace view public.pastes_safe with (security_barrier = true) as
  select id,slug,user_id,title,case when password_hash is null then content else null end as content,
         language,visibility,(password_hash is not null) as is_protected,views,created_at,updated_at
  from public.pastes where visibility in ('public','unlisted');
grant select on public.pastes_safe to anon,authenticated;

create or replace function public.increment_views(p_slug text)
returns void language sql security definer set search_path = '' as $$
  update public.pastes set views=views+1 where slug=p_slug and visibility in ('public','unlisted');
$$;
revoke all on function public.increment_views(text) from public;
grant execute on function public.increment_views(text) to anon,authenticated;
