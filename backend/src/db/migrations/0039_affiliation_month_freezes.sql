-- One row per (kind, closed month) whose Worlds ranking has been frozen.
--
-- The freeze writes the month's rank-eligible affiliations to
-- affiliation_stats, and a month where no affiliation cleared the rank floor
-- writes none, so the snapshot rows alone cannot tell a frozen empty month
-- from one never frozen. The freeze now records its month here in the same
-- transaction as the rows, whether or not there are any, and treats a month
-- with a row here as frozen for good.
--
-- Existing rows: every month that already holds snapshot rows was frozen by
-- an earlier release, so it gets its marker below, stamped with the time its
-- rows were written. The primary key and `on conflict do nothing` make a
-- second run a no-op. The previous release never reads this table and keeps
-- working against it.

create table if not exists affiliation_month_freezes (
  kind text not null check (kind in ('university', 'country')),
  month_anchor text not null check (month_anchor ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  frozen_at_ms bigint not null,
  primary key (kind, month_anchor)
);

insert into affiliation_month_freezes (kind, month_anchor, frozen_at_ms)
select kind, month_anchor, max(updated_at_ms)
from affiliation_stats
group by kind, month_anchor
on conflict (kind, month_anchor) do nothing;
