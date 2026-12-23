create table public.star_kingdoms (
  id text primary key,
  owner_hash text unique not null,
  data jsonb not null
);
create table public.star_gifts (
  id text primary key,
  kingdom_id text not null references public.star_kingdoms(id),
  appearance jsonb not null,
  sender text not null,
  message text not null,
  opened boolean not null default false,
  created_at bigint not null
);
create index on public.star_gifts(kingdom_id);
alter table public.star_kingdoms enable row level security;
alter table public.star_gifts enable row level security;
revoke all on public.star_kingdoms, public.star_gifts from anon, authenticated;
grant all on public.star_kingdoms, public.star_gifts to service_role;
