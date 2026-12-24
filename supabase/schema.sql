-- Fund Your Idea: sample ideas shown in the public demo
create table public.ideas (
  id text primary key,
  title text not null,
  description text not null,
  category text not null,
  creator_id text not null,
  creator_name text not null,
  funding_goal integer not null check (funding_goal > 0),
  current_funding integer not null default 0 check (current_funding >= 0),
  created_at timestamptz not null default now(),
  image_url text not null,
  tags text[] not null default '{}',
  stage text not null check (stage in ('concept','prototype','mvp','growth'))
);

-- Yaksha Royale: sample catalogue
create table public.categories (
  id integer primary key,
  name text not null unique,
  description text,
  image_url text
);
create table public.products (
  id integer primary key,
  name text not null,
  short_description text not null,
  description text not null,
  price numeric(10,2) not null check (price > 0),
  sale_price numeric(10,2) check (sale_price > 0),
  sku text not null unique,
  stock integer not null default 0 check (stock >= 0),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  tags text,
  category_id integer not null references public.categories (id),
  created_at timestamptz not null default now()
);
create index products_category_id_idx on public.products (category_id);
create table public.product_images (
  id integer primary key,
  product_id integer not null references public.products (id) on delete cascade,
  url text not null,
  alt_text text,
  is_primary boolean not null default false
);
create index product_images_product_id_idx on public.product_images (product_id);

-- Visitors can read. Nobody can write with the public key; edit rows in the Supabase dashboard.
alter table public.ideas enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
revoke all on public.ideas, public.categories, public.products, public.product_images from anon, authenticated;
grant select on public.ideas, public.categories, public.products, public.product_images to anon, authenticated;
create policy "Anyone can read ideas" on public.ideas for select to anon, authenticated using (true);
create policy "Anyone can read categories" on public.categories for select to anon, authenticated using (true);
create policy "Anyone can read active products" on public.products for select to anon, authenticated using (is_active);
create policy "Anyone can read images of active products" on public.product_images for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_active));
