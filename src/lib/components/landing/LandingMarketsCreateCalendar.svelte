<script lang="ts">
	import { isNullish } from '@dfinity/utils';
	import { untrack } from 'svelte';
	import { LANDING_CREATE_LAST_DAY } from '#lib/constants/landing-create.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t, type MessageKey } from '#lib/utils/i18n.utils.ts';
	import {
		addDays,
		createCalendarMonth,
		formatCreateDay,
		isCreateDayOpen,
		isoDay,
		shiftMonth,
		thisWeekend
	} from '#lib/utils/landing-create.utils.ts';
	import { settleDateLocale } from '#lib/utils/market-settle.utils.ts';

	/**
	 * The closing date of a new market: shortcuts first (a circle's are
	 * short: today to a month; a public one's run to the calendar's end), then
	 * a month grid from today to the last day offered. One tap picks the day;
	 * the arrow keys move between days.
	 */
	interface Props {
		selected: string;
		today: Date;
		circle: boolean;
		onpick: (day: string) => void;
	}

	const { selected, today, circle, onpick }: Props = $props();

	let month = $state(untrack(() => selected.slice(0, 7)));
	let grid = $state<HTMLElement | undefined>(undefined);

	const todayIso = $derived(isoDay(today));
	const firstMonth = $derived(todayIso.slice(0, 7));
	const lastMonth = LANDING_CREATE_LAST_DAY.slice(0, 7);
	const cells = $derived(createCalendarMonth(month));
	const prev = $derived(shiftMonth({ month, by: -1 }));
	const next = $derived(shiftMonth({ month, by: 1 }));

	const quick = $derived<{ key: MessageKey; day: string; params?: Record<string, string> }[]>(
		circle
			? [
					{ key: 'landing.create.when.today', day: addDays({ today, days: 0 }) },
					{ key: 'landing.create.when.weekend', day: thisWeekend(today) },
					{ key: 'landing.create.when.week', day: addDays({ today, days: 7 }) },
					{ key: 'landing.create.when.month', day: addDays({ today, days: 30 }) }
				]
			: [
					{ key: 'landing.create.when.month', day: addDays({ today, days: 30 }) },
					{ key: 'landing.create.when.three_months', day: addDays({ today, days: 91 }) },
					{
						key: 'landing.create.when.year_end',
						day: LANDING_CREATE_LAST_DAY,
						params: { year: LANDING_CREATE_LAST_DAY.slice(0, 4) }
					}
				]
	);

	const title = $derived(
		new Date(`${month}-01T12:00:00`).toLocaleDateString(settleDateLocale($localeStore), {
			month: 'long',
			year: 'numeric'
		})
	);

	// Monday first, as the grid.
	const weekdays = $derived(
		Array.from({ length: 7 }, (_, i) =>
			new Date(2024, 0, 1 + i).toLocaleDateString($localeStore, { weekday: 'narrow' })
		)
	);

	const STEP: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

	const onkeydown = (event: KeyboardEvent): void => {
		const step = STEP[event.key];

		if (isNullish(step) || !(event.target instanceof HTMLButtonElement)) {
			return;
		}

		event.preventDefault();

		const days = [...(grid?.querySelectorAll<HTMLButtonElement>('button') ?? [])];
		const to = days[days.indexOf(event.target) + step];

		if (!isNullish(to) && !to.disabled) {
			to.focus();
		}
	};
</script>

<div
	class="lmc-cal"
	aria-label={t({ locale: $localeStore, key: 'landing.create.closing_date' })}
	role="group"
>
	<div class="lmc-quick">
		{#each quick as { key, day, params } (key)}
			<button
				class="lmc-chip"
				aria-pressed={day === selected}
				onclick={() => onpick(day)}
				type="button"
			>
				{t({ locale: $localeStore, key, params })}
			</button>
		{/each}
	</div>
	<div class="lmc-head">
		<b>{title}</b>
		<span>
			<button
				aria-label={t({ locale: $localeStore, key: 'landing.create.prev_month' })}
				disabled={prev < firstMonth}
				onclick={() => (month = prev)}
				type="button"
			>
				‹
			</button>
			<button
				aria-label={t({ locale: $localeStore, key: 'landing.create.next_month' })}
				disabled={next > lastMonth}
				onclick={() => (month = next)}
				type="button"
			>
				›
			</button>
		</span>
	</div>
	<div class="lmc-week" aria-hidden="true">
		{#each weekdays as weekday, i (i)}
			<span>{weekday}</span>
		{/each}
	</div>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div bind:this={grid} class="lmc-days" {onkeydown}>
		{#each { length: cells.lead }, i (i)}
			<span></span>
		{/each}
		{#each cells.days as day (day)}
			<button
				class="lmc-day"
				class:is-today={day === todayIso}
				aria-label={formatCreateDay({ day, locale: $localeStore, today })}
				aria-pressed={day === selected}
				disabled={!isCreateDayOpen({ day, today })}
				onclick={() => onpick(day)}
				type="button"
			>
				{Number(day.slice(8))}
			</button>
		{/each}
	</div>
</div>

<style lang="postcss">
	.lmc-cal {
		display: grid;
		gap: 8px;
		padding: 14px 0 4px;
		border-top: 1px solid var(--lmc-line);
	}

	.lmc-quick {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.lmc-chip {
		height: 36px;
		padding: 0 14px;
		border: 0;
		border-radius: 999px;
		background: var(--lmc-pane);
		box-shadow: inset 0 0 0 1px var(--lmc-line);
		color: var(--parchment);
		font: 600 13px/1 var(--font-display);
		cursor: pointer;
	}

	.lmc-chip[aria-pressed='true'] {
		background: var(--parchment);
		color: var(--ink);
		box-shadow: none;
	}

	.lmc-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-top: 4px;
	}

	.lmc-head b {
		font: 700 17px/1 var(--font-headline, var(--font-display));
		letter-spacing: -0.015em;
	}

	.lmc-head span {
		display: flex;
		gap: 6px;
	}

	.lmc-head button {
		width: 36px;
		height: 36px;
		padding: 0 0 2px;
		border: 0;
		border-radius: 50%;
		background: var(--lmc-pane);
		box-shadow: inset 0 0 0 1px var(--lmc-line);
		color: var(--parchment);
		font: 400 17px/1 var(--font-display);
		cursor: pointer;
	}

	.lmc-head button:disabled {
		opacity: 0.3;
		cursor: default;
	}

	.lmc-week,
	.lmc-days {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		gap: 2px;
		text-align: center;
	}

	.lmc-week span {
		color: var(--lmc-quiet);
		font: 400 13px/1.8 var(--font-display);
	}

	.lmc-day {
		min-width: 0;
		height: 36px;
		padding: 0;
		border: 0;
		border-radius: 999px;
		background: none;
		color: var(--parchment);
		font: 400 15px/1 var(--font-display);
		font-variant-numeric: tabular-nums;
		cursor: pointer;
	}

	.lmc-day.is-today {
		box-shadow: inset 0 0 0 1px var(--lmc-line);
	}

	.lmc-day:disabled {
		opacity: 0.32;
		cursor: default;
	}

	.lmc-day[aria-pressed='true'] {
		background: var(--parchment);
		color: var(--ink);
		font-weight: 600;
		box-shadow: none;
	}

	button:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		.lmc-day:not(:disabled):not([aria-pressed='true']):hover,
		.lmc-head button:not(:disabled):hover,
		.lmc-chip:not([aria-pressed='true']):hover {
			background: var(--lmc-raised);
		}
	}

	@media (pointer: coarse) {
		.lmc-day,
		.lmc-chip {
			height: 44px;
		}

		.lmc-head button {
			width: 44px;
			height: 44px;
		}
	}
</style>
