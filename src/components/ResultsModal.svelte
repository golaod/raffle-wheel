<script>
  import { t } from '../lib/i18n/index.js';
  import { spinResults, showResults } from '../lib/stores.js';
  import { closeResults } from '../lib/actions.js';
  import { Button, Modal } from '../lib/ui/index.js';
</script>

<Modal
  open={$showResults}
  labelledBy="results-heading"
  class="text-center px-10 py-9 w-[min(90vw,520px)]"
  on:close={closeResults}
>
  <span
    id="results-heading"
    class="font-mono text-xs tracking-[0.18em] uppercase text-gold block mb-5"
  >
    {$spinResults.length > 1 ? $t('results.many') : $t('results.one')}
  </span>

  <div class="flex flex-col gap-4">
    {#each $spinResults as result, i (result.wheelId + '-' + i)}
      {#if i > 0}<div class="border-t border-dashed border-line"></div>{/if}
      <div>
        {#if result.wheelName}
          <div class="font-mono text-[11px] uppercase tracking-[0.1em] text-muted mb-1">
            {result.wheelName}
          </div>
        {/if}
        <div class="font-display italic font-bold text-[clamp(22px,4.4vw,36px)] leading-tight break-words">
          {result.name}
        </div>
      </div>
    {/each}
  </div>

  <Button class="mt-7" on:click={closeResults}>{$t('results.dismiss.label')}</Button>
</Modal>
