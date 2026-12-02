-- A role change is stored first and mirrored onto the engine registry
-- afterwards (src/admin/roles.ts). `role_mirror_pending` marks a stored role
-- whose mirror has not completed yet: it is set in the same write as the
-- role and cleared only once the engine holds exactly what that role maps
-- to, so a failed mirror stays visible and a retry of the route, or the
-- worker's `role-mirror-reconciliation` job, runs it again.
--
-- Existing rows get false: they were mirrored by the code that wrote them.
-- The partial index keeps the worker's scan of pending rows cheap. Both
-- statements are no-ops on a second run, and the previous release, which
-- never reads the column, keeps working.

alter table users add column if not exists role_mirror_pending boolean not null default false;

create index if not exists users_role_mirror_pending_idx on users (id) where role_mirror_pending;
