<script>
  export let value = 0;
  export let min = undefined;
  export let max = undefined;
  export let step = 1;
  export let disabled = false;
  export let ariaLabel = undefined;
  export let size = 'md'; // sm | md

  const SIZES = { sm: 'h-8 w-14 px-2 text-xs', md: 'h-9 w-20 px-2.5 text-sm' };
</script>

<input
  type="number"
  bind:value
  {min}
  {max}
  {step}
  {disabled}
  aria-label={ariaLabel}
  class="bg-ink border border-line rounded-lg text-paper outline-none transition tabular-nums
    focus:border-goldDim disabled:opacity-40 {SIZES[size]} {$$restProps.class || ''}"
  on:input
  on:change
/>
