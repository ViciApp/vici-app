-- vici.app migrates no legacy account, so the storage the legacy user
-- migration used has no reader left: the identity export the login
-- auto-match read (0002), the provisional-account flag and the drain
-- cursors (0009), and the adoption conflicts left for an admin (0011).
-- legacy_principals stays: curation, settled history, resolved results,
-- profile search and /auth/me still read it. Its matched_via check keeps
-- 'etl', because rows linked by an import may still exist and nothing new
-- is written to the table.

drop table if exists legacy_adoption_conflicts;

drop table if exists legacy_auth_identities;

drop table if exists etl_cursors;

alter table users drop column if exists claim_pending;
