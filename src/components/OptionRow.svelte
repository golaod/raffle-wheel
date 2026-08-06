<script>
  import { t } from '../lib/i18n/index.js';
  import { updateOption, setOptionWeight, toggleOptionHidden, moveOptionBy, removeOption } from '../lib/actions.js';
  import { MAX_WEIGHT } from '../lib/options.js';
  import { Button, TextInput, NumberInput, ColorInput } from '../lib/ui/index.js';

  export let wheelId;
  export let option;
  export let index;
  export let total;
  export let totalWeight = 0;

  $: share = option.hidden || totalWeight <= 0 ? null : (option.weight / totalWeight) * 100;
  $: shareLabel = share === null ? '' : share >= 10 ? share.toFixed(0) : share.toFixed(1);
</script>

<!-- Height must stay fixed at OPTION_ROW_HEIGHT (WheelPane.svelte) — VirtualList
     assumes it, so the share readout is absolutely positioned instead of adding height. -->
<div class="h-12 pt-1 flex items-start gap-1.5" class:opacity-50={option.hidden}>
  <ColorInput
    size="sm"
    value={option.color}
    ariaLabel={$t('wheel.options.color.label')}
    on:input={(e) => updateOption(wheelId, option.id, { color: e.currentTarget.value })}
  />

  <TextInput
    size="sm"
    value={option.label}
    ariaLabel={$t('wheel.options.label')}
    on:input={(e) => updateOption(wheelId, option.id, { label: e.currentTarget.value })}
  />

  <div class="relative shrink-0">
    <NumberInput
      size="sm"
      value={option.weight}
      min={1}
      max={MAX_WEIGHT}
      ariaLabel={$t('wheel.options.weight.label')}
      on:change={(e) => setOptionWeight(wheelId, option.id, e.currentTarget.value)}
    />
    {#if shareLabel}
      <span
        class="absolute inset-x-0 top-full mt-0.5 text-center font-mono text-[9.5px]
          text-muted leading-none tabular-nums pointer-events-none"
        title={$t('wheel.options.weight.share', { values: { percent: shareLabel } })}
      >
        {shareLabel}%
      </span>
    {/if}
  </div>

  <Button
    iconOnly
    size="sm"
    variant="ghost"
    disabled={index === 0}
    title={$t('wheel.options.move-up.title')}
    ariaLabel={$t('wheel.options.move-up.title')}
    on:click={() => moveOptionBy(wheelId, option.id, -1)}
  >
    ↑
  </Button>

  <Button
    iconOnly
    size="sm"
    variant="ghost"
    disabled={index === total - 1}
    title={$t('wheel.options.move-down.title')}
    ariaLabel={$t('wheel.options.move-down.title')}
    on:click={() => moveOptionBy(wheelId, option.id, 1)}
  >
    ↓
  </Button>

  <Button
    iconOnly
    size="sm"
    variant="ghost"
    title={$t('wheel.options.visible.title')}
    ariaLabel={$t('wheel.options.visible.title')}
    on:click={() => toggleOptionHidden(wheelId, option.id)}
  >
    {option.hidden ? '◌' : '●'}
  </Button>

  <Button
    iconOnly
    size="sm"
    variant="ghost"
    title={$t('wheel.options.delete.title')}
    ariaLabel={$t('wheel.options.delete.title')}
    on:click={() => removeOption(wheelId, option.id)}
  >
    ×
  </Button>
</div>
