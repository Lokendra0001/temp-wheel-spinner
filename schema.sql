-- One row: the saved options (null = built-in defaults) and the spin counter.
create table if not exists wheel (
  id int primary key check (id = 1),
  config jsonb,
  spins int not null default 0
);
insert into wheel (id) values (1) on conflict do nothing;

create table if not exists spins (
  spin int primary key,
  prize text not null,
  created_at timestamptz not null default now()
);
