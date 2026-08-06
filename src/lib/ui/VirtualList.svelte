<script>
  // Fixed-row-height windowing: only rows in view (plus overscan) are mounted in the DOM.

  /** @type {Array<{id: string}>} */
  export let items = [];
  export let rowHeight = 48;
  export let overscan = 6;
  export let maxHeight = '52vh';

  let scrollTop = 0;
  let viewportHeight = 0;

  $: total = items.length * rowHeight;
  $: first = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  $: last = Math.min(items.length, Math.ceil((scrollTop + viewportHeight) / rowHeight) + overscan);
  $: visible = items.slice(first, last);
</script>

<div
  class="overflow-y-auto scroll-thin {$$restProps.class || ''}"
  style="max-height: {maxHeight}"
  bind:clientHeight={viewportHeight}
  on:scroll={(e) => (scrollTop = e.currentTarget.scrollTop)}
>
  <div style="height: {total}px; position: relative;">
    {#each visible as item, i (item.id)}
      <div
        style="position: absolute; left: 0; right: 0; height: {rowHeight}px;
               top: {(first + i) * rowHeight}px;"
      >
        <slot {item} index={first + i} />
      </div>
    {/each}
  </div>
</div>
