alter table public.orders
add column confirmation_email_sent_at timestamptz,
add column confirmation_email_id text;

comment on column public.orders.confirmation_email_sent_at is '确认邮件成功发送的长期防重复真值。';
comment on column public.orders.confirmation_email_id is 'Resend 返回的确认邮件 message id。';
