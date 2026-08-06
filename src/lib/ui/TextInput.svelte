<script>
  export let value = '';
  export let placeholder = '';
  export let maxlength = undefined;
  export let disabled = false;
  export let ariaLabel = undefined;
  export let size = 'md'; // sm | md

  const SIZES = { sm: 'h-8 px-2.5 text-xs', md: 'h-9 px-3 text-sm' };
</script>

<input
  type="text"
  bind:value
  {placeholder}
  {maxlength}
  {disabled}
  aria-label={ariaLabel}
  class="w-full min-w-0 bg-ink border border-line rounded-lg text-paper outline-none transition
    focus:border-goldDim disabled:opacity-40 {SIZES[size]} {$$restProps.class || ''}"
  on:input
  on:change
/>
