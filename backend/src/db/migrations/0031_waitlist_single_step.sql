-- The waitlist reserves a handle in one step: the visitor gives a handle and
-- an email and the handle is held at once, with no emailed code. Ownership of
-- the mailbox is proven later, by the claim at admission.
--
-- So the code columns go: the pending handle, the code hash, its expiry and
-- its attempts, with the index on the pending handle. A row the two-step
-- flow left unconfirmed held nothing but a pending handle, so it is deleted
-- first. Nothing called the two-step routes in production: the landing was
-- not wired to them.

delete from waitlist_reservations where confirmed_at is null;

drop index if exists waitlist_reservations_pending_handle_idx;
drop index if exists waitlist_reservations_unconfirmed_idx;

alter table waitlist_reservations drop column if exists pending_handle;
alter table waitlist_reservations drop column if exists code_hash;
alter table waitlist_reservations drop column if exists code_expires_at;
alter table waitlist_reservations drop column if exists code_attempts;
