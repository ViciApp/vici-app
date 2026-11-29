-- The Economics and Sport macros take ids that match their labels: `economy`
-- is now `economics` and `sports` is `sport`, and their catch-all micros
-- `economy-other` and `sports-other` are now `economics-other` and
-- `sport-other`. Every place that stores one of these ids is rewritten here:
-- market tags, per-user category stats and recent settlements, per-league
-- category counters, battle scopes, the Flow tag preference and the declared
-- interests. A value with an unexpected shape (tags that are not an array,
-- stats that are not an object) is left alone, as the tag index repair path
-- does, and a row is only written when this rewrite changes it, so running this
-- file again changes nothing. The tag index is rebuilt by the release step
-- right after the migrations.

create or replace function pg_temp.vici_rename_macro_id(value text) returns text
language sql immutable as $$
  select case value
    when 'economy' then 'economics'
    when 'sports' then 'sport'
    when 'economy-other' then 'economics-other'
    when 'sports-other' then 'sport-other'
    else value
  end
$$;

-- A string array with every old id renamed and de-duplicated in first-seen
-- order (the first micro of a market stays its primary one). Elements that
-- are not strings are kept as they are; a value that is not an array is
-- returned unchanged.
create or replace function pg_temp.vici_rename_macro_array(arr jsonb) returns jsonb
language sql immutable as $$
  select case when jsonb_typeof(arr) = 'array' then (
    select coalesce(jsonb_agg(elem order by first_ord), '[]'::jsonb)
    from (
      select elem, min(ord) as first_ord
      from (
        select
          case when jsonb_typeof(e.value) = 'string'
            then to_jsonb(pg_temp.vici_rename_macro_id(e.value #>> '{}'))
            else e.value
          end as elem,
          e.ord
        from jsonb_array_elements(arr) with ordinality as e(value, ord)
      ) renamed
      group by elem
    ) deduped
  ) else arr end
$$;

-- An object with every old key renamed; a value that is not an object is
-- returned unchanged. Should the new key already be there, it wins: the
-- renamed entries are aggregated first and the later duplicate key replaces
-- them.
create or replace function pg_temp.vici_rename_macro_keys(obj jsonb) returns jsonb
language sql immutable as $$
  select case when jsonb_typeof(obj) = 'object' then (
    select coalesce(
      jsonb_object_agg(
        pg_temp.vici_rename_macro_id(key),
        value
        order by pg_temp.vici_rename_macro_id(key) = key
      ),
      '{}'::jsonb
    )
    from jsonb_each(obj)
  ) else obj end
$$;

-- The recent settlements with each one's `tag` renamed, in their order; a
-- value that is not an array is returned unchanged.
create or replace function pg_temp.vici_rename_settlement_tags(arr jsonb) returns jsonb
language sql immutable as $$
  select case when jsonb_typeof(arr) = 'array' then (
    select coalesce(
      jsonb_agg(
        case when jsonb_typeof(s.value -> 'tag') = 'string'
          then jsonb_set(s.value, '{tag}', to_jsonb(pg_temp.vici_rename_macro_id(s.value ->> 'tag')))
          else s.value
        end
        order by s.ord
      ),
      '[]'::jsonb
    )
    from jsonb_array_elements(arr) with ordinality as s(value, ord)
  ) else arr end
$$;

update market_metadata
set tags = pg_temp.vici_rename_macro_array(tags)
where pg_temp.vici_rename_macro_array(tags) <> tags;

update user_stats
set category_stats = pg_temp.vici_rename_macro_keys(category_stats)
where pg_temp.vici_rename_macro_keys(category_stats) <> category_stats;

update user_stats
set recent_settlements = pg_temp.vici_rename_settlement_tags(recent_settlements)
where pg_temp.vici_rename_settlement_tags(recent_settlements) <> recent_settlements;

update league_stats
set categories = pg_temp.vici_rename_macro_keys(categories)
where pg_temp.vici_rename_macro_keys(categories) <> categories;

update battles
set scope = pg_temp.vici_rename_macro_id(scope)
where pg_temp.vici_rename_macro_id(scope) <> scope;

update profiles
set preferences = jsonb_set(
  preferences,
  '{flowTags}',
  pg_temp.vici_rename_macro_array(preferences -> 'flowTags')
)
where jsonb_typeof(preferences -> 'flowTags') = 'array'
  and pg_temp.vici_rename_macro_array(preferences -> 'flowTags') <> preferences -> 'flowTags';

update profiles
set interests = pg_temp.vici_rename_macro_array(interests)
where pg_temp.vici_rename_macro_array(interests) <> interests;

drop function pg_temp.vici_rename_settlement_tags(jsonb);
drop function pg_temp.vici_rename_macro_keys(jsonb);
drop function pg_temp.vici_rename_macro_array(jsonb);
drop function pg_temp.vici_rename_macro_id(text);
