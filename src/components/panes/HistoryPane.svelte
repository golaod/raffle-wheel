<script>
  import { t } from '../../lib/i18n/index.js';
  import { history } from '../../lib/stores.js';
  import { clearHistory } from '../../lib/actions.js';
  import { Button, Section } from '../../lib/ui/index.js';

  function confirmClear() {
    if ($history.length && !confirm($t('history.clear.confirm'))) return;
    clearHistory();
  }
</script>

<Section title={$t('history.section.list')}>
  {#if $history.length === 0}
    <p class="text-[13px] text-muted">{$t('history.empty')}</p>
  {:else}
    <ul class="list-none m-0 p-0 flex flex-col gap-1.5">
      {#each $history.slice(0, 100) as entry, i (entry.at + '-' + i)}
        <li class="flex items-baseline justify-between gap-2.5 text-[13px] px-2.5 py-1.5 bg-ink rounded-lg border border-line">
          <span class="min-w-0 truncate">
            {#if entry.wheelName}<span class="text-muted">{entry.wheelName}:</span>{/if}
            <span class="font-semibold">{entry.name}</span>
          </span>
          <span class="font-mono text-[10.5px] text-muted shrink-0">
            {new Date(entry.at).toLocaleTimeString()}
          </span>
        </li>
      {/each}
    </ul>
    <Button variant="ghost" on:click={confirmClear}>{$t('history.clear.label')}</Button>
  {/if}
</Section>
