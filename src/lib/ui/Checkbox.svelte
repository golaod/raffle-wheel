<script>
  export let checked = false;
  export let disabled = false;
  export let label = '';
  export let hint = '';
</script>

<label
  class="flex items-start gap-2.5 text-[13.5px] select-none {disabled
    ? 'opacity-40 cursor-not-allowed'
    : 'cursor-pointer'}"
>
  <input type="checkbox" bind:checked {disabled} class="rw-checkbox mt-px" on:change />
  <span class="min-w-0">
    <slot>{label}</slot>
    {#if hint}<span class="block text-[11.5px] text-muted mt-0.5 leading-snug">{hint}</span>{/if}
  </span>
</label>
