<script>
  import { onMount, createEventDispatcher } from 'svelte';

  export let open = false;
  export let labelledBy = undefined;

  const dispatch = createEventDispatcher();
  const close = () => dispatch('close');

  onMount(() => {
    const onKeydown = (e) => {
      if (e.key === 'Escape' && open) close();
    };
    document.addEventListener('keydown', onKeydown);
    return () => document.removeEventListener('keydown', onKeydown);
  });
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<div
  class="fixed inset-0 bg-[var(--rw-overlay)] backdrop-blur-md flex items-center justify-center z-[80] p-4
    transition-opacity duration-300 {open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}"
  role="presentation"
  on:click={(e) => {
    if (e.target === e.currentTarget) close();
  }}
>
  <div
    class="ticket max-h-[85vh] overflow-y-auto scroll-thin transition-transform duration-300
      {open ? 'translate-y-0 scale-100' : 'translate-y-3.5 scale-[0.96]'} {$$restProps.class || ''}"
    role="dialog"
    aria-modal="true"
    aria-labelledby={labelledBy}
  >
    <slot />
  </div>
</div>
