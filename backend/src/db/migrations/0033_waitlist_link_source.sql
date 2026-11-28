-- A fifth landing entry point opens the claim capsule: a link that arrives
-- with it open (`?claim=1`), which the app uses for every invite and for the
-- call to action of a market page. The closed `source` vocabulary gains
-- `link`; existing rows keep their values.

alter table waitlist_reservations drop constraint if exists waitlist_reservations_source_check;

alter table waitlist_reservations
  add constraint waitlist_reservations_source_check
  check (source in ('nav', 'markets', 'footer', 'call', 'link'));
