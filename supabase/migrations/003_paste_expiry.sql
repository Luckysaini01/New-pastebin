alter table public.pastes
  add column if not exists expires_at timestamptz;

create index if not exists pastes_expires_at_idx
  on public.pastes (expires_at)
  where expires_at is not null;

create or replace view public.pastes_safe with (security_barrier = true) as
  select id, slug, user_id, title,
         case when password_hash is null then content else null end as content,
         language, visibility, (password_hash is not null) as is_protected,
         views, created_at, updated_at, description, note, expires_at
  from public.pastes
  where visibility in ('public', 'unlisted')
    and (expires_at is null or expires_at > now());
grant select on public.pastes_safe to anon, authenticated;

create or replace function public.increment_views(p_slug text)
returns void language sql security definer set search_path = '' as $$
  update public.pastes
  set views = views + 1
  where slug = p_slug
    and visibility in ('public', 'unlisted')
    and (expires_at is null or expires_at > now());
$$;
revoke all on function public.increment_views(text) from public;
grant execute on function public.increment_views(text) to anon, authenticated;

create or replace function public.create_anonymous_paste_with_details_and_expiry(
  p_slug text,
  p_title text,
  p_description text,
  p_note text,
  p_content text,
  p_language text,
  p_visibility text,
  p_password_hash text,
  p_expires_at timestamptz
)
returns text language plpgsql security definer set search_path = '' as $$
begin
  insert into public.pastes(slug, user_id, title, description, note, content, language, visibility, password_hash, expires_at)
  values (
    p_slug, null, left(coalesce(p_title, ''), 120), left(coalesce(p_description, ''), 300),
    left(coalesce(p_note, ''), 500), p_content, left(coalesce(p_language, 'plaintext'), 40),
    case when p_visibility = 'unlisted' then 'unlisted' else 'public' end, p_password_hash, p_expires_at
  );
  return p_slug;
end;
$$;
revoke all on function public.create_anonymous_paste_with_details_and_expiry(text, text, text, text, text, text, text, text, timestamptz) from public;
grant execute on function public.create_anonymous_paste_with_details_and_expiry(text, text, text, text, text, text, text, text, timestamptz) to anon, authenticated;
