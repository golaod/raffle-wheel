<script>
  // Like Section, but for a block made entirely of WheelSetting rows.
  import { t } from '../lib/i18n/index.js';

  export let title = '';
</script>

<section class="border-b border-line last:border-b-0">
  <div class="px-4 pt-4 pb-2 flex items-center justify-between gap-2">
    <span class="font-mono text-[11px] tracking-[0.14em] uppercase text-muted">{title}</span>
    <span class="font-mono text-[10px] tracking-[0.1em] uppercase text-muted shrink-0">
      {$t('wheel.setting.column-header')}
    </span>
  </div>

  <div class="px-4 flex flex-col gap-3">
    <slot />
  </div>

  <p class="px-4 pb-4 pt-1.5 text-[11.5px] text-muted leading-relaxed">
    {$t('wheel.setting.column-hint')}
  </p>
</section>
