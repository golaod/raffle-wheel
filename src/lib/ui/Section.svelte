<script>
  export let title = '';
  export let collapsible = false;
  export let open = true;

  function toggle() {
    if (collapsible) open = !open;
  }
</script>

<section class="border-b border-line last:border-b-0">
  {#if title}
    {#if collapsible}
      <button
        type="button"
        class="w-full flex items-center justify-between gap-2 px-4 py-3 text-left cursor-pointer
          hover:bg-btnBg/50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
        aria-expanded={open}
        on:click={toggle}
      >
        <span class="font-mono text-[11px] tracking-[0.14em] uppercase text-muted">{title}</span>
        <span class="text-muted text-[10px] transition-transform {open ? 'rotate-90' : ''}">▶</span>
      </button>
    {:else}
      <div class="px-4 pt-4 pb-2">
        <span class="font-mono text-[11px] tracking-[0.14em] uppercase text-muted">{title}</span>
      </div>
    {/if}
  {/if}

  {#if open}
    <div class="px-4 pb-4 {title && !collapsible ? '' : 'pt-1'} flex flex-col gap-3">
      <slot />
    </div>
  {/if}
</section>
