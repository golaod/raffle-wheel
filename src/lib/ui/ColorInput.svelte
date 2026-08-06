<script>
  export let value = '#e3b341';
  export let disabled = false;
  export let ariaLabel = undefined;
  export let size = 'md'; // sm | md

  const SIZES = { sm: 'w-7 h-7', md: 'w-9 h-9' };
</script>

<input
  type="color"
  bind:value
  {disabled}
  aria-label={ariaLabel}
  class="rw-color shrink-0 rounded-lg border border-line cursor-pointer bg-ink
    disabled:opacity-40 disabled:cursor-not-allowed {SIZES[size]} {$$restProps.class || ''}"
  on:input
  on:change
/>
