<script>
  import { onMount } from 'svelte';
  import { activeWheels } from '../lib/stores.js';
  import { startSpinRound } from '../lib/actions.js';
  import Wheel from './Wheel.svelte';

  const MAX_COLUMNS = 3;

  // keyed by wheel id, not index — removing a wheel would otherwise leave spinAll holding a destroyed component
  let refs = {};

  $: count = $activeWheels.length;
  $: columns = Math.min(Math.max(count, 1), MAX_COLUMNS);
  $: rows = Math.max(1, Math.ceil(count / columns));

  export function spinAll() {
    startSpinRound();
    $activeWheels.forEach((w) => refs[w.id]?.spin());
  }

  onMount(() => {
    const onKeydown = (e) => {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (e.code === 'Space' && tag !== 'TEXTAREA' && tag !== 'INPUT' && tag !== 'SELECT') {
        e.preventDefault();
        spinAll();
      }
    };
    document.addEventListener('keydown', onKeydown);
    return () => document.removeEventListener('keydown', onKeydown);
  });
</script>

<div
  class="w-full h-full grid gap-4 p-4"
  style="grid-template-columns: repeat({columns}, minmax(0, 1fr));
         grid-template-rows: repeat({rows}, minmax(0, 1fr));"
>
  {#each $activeWheels as wheel (wheel.id)}
    <div class="cell">
      <Wheel {wheel} bind:this={refs[wheel.id]} />
    </div>
  {/each}
</div>

<style>
  /* container-type: size lets each wheel size itself via cqw/cqh in CSS */
  .cell {
    container-type: size;
    min-width: 0;
    min-height: 0;
    display: grid;
    place-items: center;
  }
</style>
