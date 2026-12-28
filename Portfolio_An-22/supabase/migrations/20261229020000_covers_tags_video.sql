-- Covers, tags and video posts. Paste the whole file into the SQL editor once, after the journal file.
-- Only adds: no post, picture or right is changed. All of it happens or none of it.
begin;

alter table public.posts drop constraint posts_kind_check;
alter table public.posts add constraint posts_kind_check check (kind in ('article', 'diary', 'video'));

alter table public.posts add column tags text[] not null default '{}'
  constraint posts_tags_check check (cardinality(tags) <= 10 and array_position(tags, null) is null and array_position(tags, '') is null);

-- The cover is one of the post's own pictures, so it follows the same rules on who may see it.
-- Its description is media.caption.
alter table public.media add column is_cover boolean not null default false;
alter table public.media add constraint media_cover_check check (not is_cover or (kind = 'image' and post_id is not null));
create unique index media_one_cover on public.media (post_id) where is_cover;

commit;