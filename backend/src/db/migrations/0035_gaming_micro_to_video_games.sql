-- `gaming` became a macro (Gaming, with `video-games` and `esports`), so the
-- micro a market used to carry for video games is now `video-games`. Stored
-- tags keep their order (the first micro is the primary one); a market that
-- already carries `video-games` just loses `gaming`. A malformed row whose
-- tags are not an array is left alone, as the tag index repair path does. The
-- tag index is rebuilt by the release step right after the migrations.
update market_metadata
set tags = (
  select coalesce(jsonb_agg(to_jsonb(tag) order by first_ord), '[]'::jsonb)
  from (
    select tag, min(ord) as first_ord
    from (
      select case when value = 'gaming' then 'video-games' else value end as tag, ord
      from jsonb_array_elements_text(market_metadata.tags) with ordinality as element(value, ord)
    ) renamed
    group by tag
  ) deduped
)
where jsonb_typeof(tags) = 'array' and tags ? 'gaming';
