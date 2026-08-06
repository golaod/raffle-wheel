<script>
  import { announcement } from './lib/stores.js';
  import TopBar from './components/TopBar.svelte';
  import WheelStage from './components/WheelStage.svelte';
  import Sidebar from './components/Sidebar.svelte';
  import ResultsModal from './components/ResultsModal.svelte';

  let stage;
</script>

<div class="h-full flex flex-col overflow-hidden">
  <TopBar on:spinAll={() => stage.spinAll()} />

  <div class="flex-1 min-h-0 flex">
    <main class="flex-1 min-w-0">
      <WheelStage bind:this={stage} />
    </main>
    <Sidebar />
  </div>
</div>

<ResultsModal />

<div class="absolute w-px h-px overflow-hidden -m-px" aria-live="polite">{$announcement}</div>
