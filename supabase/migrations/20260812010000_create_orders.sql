create extension if not exists pgcrypto;

create type public.order_status as enum (
  'pending',
  'checkout_created',
  'paid',
  'delivery_pending',
  'delivered',
  'failed',
  'cancelled'
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  public_reference text not null unique,
  status public.order_status not null default 'pending',
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  subtotal_amount integer not null check (subtotal_amount >= 0),
  total_amount integer not null check (total_amount >= 0),
  customer_email text not null check (char_length(customer_email) <= 320 and position('@' in customer_email) > 1),
  locale text not null check (locale in ('en', 'zh')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (char_length(public_reference) between 8 and 80)
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_key text not null,
  display_name text not null check (char_length(display_name) > 0),
  quantity integer not null check (quantity > 0),
  unit_amount integer not null check (unit_amount >= 0),
  line_total_amount integer not null check (line_total_amount = quantity * unit_amount),
  created_at timestamptz not null default now()
);

create index orders_status_created_at_idx on public.orders (status, created_at desc);
create index order_items_order_id_idx on public.order_items (order_id);

create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create function public.create_order_with_items(
  p_public_reference text,
  p_status public.order_status,
  p_currency text,
  p_subtotal_amount integer,
  p_total_amount integer,
  p_customer_email text,
  p_locale text,
  p_items jsonb
)
returns public.orders
language plpgsql
security invoker
set search_path = public
as $$
declare
  created_order public.orders;
  computed_subtotal integer;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception '订单至少需要一项商品';
  end if;

  if p_subtotal_amount <> p_total_amount then
    raise exception '当前订单总额必须等于小计';
  end if;

  select coalesce(sum((item->>'line_total_amount')::integer), 0)
  into computed_subtotal
  from jsonb_array_elements(p_items) as item;

  if computed_subtotal <> p_subtotal_amount then
    raise exception '订单小计与订单项总额不一致';
  end if;

  insert into public.orders (
    public_reference, status, currency, subtotal_amount, total_amount, customer_email, locale
  ) values (
    p_public_reference, p_status, p_currency, p_subtotal_amount, p_total_amount, p_customer_email, p_locale
  ) returning * into created_order;

  insert into public.order_items (
    order_id, product_key, display_name, quantity, unit_amount, line_total_amount
  )
  select
    created_order.id,
    item->>'product_key',
    item->>'display_name',
    (item->>'quantity')::integer,
    (item->>'unit_amount')::integer,
    (item->>'line_total_amount')::integer
  from jsonb_array_elements(p_items) as item;

  return created_order;
end;
$$;

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

revoke all on function public.create_order_with_items(text, public.order_status, text, integer, integer, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.create_order_with_items(text, public.order_status, text, integer, integer, text, text, jsonb) to service_role;
