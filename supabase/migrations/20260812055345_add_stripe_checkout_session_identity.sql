alter table public.orders
add column stripe_checkout_session_id text;

create unique index orders_stripe_checkout_session_id_key
on public.orders (stripe_checkout_session_id)
where stripe_checkout_session_id is not null;
