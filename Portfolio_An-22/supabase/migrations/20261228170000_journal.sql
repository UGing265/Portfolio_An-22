-- The journal: topics, posts, their media, and who may write. Paste the whole file into the SQL editor once.

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  -- No cascade: deleting a topic must never take its posts with it.
  topic_id uuid not null references public.topics on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  excerpt text,
  content jsonb not null default '{}' check (jsonb_typeof(content) = 'object'),
  kind text not null check (kind in ('article', 'diary')),
  -- Forgetting to choose must never publish anything.
  status text not null default 'draft' check (status in ('draft', 'published')),
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or published_at is not null)
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  -- Cascade, never set null: a public picture of a private post would become a stand-alone public picture.
  post_id uuid references public.posts on delete cascade,
  kind text not null check (kind in ('image', 'youtube')),
  storage_path text unique,
  youtube_id text check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  caption text,
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  created_at timestamptz not null default now(),
  check (
    (kind = 'image' and storage_path is not null and youtube_id is null)
    or (kind = 'youtube' and youtube_id is not null and storage_path is null)
  )
);

create table public.admins (
  user_id uuid primary key references auth.users on delete cascade
);

create index on public.posts (topic_id);
create index on public.media (post_id);
create index on public.posts (published_at desc) where status = 'published' and visibility = 'public';

-- Helpers live in a schema the API does not expose.
create schema private;

create function private.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end
$$;

create trigger posts_updated_at before update on public.posts
  for each row execute function private.touch_updated_at();

-- Security definer: nobody can read admins, so the question is asked on their behalf.
create function private.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
$$;

revoke all on function private.is_admin() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

-- Old projects grant everything on new public tables to the API, new ones nothing: start from nothing either way.
revoke all on public.topics, public.posts, public.media, public.admins from anon, authenticated;
grant select on public.topics, public.posts, public.media to anon;
grant select, insert, update, delete on public.topics, public.posts, public.media to authenticated;

alter table public.topics enable row level security;
alter table public.posts enable row level security;
alter table public.media enable row level security;
alter table public.admins enable row level security;

-- What anyone may read, signed in or not. A signed-in stranger gets exactly this.
create policy "read topics" on public.topics for select to anon, authenticated using (true);

create policy "read public posts" on public.posts for select to anon, authenticated
  using (status = 'published' and visibility = 'public');

-- The subquery runs under the reader's own rights on posts: "a post they may read".
create policy "read public media" on public.media for select to anon, authenticated
  using (
    visibility = 'public'
    and (post_id is null or exists (select 1 from public.posts where posts.id = media.post_id))
  );

-- (select ...) so the question is asked once a query, not once a row.
create policy "admin" on public.topics for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin" on public.posts for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin" on public.media for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Private bucket: pictures are only reached through signed links. No svg, it can carry scripts.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 5 * 1024 * 1024, array['image/webp', 'image/avif', 'image/jpeg', 'image/png']);

create policy "media admin" on storage.objects for all to authenticated
  using (bucket_id = 'media' and (select private.is_admin()))
  with check (bucket_id = 'media' and (select private.is_admin()));

-- A file is readable when a media row the reader may see names it, so the server can sign links with the public key.
create policy "media read" on storage.objects for select to anon, authenticated
  using (bucket_id = 'media' and exists (select 1 from public.media where media.storage_path = objects.name));

insert into public.topics (slug, name) values
  ('se', 'Kỹ thuật phần mềm'),
  ('an-ninh-mang', 'An ninh mạng'),
  ('tieng-anh', 'Tiếng Anh'),
  ('doi-song', 'Đời sống');
