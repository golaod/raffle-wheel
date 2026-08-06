<script>
  /** @type {Array<{ value: string, label: string }>} */
  export let options = [];
  export let value = '';
  export let disabled = false;
  export let ariaLabel = undefined;
</script>

<select
  bind:value
  {disabled}
  aria-label={ariaLabel}
  class="w-full h-9 pl-3 pr-8 bg-ink border border-line rounded-lg text-paper text-sm outline-none
    transition cursor-pointer appearance-none focus:border-goldDim disabled:opacity-40
    bg-[length:10px] bg-no-repeat bg-[right_0.75rem_center]
    bg-[image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 10 6%22><path d=%22M1 1l4 4 4-4%22 fill=%22none%22 stroke=%22%238a90a2%22 stroke-width=%221.5%22/></svg>')]
    {$$restProps.class || ''}"
  on:change
>
  {#each options as o (o.value)}
    <option value={o.value}>{o.label}</option>
  {/each}
</select>
