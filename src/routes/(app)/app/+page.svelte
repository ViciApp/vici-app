<script lang="ts">
	import MarketsPage from '#lib/components/pages/MarketsPage.svelte';
	import { localeStore } from '#lib/stores/locale.store.ts';
	import { t } from '#lib/utils/i18n.utils.ts';
</script>

<svelte:head>
	<title>{t({ locale: $localeStore, key: 'seo.landing.title' })}</title>
	<meta name="description" content={t({ locale: $localeStore, key: 'seo.landing.description' })} />
</svelte:head>

<MarketsPage />
