<script lang="ts">
	import { isNullish, nonNullish } from '@dfinity/utils';
	import { untrack } from 'svelte';
	import LandingMarketsCreateFriends from '#lib/components/landing/LandingMarketsCreateFriends.svelte';
	import LandingMarketsCreateRows from '#lib/components/landing/LandingMarketsCreateRows.svelte';
	import {
		LANDING_CREATE_MAX_QUESTION_CHARS,
		LANDING_CREATE_MIN_QUESTION_CHARS,
		LANDING_CREATE_MIN_SOURCE_CHARS
	} from '#lib/constants/landing-create.constants.ts';
	import { LANDING_SAMPLE_FRIENDS } from '#lib/constants/landing-sample-friends.constants.ts';
	import { macroLabelKey, type MacroId } from '#lib/constants/market-taxonomy.constants.ts';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import type { LandingCreateDraft } from '#lib/types/landing-create.ts';
	import type { LandingMarketsView } from '#lib/types/landing-markets.ts';
	import type { Market } from '#lib/types/market.ts';
	import { t, type MessageKey } from '#lib/utils/i18n.utils.ts';
	import {
		createMentions,
		defaultCircleDay,
		defaultPublicDay,
		findSimilarMarket,
		formatCreateDay,
		isCreateQuestionReady,
		nextCreateCategory,
		tidyCreateQuestion
	} from '#lib/utils/landing-create.utils.ts';
	import { sidePercents } from '#lib/utils/landing-markets.utils.ts';

	/**
	 * The draft of a new market: the question (one line that grows), Everyone
	 * or Your circle, the labelled rows (Settles, Source, Category; in a
	 * circle, Settles and who settles it), each opening its editor under them,
	 * the friends, and a foot that stays in view: the "Already predicted" line
	 * for a public draft that matches an open market by its words, an error,
	 * Continue. Naming a sample friend with @ picks them and, until the switch
	 * is touched, makes it a circle prediction. The category and the closing
	 * day follow the words until the visitor picks them.
	 */
	interface Props {
		/** What the search held when the sheet opened. */
		draft: string;
		/** The open markets, for the "Already predicted" line. */
		markets: readonly Market[];
		view: LandingMarketsView;
		today: Date;
		titleId: string;
		onjoin: (market: Market) => void;
		onready: (draft: LandingCreateDraft) => void;
	}

	const { draft, markets, view, today, titleId, onjoin, onready }: Props = $props();

	const handles: readonly string[] = LANDING_SAMPLE_FRIENDS;
	const start = untrack(() => draft.replace(/\s+/g, ' ').trim());
	const named = createMentions({ question: start, handles });

	let question = $state(start);
	let circle = $state(named.length > 0);
	let switched = false;
	let mentioned = named;
	let invited = $state<string[]>([...named]);
	let category = $state<MacroId | undefined>(
		nextCreateCategory({ question: start, current: undefined, chosen: false })
	);
	let categoryChosen = false;
	// Undefined until typed: the category's own source shows meanwhile.
	let typedSource = $state<string | undefined>(undefined);
	// The sheet's day: fixed when it opened, so the calendar does not move under the visitor.
	const opened = untrack(() => today);
	let days = $state({
		circle: defaultCircleDay({ question: start, today: opened }),
		public: defaultPublicDay({ question: start, today: opened })
	});
	let dayChosen = false;
	let editing = $state<'close' | 'source' | 'category' | undefined>(undefined);
	let error = $state<MessageKey | undefined>(undefined);
	let questionEl = $state<HTMLTextAreaElement | undefined>(undefined);

	const day = $derived(circle ? days.circle : days.public);
	const source = $derived(
		typedSource ??
			(nonNullish(category)
				? t({ locale: $localeStore, key: `landing.create.source.${category}` as MessageKey })
				: '')
	);
	const canContinue = $derived(isCreateQuestionReady(question));

	const similar = $derived.by(() => {
		if (circle || !canContinue) {
			return;
		}

		const found = findSimilarMarket({
			question,
			markets: markets.map((market) => ({ market, title: view.titleOf(market) }))
		});
		const percent = sidePercents(found?.market.yesProbability)?.yes;

		return nonNullish(found) && nonNullish(percent) ? { ...found, percent } : undefined;
	});

	// Browsers without `field-sizing` grow the one-line question field here.
	const grow = (): void => {
		if (nonNullish(questionEl) && !CSS.supports('field-sizing', 'content')) {
			questionEl.style.height = 'auto';
			questionEl.style.height = `${questionEl.scrollHeight}px`;
		}
	};

	const oninput = (value: string): void => {
		question = value;
		grow();
		error = undefined;

		const now = createMentions({ question: value, handles });

		if (now.join() !== mentioned.join()) {
			invited = [...invited, ...now.filter((handle) => !invited.includes(handle))];
			mentioned = now;
			circle = switched ? circle : circle || now.length > 0;
		}

		category = nextCreateCategory({ question: value, current: category, chosen: categoryChosen });

		if (!dayChosen) {
			days = {
				circle: defaultCircleDay({ question: value, today }),
				public: defaultPublicDay({ question: value, today })
			};
		}
	};

	const setCircle = (value: boolean): void => {
		circle = value;
		switched = true;
		error = undefined;
		editing = undefined;
	};

	const toggle = (which: 'close' | 'source' | 'category'): void => {
		editing = editing === which ? undefined : which;
	};

	const invite = (handle: string): void => {
		invited = invited.includes(handle)
			? invited.filter((other) => other !== handle)
			: [...invited, handle];
		error = undefined;
	};

	const missing = ({
		written,
		sourceText
	}: {
		written: boolean;
		sourceText: string;
	}): MessageKey | undefined => {
		if (!written) {
			return 'landing.create.error.question';
		}

		if (circle) {
			return invited.length > 0 ? undefined : 'landing.create.error.friend';
		}

		if (isNullish(category)) {
			return 'landing.create.error.category';
		}

		return sourceText.length < LANDING_CREATE_MIN_SOURCE_CHARS
			? 'landing.create.error.source'
			: undefined;
	};

	const go = (): void => {
		const tidy = tidyCreateQuestion({ question, locale: $localeStore });
		const written = tidy.length >= LANDING_CREATE_MIN_QUESTION_CHARS;
		const sourceText = source.trim();

		error = missing({ written, sourceText });

		if (nonNullish(error)) {
			// A public draft opens the editor of what it lacks.
			editing = written && !circle ? (isNullish(category) ? 'category' : 'source') : editing;

			return;
		}

		onready({
			question: tidy,
			circle,
			day: formatCreateDay({ day, locale: $localeStore, today }),
			source: sourceText,
			category: nonNullish(category)
				? t({ locale: $localeStore, key: macroLabelKey(category) })
				: '',
			invited: [...invited]
		});
	};

	// An open editor closes first; then the sheet does.
	const onkeydown = (event: KeyboardEvent): void => {
		if (event.key === 'Escape' && nonNullish(editing)) {
			event.stopPropagation();
			editing = undefined;

			return;
		}

		if (event.key === 'Enter' && !event.shiftKey && event.target === questionEl) {
			event.preventDefault();

			if (canContinue) {
				go();
			}
		}
	};

	$effect(() => {
		untrack(() => {
			grow();
			questionEl?.focus({ preventScroll: true });
			questionEl?.setSelectionRange(question.length, question.length);
		});
	});
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="lmk-form" {onkeydown}>
	<article class="lmk-card">
		<label class="lmk-q">
			<span id={titleId}>{t({ locale: $localeStore, key: 'landing.create.title' })}</span>
			<textarea
				bind:this={questionEl}
				maxlength={LANDING_CREATE_MAX_QUESTION_CHARS}
				oninput={(event) => oninput(event.currentTarget.value)}
				placeholder={t({ locale: $localeStore, key: 'landing.create.placeholder' })}
				rows="1"
				value={question}></textarea>
		</label>

		<div
			class="lmk-seg"
			aria-label={t({ locale: $localeStore, key: 'landing.create.who' })}
			role="radiogroup"
		>
			<button aria-checked={!circle} onclick={() => setCircle(false)} role="radio" type="button">
				{t({ locale: $localeStore, key: 'landing.create.everyone' })}
			</button>
			<button aria-checked={circle} onclick={() => setCircle(true)} role="radio" type="button">
				{t({ locale: $localeStore, key: 'landing.create.circle' })}
			</button>
		</div>

		<LandingMarketsCreateRows
			{category}
			{circle}
			{day}
			{editing}
			oncategory={(macro) => {
				category = macro;
				categoryChosen = true;
				editing = undefined;
				error = undefined;
			}}
			onday={(picked) => {
				days = circle ? { ...days, circle: picked } : { ...days, public: picked };
				dayChosen = true;
				editing = undefined;
			}}
			onsource={(value) => (typedSource = value)}
			ontoggle={toggle}
			{source}
			{today}
		/>

		<LandingMarketsCreateFriends {circle} {handles} {invited} oninvite={invite} />

		<div class="lmk-foot">
			{#if nonNullish(similar)}
				<button class="lmk-dup" onclick={() => onjoin(similar.market)} type="button">
					<span>
						{t({
							locale: $localeStore,
							key: 'landing.create.similar',
							params: { percent: similar.percent }
						})}
					</span>
					<b>{similar.title}</b>
					<i>{t({ locale: $localeStore, key: 'landing.create.join' })}</i>
				</button>
			{/if}
			{#if nonNullish(error)}
				<p class="lmk-err" role="alert">{t({ locale: $localeStore, key: error })}</p>
			{/if}
			<div class="lmk-acts">
				<button class="lmk-btn" disabled={!canContinue} onclick={go} type="button">
					{t({ locale: $localeStore, key: 'landing.create.continue' })}
				</button>
				<small>{t({ locale: $localeStore, key: 'landing.create.preview_note' })}</small>
			</div>
		</div>
	</article>
</div>

<style lang="postcss">
	.lmk-card {
		display: grid;
		gap: 16px;
		padding: 20px 20px 0;
	}

	.lmk-q {
		display: grid;
		gap: 8px;
	}

	.lmk-q > span {
		color: var(--lmk-quiet);
		font: 600 13px/1 var(--font-display);
	}

	textarea {
		width: 100%;
		padding: 0 0 6px;
		overflow: hidden;
		border: 0;
		border-bottom: 1.5px solid var(--lmk-line);
		background: none;
		color: var(--parchment);
		font: 800 clamp(22px, 3vw, 28px) / 1.12 var(--font-headline, var(--font-display));
		letter-spacing: -0.03em;
		resize: none;
		field-sizing: content;
		outline: none;
	}

	textarea::placeholder {
		color: var(--lmk-quiet);
	}

	textarea:focus-visible {
		border-bottom-color: var(--parchment);
	}

	.lmk-seg {
		display: inline-flex;
		justify-self: start;
		gap: 2px;
		padding: 3px;
		border-radius: 999px;
		background: var(--lmk-pane);
		box-shadow: inset 0 0 0 1px var(--lmk-line);
	}

	.lmk-seg button {
		height: 36px;
		padding: 0 16px;
		border: 0;
		border-radius: 999px;
		background: none;
		color: var(--lmk-quiet);
		font: 600 13px/1 var(--font-display);
		cursor: pointer;
	}

	.lmk-seg button[aria-checked='true'] {
		background: var(--parchment);
		color: var(--ink);
	}

	.lmk-acts small {
		color: var(--lmk-quiet);
		font: 400 13px/1.4 var(--font-display);
	}

	/* The foot stays in view: the duplicate line, the error, Continue. */
	.lmk-foot {
		position: sticky;
		bottom: 0;
		display: grid;
		gap: 10px;
		margin: 0 -20px;
		padding: 10px 20px 12px;
		border-top: 1px solid var(--lmk-line);
		background: var(--lmk-sheet);
	}

	.lmk-dup {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 2px 12px;
		align-items: center;
		width: 100%;
		padding: 10px 12px;
		border: 0;
		border-radius: 12px;
		background: var(--lmk-pane);
		color: inherit;
		text-align: left;
		cursor: pointer;
	}

	.lmk-dup span {
		grid-column: 1 / -1;
		color: var(--lmk-quiet);
		font: 600 13px/1.2 var(--font-display);
	}

	.lmk-dup b {
		overflow: hidden;
		font: 600 15px/1.25 var(--font-display);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.lmk-dup i {
		font: 600 13px/1 var(--font-display);
		font-style: normal;
		text-decoration: underline;
		text-underline-offset: 3px;
		white-space: nowrap;
	}

	.lmk-err {
		margin: 0;
		color: var(--landing-no);
		font: 600 13px/1.35 var(--font-display);
	}

	.lmk-acts {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 12px;
		align-items: center;
	}

	.lmk-acts small {
		flex: 1 1 160px;
	}

	.lmk-btn {
		flex: none;
		height: 48px;
		padding: 0 24px;
		border: 0;
		border-radius: 999px;
		background: var(--parchment);
		color: var(--ink);
		font: 600 15px/1 var(--font-display);
		cursor: pointer;
	}

	.lmk-btn:disabled {
		background: var(--lmk-pane);
		color: var(--lmk-quiet);
		cursor: default;
	}

	button:focus-visible {
		outline: 2px solid var(--parchment);
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		.lmk-dup:hover {
			background: var(--lmk-raised);
		}
	}

	@media (pointer: coarse) {
		.lmk-seg button {
			height: 44px;
		}
	}

	@media (max-height: 700px) {
		.lmk-card {
			gap: 12px;
			padding-top: 16px;
		}
	}
</style>
