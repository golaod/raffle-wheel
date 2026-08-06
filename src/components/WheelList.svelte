<script>
  // Shared by the Tab pane and the Wheel pane's empty state.
  import { t } from '../lib/i18n/index.js';
  import { activeTab, activeWheels, selectedWheelId } from '../lib/stores.js';
  import { selectWheel, moveWheelBy, reorderWheel } from '../lib/actions.js';
  import { expandOptions } from '../lib/options.js';
  import { Button } from '../lib/ui/index.js';

  let dragIndex = null;
  let overIndex = null;

  function onDragStart(e, index) {
    dragIndex = index;
    e.dataTransfer.effectAllowed = 'move';
    // Firefox refuses to start a drag without payload
    e.dataTransfer.setData('text/plain', String(index));
  }

  function onDragOver(e, index) {
    if (dragIndex === null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    overIndex = index;
  }

  function onDrop(e, index) {
    e.preventDefault();
    if (dragIndex !== null) reorderWheel($activeTab.id, dragIndex, index);
    dragIndex = null;
    overIndex = null;
  }

  function onDragEnd() {
    dragIndex = null;
    overIndex = null;
  }
</script>

{#if $activeWheels.length === 0}
  <p class="text-[13px] text-muted">{$t('tab.empty')}</p>
{:else}
  <div class="flex flex-col gap-1.5">
    {#each $activeWheels as wheel, i (wheel.id)}
      <div
        role="listitem"
        draggable="true"
        class="flex items-center gap-1 pl-2 pr-1 h-10 rounded-lg border transition
          {wheel.id === $selectedWheelId
            ? 'border-gold bg-btnBgHover'
            : 'border-line bg-ink hover:bg-btnBg'}
          {overIndex === i && dragIndex !== i ? 'ring-1 ring-gold' : ''}
          {dragIndex === i ? 'opacity-40' : ''}"
        on:dragstart={(e) => onDragStart(e, i)}
        on:dragover={(e) => onDragOver(e, i)}
        on:drop={(e) => onDrop(e, i)}
        on:dragend={onDragEnd}
      >
        <span class="cursor-grab text-muted text-xs select-none px-1" title={$t('tab.drag.title')} aria-hidden="true">
          ⠿
        </span>

        <button
          type="button"
          class="flex-1 min-w-0 flex items-center gap-2 h-full text-left text-[13px] cursor-pointer
            {wheel.id === $selectedWheelId ? 'text-paper' : 'text-muted hover:text-paper'}"
          title={$t('tab.select.title')}
          on:click={() => selectWheel(wheel.id)}
        >
          <span aria-hidden="true">👁</span>
          <span class="flex-1 min-w-0 truncate">{wheel.name.trim() || $t('wheel.untitled')}</span>
          <span class="font-mono text-[10.5px] shrink-0">
            {expandOptions(wheel.options).slices.length.toLocaleString()}
          </span>
        </button>

        <Button
          iconOnly
          size="sm"
          variant="ghost"
          disabled={i === 0}
          title={$t('tab.move-up.title')}
          ariaLabel={$t('tab.move-up.title')}
          on:click={() => moveWheelBy($activeTab.id, wheel.id, -1)}
        >
          ↑
        </Button>
        <Button
          iconOnly
          size="sm"
          variant="ghost"
          disabled={i === $activeWheels.length - 1}
          title={$t('tab.move-down.title')}
          ariaLabel={$t('tab.move-down.title')}
          on:click={() => moveWheelBy($activeTab.id, wheel.id, 1)}
        >
          ↓
        </Button>
      </div>
    {/each}
  </div>
{/if}
