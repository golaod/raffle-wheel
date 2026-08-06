<script>
  import { t } from '../lib/i18n/index.js';
  import { sidebarOpen, sidebarPane, settings } from '../lib/stores.js';
  import { SIDEBAR_MIN_WIDTH, SIDEBAR_MAX_WIDTH } from '../lib/settings.js';
  import { Button } from '../lib/ui/index.js';
  import WheelPane from './panes/WheelPane.svelte';
  import TabPane from './panes/TabPane.svelte';
  import PresetsPane from './panes/PresetsPane.svelte';
  import HistoryPane from './panes/HistoryPane.svelte';
  import SettingsPane from './panes/SettingsPane.svelte';

  const PANES = [
    { id: 'wheel', icon: '◎', component: WheelPane },
    { id: 'tab', icon: '▤', component: TabPane },
    { id: 'presets', icon: '★', component: PresetsPane },
    { id: 'history', icon: '↻', component: HistoryPane },
    { id: 'settings', icon: '⚙', component: SettingsPane }
  ];

  let resizing = false;

  $: current = PANES.find((p) => p.id === $sidebarPane) || PANES[0];
  $: width = $settings.sidebarWidth;

  function setWidth(px) {
    const clamped = Math.round(Math.max(SIDEBAR_MIN_WIDTH, Math.min(SIDEBAR_MAX_WIDTH, px)));
    if (clamped !== $settings.sidebarWidth) {
      settings.update((s) => ({ ...s, sidebarWidth: clamped }));
    }
  }

  // width transition is suppressed while dragging so it tracks the pointer instead of easing
  function startResize(event) {
    event.preventDefault();
    resizing = true;

    const startX = event.clientX;
    const startWidth = width;

    const onMove = (e) => setWidth(startWidth - (e.clientX - startX));
    const onUp = () => {
      resizing = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  function onResizeKey(e) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setWidth(width + 32);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setWidth(width - 32);
    }
  }
</script>

<aside
  class="relative shrink-0 overflow-hidden border-l bg-panel
    {resizing ? '' : 'transition-[width] duration-300 ease-out'}
    {$sidebarOpen ? 'border-line' : 'border-transparent'}"
  style="width: {$sidebarOpen ? `min(92vw, ${width}px)` : '0px'}"
  aria-hidden={!$sidebarOpen}
>
  <div class="h-full flex" style="width: min(92vw, {width}px)">
    <!-- ARIA's focusable-separator (window-splitter) pattern makes this tabindex correct -->
    <!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
    <!-- svelte-ignore a11y-no-noninteractive-tabindex -->
    <div
      class="absolute left-0 top-0 h-full w-1.5 cursor-col-resize z-10
        hover:bg-goldDim/50 focus-visible:bg-goldDim/50 focus-visible:outline-none transition-colors"
      role="separator"
      aria-orientation="vertical"
      aria-label={$t('sidebar.resize.title')}
      aria-valuenow={width}
      aria-valuemin={SIDEBAR_MIN_WIDTH}
      aria-valuemax={SIDEBAR_MAX_WIDTH}
      tabindex="0"
      title={$t('sidebar.resize.title')}
      on:pointerdown={startResize}
      on:keydown={onResizeKey}
    ></div>

    <nav
      class="w-12 shrink-0 border-r border-line flex flex-col items-center gap-1 py-2 ml-1.5"
      aria-label={$t('nav.sidebar.title')}
    >
      <Button
        iconOnly
        size="sm"
        variant="ghost"
        title={$t('sidebar.collapse.title')}
        ariaLabel={$t('sidebar.collapse.title')}
        on:click={() => sidebarOpen.set(false)}
      >
        »
      </Button>

      <div class="w-6 border-t border-line my-1"></div>

      {#each PANES as pane (pane.id)}
        <Button
          iconOnly
          size="sm"
          variant="ghost"
          active={pane.id === $sidebarPane}
          title={$t(`sidebar.pane.${pane.id}.title`)}
          ariaLabel={$t(`sidebar.pane.${pane.id}.title`)}
          on:click={() => sidebarPane.set(pane.id)}
        >
          {pane.icon}
        </Button>
      {/each}
    </nav>

    <div class="flex-1 min-w-0 flex flex-col">
      <header class="flex items-center justify-between gap-2 px-4 py-2 border-b border-line shrink-0">
        <h2 class="font-display font-semibold italic text-[15px] truncate">
          {$t(`sidebar.pane.${current.id}.title`)}
        </h2>
        <Button
          iconOnly
          size="sm"
          variant="ghost"
          title={$t('sidebar.close.title')}
          ariaLabel={$t('sidebar.close.title')}
          on:click={() => sidebarOpen.set(false)}
        >
          ✕
        </Button>
      </header>

      <div class="flex-1 min-h-0 overflow-y-auto scroll-thin">
        <svelte:component this={current.component} />
      </div>
    </div>
  </div>
</aside>
