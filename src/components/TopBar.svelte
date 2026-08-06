<script>
  import { createEventDispatcher } from 'svelte';
  import { t } from '../lib/i18n/index.js';
  import { settings, resolvedTheme, sidebarOpen, activeWheels, anySpinning } from '../lib/stores.js';
  import { Button } from '../lib/ui/index.js';
  import TabStrip from './TabStrip.svelte';

  const dispatch = createEventDispatcher();

  /** Flips to the opposite of what's on screen, leaving 'system' behind. */
  function toggleTheme() {
    const next = $resolvedTheme === 'light' ? 'dark' : 'light';
    settings.update((s) => ({ ...s, theme: next }));
  }

  $: canSpin = $activeWheels.length > 0 && !$anySpinning;
</script>

<header class="h-14 shrink-0 flex items-center gap-3 px-3 border-b border-line bg-panel/60 backdrop-blur">
  <TabStrip />

  <div class="flex-1 min-w-0"></div>

  <div class="flex items-center gap-2 shrink-0">
    <Button
      variant="primary"
      title={$anySpinning ? $t('nav.spin-all.spinning') : $t('nav.spin-all.title')}
      disabled={!canSpin}
      on:click={() => dispatch('spinAll')}
    >
      {$anySpinning ? $t('nav.spin-all.spinning') : $t('nav.spin-all.label')}
    </Button>

    <Button
      iconOnly
      variant="ghost"
      title={$t('nav.theme.title')}
      ariaLabel={$t('nav.theme.title')}
      on:click={toggleTheme}
    >
      {$resolvedTheme === 'light' ? '🌙' : '☀️'}
    </Button>

    {#if !$sidebarOpen}
      <Button
        iconOnly
        title={$t('nav.sidebar.open.title')}
        ariaLabel={$t('nav.sidebar.open.title')}
        on:click={() => sidebarOpen.set(true)}
      >
        ⚙
      </Button>
    {/if}
  </div>
</header>
