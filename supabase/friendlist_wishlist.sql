-- Already run in Supabase on 12/12 (version without the signup trigger).
-- Kept here so the team has a copy of the database setup for FriendList and WishList.
-- GiftGiver: FriendList (UC #9) and WishList (UC #10)
-- Author: Thanh Huynh
--
-- Run this in the Supabase SQL Editor (or with `supabase db push`).
-- It is safe to run more than once.
--
-- Tables:   profiles (adds columns if Pj's table already exists),
--           friendships, wishlist_items
-- Security: Row Level Security on every table. Users can only change their
--           own rows, and can only see a friend's wishlist when they are
--           accepted friends AND the friend shares their wishlist.

-------------------------------------------------------------------------------
-- 1. Profiles
-------------------------------------------------------------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text,
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists wishlist_visibility text
  not null default 'friends';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_wishlist_visibility_check') then
    alter table public.profiles
      add constraint profiles_wishlist_visibility_check
      check (wishlist_visibility in ('friends', 'private'));
  end if;
end $$;

create unique index if not exists profiles_username_unique
  on public.profiles (lower(username)) where username is not null;

alter table public.profiles enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select
  using (id = auth.uid());

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());



-------------------------------------------------------------------------------
-- 2. Friendships (UC #9)
-------------------------------------------------------------------------------
create table if not exists public.friendships (
  id           bigint generated always as identity primary key,
  requester_id uuid not null references public.profiles (id) on delete cascade,
  addressee_id uuid not null references public.profiles (id) on delete cascade,
  status       text not null default 'pending'
               check (status in ('pending', 'accepted')),
  created_at   timestamptz not null default now(),
  constraint friendships_not_self check (requester_id <> addressee_id)
);

-- Only one friendship row per pair of users, whichever way it was sent.
create unique index if not exists friendships_pair_unique
  on public.friendships (least(requester_id, addressee_id),
                         greatest(requester_id, addressee_id));

alter table public.friendships enable row level security;

drop policy if exists "See your own friendships" on public.friendships;
create policy "See your own friendships"
  on public.friendships for select
  using (auth.uid() in (requester_id, addressee_id));

drop policy if exists "Send friend requests as yourself" on public.friendships;
create policy "Send friend requests as yourself"
  on public.friendships for insert
  with check (requester_id = auth.uid() and status = 'pending');

drop policy if exists "Accept requests sent to you" on public.friendships;
create policy "Accept requests sent to you"
  on public.friendships for update
  using (addressee_id = auth.uid() and status = 'pending')
  with check (addressee_id = auth.uid() and status = 'accepted');

drop policy if exists "Remove your own friendships" on public.friendships;
create policy "Remove your own friendships"
  on public.friendships for delete
  using (auth.uid() in (requester_id, addressee_id));

-- The app may only change the status column, never who the request is between.
revoke update on public.friendships from anon, authenticated;
grant  update (status) on public.friendships to authenticated;

-------------------------------------------------------------------------------
-- 3. Wishlist items (UC #10)
-------------------------------------------------------------------------------
create table if not exists public.wishlist_items (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid()
              references public.profiles (id) on delete cascade,
  name        text not null check (length(trim(name)) > 0),
  price       numeric(10, 2) check (price >= 0),
  category    text not null default 'Other'
              check (category in ('Clothes', 'Accessories', 'Home', 'Other')),
  store       text,
  image_url   text,
  product_url text,
  note        text check (note is null or length(note) <= 200),
  created_at  timestamptz not null default now()
);

-- Stops the same gift from being saved twice (test M-02: no duplicates).
create unique index if not exists wishlist_items_no_duplicates
  on public.wishlist_items (user_id, lower(name), coalesce(store, ''));

create index if not exists wishlist_items_user_idx
  on public.wishlist_items (user_id, created_at desc);

-------------------------------------------------------------------------------
-- 4. Helper functions
-------------------------------------------------------------------------------
create or replace function public.are_friends(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from friendships
    where status = 'accepted'
      and ((requester_id = a and addressee_id = b)
        or (requester_id = b and addressee_id = a))
  );
$$;

-- True if the signed-in user may see owner_id's wishlist.
create or replace function public.can_view_wishlist(owner_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select owner_id = auth.uid()
      or (public.are_friends(auth.uid(), owner_id)
          and exists (select 1 from profiles
                      where id = owner_id and wishlist_visibility = 'friends'));
$$;

alter table public.wishlist_items enable row level security;

drop policy if exists "See your own or a friend's shared wishlist" on public.wishlist_items;
create policy "See your own or a friend's shared wishlist"
  on public.wishlist_items for select
  using (public.can_view_wishlist(user_id));

drop policy if exists "Add to your own wishlist" on public.wishlist_items;
create policy "Add to your own wishlist"
  on public.wishlist_items for insert
  with check (user_id = auth.uid());

drop policy if exists "Edit your own wishlist" on public.wishlist_items;
create policy "Edit your own wishlist"
  on public.wishlist_items for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Remove from your own wishlist" on public.wishlist_items;
create policy "Remove from your own wishlist"
  on public.wishlist_items for delete
  using (user_id = auth.uid());

-- Friend search: returns only public profile fields, never emails.
create or replace function public.search_profiles(query text)
returns table (id uuid, full_name text, username text)
language sql
stable
security definer
set search_path = public
as $$
  select p.id, p.full_name, p.username
  from profiles p
  where auth.uid() is not null
    and p.id <> auth.uid()
    and length(trim(query)) >= 2
    and (p.full_name ilike '%' || trim(query) || '%'
         or p.username ilike '%' || trim(query) || '%')
  order by p.full_name
  limit 20;
$$;

-- Everything the Friendlist screen needs in one call.
create or replace function public.get_friends()
returns table (
  friendship_id    bigint,
  friend_id        uuid,
  full_name        text,
  username         text,
  status           text,
  incoming         boolean,
  wishlist_visible boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select f.id,
         p.id,
         p.full_name,
         p.username,
         f.status,
         f.addressee_id = auth.uid(),
         f.status = 'accepted' and p.wishlist_visibility = 'friends'
  from friendships f
  join profiles p
    on p.id = case when f.requester_id = auth.uid()
                   then f.addressee_id else f.requester_id end
  where auth.uid() in (f.requester_id, f.addressee_id)
  order by f.status, p.full_name;
$$;

-- Only signed-in users can call these. are_friends is internal only, so
-- nobody can check whether two other people are friends.
revoke execute on function public.search_profiles(text)    from public, anon;
revoke execute on function public.get_friends()            from public, anon;
revoke execute on function public.can_view_wishlist(uuid)  from public, anon;
revoke execute on function public.are_friends(uuid, uuid)  from public, anon, authenticated;
grant  execute on function public.search_profiles(text)    to authenticated;
grant  execute on function public.get_friends()            to authenticated;
grant  execute on function public.can_view_wishlist(uuid)  to authenticated;
