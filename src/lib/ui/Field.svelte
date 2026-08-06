<script>
  export let label = '';
  export let hint = '';
  /** Lays the control beside the label instead of under it. */
  export let inline = false;
</script>

<div class="{inline ? 'flex items-center justify-between gap-3' : 'flex flex-col gap-1.5'}">
  {#if label}
    <span class="block font-mono text-[11px] tracking-[0.12em] uppercase text-muted shrink-0">{label}</span>
  {/if}
  <div class={inline ? 'min-w-0 shrink-0' : 'min-w-0'}>
    <slot />
  </div>
  {#if hint}
    <p class="text-[11.5px] text-muted leading-relaxed {inline ? 'basis-full' : ''}">{hint}</p>
  {/if}
</div>
