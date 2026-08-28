alter table khaoss.products
add column if not exists stock_by_size jsonb not null default '{}'::jsonb;