<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import LandingMarketsCreateCalendar from '#lib/components/landing/LandingMarketsCreateCalendar.svelte';
	import { LANDING_CREATE_MAX_SOURCE_CHARS } from '#lib/constants/landing-create.constants.ts';
	import {
		MACRO_IDS,
		macroLabelKey,
		type MacroId
	} from '#lib/constants/market-taxonomy.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
	import { formatCreateDay } from '#lib/utils/landing-create.utils.ts';

	/**
	 * A new market's labelled rows: Settles, Source and Category for a public
	 * one; Settles and who settles it for a circle. A row opens its editor
	 * under the rows (the calendar, the categories, the source field); unset
	 * parts have a dashed outline.
	 */
	interface Props {
		circle: boolean;
		/** The closing day, YYYY-MM-DD. */
		day: string;
		today: Date;
		source: string;
		category: MacroId | undefined;
		editing: 'close' | 'source' | 'category' | undefined;
		ontoggle: (which: 'close' | 'source' | 'category') => void;
		onday: (day: string) => void;
		oncategory: (category: MacroId) => void;
		onsource: (source: string) => void;
	}

	const {
		circle,
		day,
		today,
		source,
		category,
		editing,
		ontoggle,
		onday,
		oncategory,
		onsource
	}: Props = $props();
</script>

<div class="lmk-rows">
	<div class="lmk-row">
		<span>{t({ locale: $localeStore, key: 'landing.create.row.settles' })}</span>
		<button
			class="lmk-tok"
			aria-expanded={editing === 'close'}
			onclick={() => ontoggle('close')}
			type="button"
		>
			{formatCreateDay({ day, locale: $localeStore, today })}
		</button>
	</div>
	{#if circle}
		<div class="lmk-row">
			<span>{t({ locale: $localeStore, key: 'landing.create.row.settled_by' })}</span>
			<span class="lmk-val">
				{t({ locale: $localeStore, key: 'landing.create.settled_by_circle' })}
			</span>
		</div>
	{:else}
		<div class="lmk-row">
			<span>{t({ locale: $localeStore, key: 'landing.create.row.source' })}</span>
			<button
				class="lmk-tok"
				class:is-empty={source.length === 0}
				aria-expanded={editing === 'source'}
				onclick={() => ontoggle('source')}
				type="button"
			>
				{source.length > 0
					? source
					: t({ locale: $localeStore, key: 'landing.create.source_empty' })}
			</button>
		</div>
		<div class="lmk-row">
			<span>{t({ locale: $localeStore, key: 'landing.create.row.category' })}</span>
			<button
				class="lmk-tok"
				class:is-empty={isNullish(category)}
				aria-expanded={editing === 'category'}
				onclick={() => ontoggle('category')}
				type="button"
			>
				{t({
					locale: $localeStore,
					key: nonNullish(category) ? macroLabelKey(category) : 'landing.create.category_empty'
				})}
			</button>
		</div>
	{/if}
</div>

{#if editing === 'close'}
	<LandingMarketsCreateCalendar {circle} onpick={onday} selected={day} {today} />
{:else if editing === 'category' && !circle}
	<div
		class="lmk-chips"
		aria-label={t({ locale: $localeStore, key: 'landing.create.row.category' })}
		role="radiogroup"
	>
		{#each MACRO_IDS as macro (macro)}
			<button
				class="lmk-chip"
				aria-checked={category === macro}
				onclick={() => oncategory(macro)}
				role="radio"
				type="button"
			>
				{t({ locale: $localeStore, key: macroLabelKey(macro) })}
			</button>
		{/each}
	</div>
{:else if editing === 'source' && !circle}
	<label class="lmk-f">
		<span>{t({ locale: $localeStore, key: 'landing.create.row.settled_by' })}</span>
		<!-- svelte-ignore a11y_autofocus -->
		<input
			autocomplete="off"
			autofocus
			maxlength={LANDING_CREATE_MAX_SOURCE_CHARS}
			oninput={(event) => onsource(event.currentTarget.value)}
			type="text"
			value={source}
		/>
		<small>{t({ locale: $localeStore, key: 'landing.create.source_hint' })}</small>
	</label>
{/if}

<style lang="postcss">
	.lmk-rows {
		display: grid;
		gap: 4px;
	}

	.lmk-row {
		display: grid;
		grid-template-columns: 84px minmax(0, 1fr);
		gap: 10px;
		align-items: center;
		min-height: 40px;
		color: var(--lmk-quiet);
		font: 400 15px/1.3 var(--font-display);
	}

	.lmk-val {
		color: var(--parchment);
	}

	.lmk-tok {
		justify-self: start;
		max-width: 100%;
		padding: 8px 12px;
		overflow: hidden;
		border: 0;
		border-radius: 999px;
		background: var(--lmk-pane);
		box-shadow: inset 0 0 0 1px var(--lmk-line);
		color: var(--parchment);
		font: 600 15px/1.2 var(--font-display);
		text-overflow: ellipsis;
		white-space: nowrap;
		cursor: pointer;
	}

	.lmk-tok.is-empty {
		background: none;
		box-shadow: none;
		outline: 1.5px dashed var(--lmk-quiet);
		outline-offset: -1.5px;
	}

	.lmk-tok[aria-expanded='true'] {
		background: var(--parchment);
		color: var(--ink);
		box-shadow: none;
		outline: 0;
	}

	.lmk-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.lmk-chip {
		height: 36px;
		padding: 0 14px;
		border: 0;
		border-radius: 999px;
		background: var(--lmk-pane);
		box-shadow: inset 0 0 0 1px var(--lmk-line);
		color: var(--parchment);
		font: 600 13px/1 var(--font-display);
		cursor: pointer;
	}

	.lmk-chip[aria-checked='true'] {
		background: var(--parchment);
		color: var(--ink);
		box-shadow: none;
	}

	.lmk-f {
		display: grid;
		gap: 6px;
	}

	.lmk-f input {
		width: 100%;
		height: 44px;
		padding: 0 14px;
		border: 0;
		border-radius: 12px;
		background: color-mix(in srgb, var(--ink) 30%, transparent);
		box-shadow: inset 0 0 0 1px var(--lmk-line);
		color: var(--parchment);
		font: 400 16px/1 var(--font-display);
	}

	.lmk-f > span {
		color: var(--lmk-quiet);
		font: 600 13px/1 var(--font-display);
	}

	.lmk-f small {
		color: var(--lmk-quiet);
		font: 400 13px/1.4 var(--font-display);
	}

	button:focus-visible,
	input:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		.lmk-chip:not([aria-checked='true']):hover {
			background: var(--lmk-raised);
		}
	}

	@media (pointer: coarse) {
		.lmk-chip {
			height: 44px;
		}
	}
</style>
