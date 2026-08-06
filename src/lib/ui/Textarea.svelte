<script>
  export let value = '';
  export let placeholder = '';
  export let rows = 10;
  export let ariaLabel = undefined;
</script>

<textarea
  bind:value
  {placeholder}
  {rows}
  aria-label={ariaLabel}
  spellcheck="false"
  class="w-full resize-y bg-ink border border-line rounded-lg text-paper font-mono text-[13px]
    leading-[1.65] p-3 outline-none transition focus:border-goldDim {$$restProps.class || ''}"
  on:input
  on:change
></textarea>
