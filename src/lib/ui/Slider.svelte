<script>
  export let value = 0;
  export let min = 0;
  export let max = 100;
  export let step = 1;
  export let disabled = false;
  export let ariaLabel = undefined;
  /** Rendered next to the track, e.g. "60%" or "5.0s". */
  export let display = '';
</script>

<div class="flex items-center gap-3 {disabled ? 'opacity-40' : ''}">
  <input
    type="range"
    bind:value
    {min}
    {max}
    {step}
    {disabled}
    aria-label={ariaLabel}
    class="rw-slider flex-1 min-w-0"
    on:input
    on:change
  />
  {#if display}
    <span class="font-mono text-[11px] text-muted w-11 text-right shrink-0 tabular-nums">{display}</span>
  {/if}
</div>
