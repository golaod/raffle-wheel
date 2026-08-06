<script>
  // The indicator is read-only — changing the value above is what starts an
  // override, and ↺ is what clears it, not the indicator itself.
  import { t } from '../lib/i18n/index.js';
  import { Button } from '../lib/ui/index.js';

  export let label = '';
  export let hint = '';
  export let overridden = false;
  export let onReset;

  $: stateTitle = overridden ? $t('wheel.setting.overridden') : $t('wheel.setting.global');
</script>

<div class="py-2.5 flex flex-col gap-1.5 border-b border-line last:border-b-0">
  {#if label}
    <span class="font-mono text-[11px] tracking-[0.12em] uppercase text-muted">{label}</span>
  {/if}

  <div class="flex items-center gap-2">
    <div class="flex-1 min-w-0">
      <slot />
    </div>

    <span
      class="rw-indicator {overridden ? 'is-on' : ''}"
      role="img"
      title={stateTitle}
      aria-label={stateTitle}
    ></span>

    <Button
      iconOnly
      size="sm"
      variant="ghost"
      disabled={!overridden}
      title={$t('wheel.setting.reset')}
      ariaLabel={$t('wheel.setting.reset')}
      on:click={onReset}
    >
      ↺
    </Button>
  </div>

  {#if hint}
    <p class="text-[11.5px] text-muted leading-relaxed">{hint}</p>
  {/if}
</div>
