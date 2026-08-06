<script>
  import { tick } from 'svelte';
  import { t } from '../lib/i18n/index.js';
  import { tabs, activeTabId } from '../lib/stores.js';
  import { addTab, selectTab, closeTab, renameTab } from '../lib/actions.js';
  import { Button } from '../lib/ui/index.js';

  let editingId = null;
  let draft = '';
  let inputEl;

  async function startRename(tab) {
    editingId = tab.id;
    draft = tab.name;
    await tick();
    inputEl?.select();
  }

  function commitRename() {
    if (editingId) renameTab(editingId, draft.trim());
    editingId = null;
  }

  function onRenameKey(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitRename();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      editingId = null;
    }
  }

  function requestClose(tab) {
    const label = tab.name.trim() || $t('nav.tab.untitled');
    if (!confirm($t('nav.tab.confirm-delete', { values: { name: label } }))) return;
    closeTab(tab.id);
  }
</script>

<div class="flex items-center gap-1 min-w-0 overflow-x-auto scroll-thin" role="tablist" aria-label={$t('nav.tabs.label')}>
  {#each $tabs as tab (tab.id)}
    {@const isActive = tab.id === $activeTabId}
    <div
      class="group flex items-center gap-1 h-9 pl-3 pr-1.5 rounded-lg border shrink-0 transition
        {isActive ? 'bg-panel border-line text-paper' : 'bg-transparent border-transparent text-muted hover:text-paper hover:bg-btnBg/60'}"
    >
      {#if editingId === tab.id}
        <!-- svelte-ignore a11y-autofocus -->
        <input
          bind:this={inputEl}
          bind:value={draft}
          autofocus
          maxlength="60"
          aria-label={$t('nav.tab.rename.title')}
          class="w-28 bg-transparent border-0 outline-none text-sm font-medium text-paper"
          on:blur={commitRename}
          on:keydown={onRenameKey}
        />
      {:else}
        <button
          type="button"
          role="tab"
          aria-selected={isActive}
          class="text-sm font-medium whitespace-nowrap max-w-[150px] truncate cursor-pointer"
          on:click={() => (isActive ? startRename(tab) : selectTab(tab.id))}
          on:dblclick={() => startRename(tab)}
          title={isActive ? $t('nav.tab.rename.title') : tab.name.trim() || $t('nav.tab.untitled')}
        >
          {tab.name.trim() || $t('nav.tab.untitled')}
        </button>
      {/if}

      <button
        type="button"
        class="w-5 h-5 grid place-content-center rounded text-xs shrink-0 transition
          opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-flagRed"
        title={$t('nav.tab.delete.title')}
        aria-label={$t('nav.tab.delete.title')}
        on:click={() => requestClose(tab)}
      >
        ×
      </button>
    </div>
  {/each}

  <Button variant="ghost" size="md" iconOnly title={$t('nav.tab.add.title')} ariaLabel={$t('nav.tab.add.title')} on:click={addTab}>
    +
  </Button>
</div>
