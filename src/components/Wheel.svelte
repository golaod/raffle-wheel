<script>
  import { onMount, onDestroy } from 'svelte';
  import { t } from '../lib/i18n/index.js';
  import { settings, resolvedTheme, announcement, selectedWheelId } from '../lib/stores.js';
  import {
    addHistoryEntry,
    recordSpinResult,
    removeWinnerOption,
    selectWheel,
    startSpinRound,
    markSpinning
  } from '../lib/actions.js';
  import { expandOptions } from '../lib/options.js';
  import { resolveWheel } from '../lib/settings.js';
  import { loadImage } from '../lib/images.js';
  import { drawWheel, LOGICAL_SIZE, winningIndex, DARK_PALETTE, LIGHT_PALETTE } from '../lib/wheelRenderer.js';
  import { scheduleTicks, playWin } from '../lib/audio.js';
  import { burstConfetti } from '../lib/confetti.js';
  import { SPIN_BEZIER } from '../lib/spinMath.js';

  export let wheel;

  let canvasEl;
  let ctx;
  let spinning = false;
  let currentRotation = 0;
  let spinTimer;
  let winner = '';
  let showWinner = false;

  let bgImage = null;
  let bgImageSrc = null;

  $: palette = $resolvedTheme === 'light' ? LIGHT_PALETTE : DARK_PALETTE;
  $: slices = expandOptions(wheel.options).slices;
  $: resolved = resolveWheel(wheel, $settings);
  $: selected = $selectedWheelId === wheel.id;

  $: syncBackgroundImage(resolved.background);

  async function syncBackgroundImage(background) {
    const src = background.kind === 'image' ? background.image : null;
    if (src === bgImageSrc) return;
    bgImageSrc = src;

    if (!src) {
      bgImage = null;
      return;
    }
    try {
      const img = await loadImage(src);
      // a newer background may have been picked while this was decoding
      if (bgImageSrc === src) bgImage = img;
    } catch (e) {
      if (bgImageSrc === src) bgImage = null;
    }
  }

  // coalesced into one paint per frame — a colour-picker drag fires continuously,
  // and repainting 2,000 arcs per event was sluggish
  let drawHandle = 0;
  $: scheduleDraw(ctx, slices, resolved, palette, bgImage);

  function scheduleDraw() {
    if (!ctx || drawHandle) return;
    drawHandle = requestAnimationFrame(() => {
      drawHandle = 0;
      drawWheel(ctx, slices, {
        showLabels: resolved.showLabels,
        palette,
        background: resolved.background,
        image: bgImage
      });
    });
  }

  onMount(() => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasEl.width = LOGICAL_SIZE * dpr;
    canvasEl.height = LOGICAL_SIZE * dpr;
    ctx = canvasEl.getContext('2d', { alpha: true });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  });

  onDestroy(() => {
    clearTimeout(spinTimer);
    if (drawHandle) cancelAnimationFrame(drawHandle);
    markSpinning(wheel.id, false);
  });

  function spinOne() {
    startSpinRound();
    spin();
  }

  // WheelStage calls this directly for "spin all" — it does not open the round itself
  export function spin() {
    if (spinning || slices.length === 0) return;
    spinning = true;
    showWinner = false;
    markSpinning(wheel.id, true);

    const { duration: durationSec, turns } = resolved.spin;
    const duration = durationSec * 1000;
    const deltaRotation = turns * 360 + Math.random() * 360;

    const newRotation = currentRotation + deltaRotation;
    canvasEl.style.transition = `transform ${duration}ms cubic-bezier(${SPIN_BEZIER.join(',')})`;
    canvasEl.style.transform = `rotate(${newRotation}deg)`;
    currentRotation = newRotation;

    scheduleTicks(deltaRotation, duration, resolved.spinSound);

    clearTimeout(spinTimer);
    spinTimer = setTimeout(onSpinEnd, duration + 60);
  }

  function onSpinEnd() {
    const idx = winningIndex(currentRotation, slices.length, resolved.arrow);
    const result = slices[idx].label;

    const normalized = currentRotation % 360;
    canvasEl.style.transition = 'none';
    canvasEl.style.transform = `rotate(${normalized}deg)`;
    currentRotation = normalized;
    void canvasEl.offsetHeight; // flush transition:none before re-enabling it next spin

    const wheelLabel = wheel.name.trim() || $t('wheel.untitled');
    winner = result;
    showWinner = true;
    announcement.set($t('a11y.winner-announced', { values: { wheel: wheelLabel, name: result } }));

    playWin(resolved.winSound);
    if ($settings.confetti) burstConfetti();

    addHistoryEntry(wheel.name, result);
    recordSpinResult(wheel.id, wheel.name, result);
    if (resolved.removeWinner) removeWinnerOption(wheel.id, result);

    spinning = false;
    markSpinning(wheel.id, false);
  }
</script>

<div class="wheel group relative" class:wheel--selected={selected}>
  <canvas
    bind:this={canvasEl}
    class="w-full h-full block rounded-full drop-shadow-[0_18px_34px_rgba(0,0,0,0.5)]"
  ></canvas>

  <div class="pointer pointer--{resolved.arrow}" aria-hidden="true">
    <svg viewBox="0 0 40 40" class="w-full h-full">
      <polygon points="20,35 5,5 35,5" fill="var(--rw-flag-red)" />
      <circle cx="20" cy="9" r="3.5" fill="var(--rw-ink)" stroke="var(--rw-gold)" stroke-width="2" />
    </svg>
  </div>

  <button class="hub" type="button" on:click={spinOne} disabled={spinning || slices.length === 0}>
    {$t('a11y.spin.label')}
  </button>

  <button
    type="button"
    class="config"
    title={$t('sidebar.pane.wheel.title')}
    aria-label={$t('sidebar.pane.wheel.title')}
    on:click={() => selectWheel(wheel.id)}
  >
    ⚙
  </button>

  {#if showWinner}
    <button type="button" class="winner" aria-label={winner} on:click={() => (showWinner = false)}>
      <span class="font-display italic font-bold leading-tight break-words px-[10%] text-[clamp(13px,3.2cqw,30px)]">
        {winner}
      </span>
    </button>
  {/if}
</div>

<style>
  /* 0.92 leaves room for the pointer, which sits just outside the rim */
  .wheel {
    width: calc(min(100cqw, 100cqh) * 0.92);
    height: calc(min(100cqw, 100cqh) * 0.92);
    container-type: inline-size;
    border-radius: 50%;
  }
  .wheel--selected {
    box-shadow: 0 0 0 3px theme('colors.gold');
  }

  .pointer {
    position: absolute;
    width: 11%;
    aspect-ratio: 1 / 1;
    z-index: 5;
    filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.5));
  }
  .pointer--top {
    top: -4%;
    left: 50%;
    transform: translateX(-50%);
  }
  .pointer--right {
    right: -4%;
    top: 50%;
    transform: translateY(-50%) rotate(90deg);
  }
  .pointer--bottom {
    bottom: -4%;
    left: 50%;
    transform: translateX(-50%) rotate(180deg);
  }
  .pointer--left {
    left: -4%;
    top: 50%;
    transform: translateY(-50%) rotate(270deg);
  }

  .hub {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 22%;
    aspect-ratio: 1 / 1;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, var(--rw-hub-a), var(--rw-hub-b) 70%);
    border: 3px solid theme('colors.gold');
    color: theme('colors.gold');
    font-family: 'Fraunces', serif;
    font-weight: 600;
    font-style: italic;
    font-size: clamp(10px, 3cqw, 22px);
    display: grid;
    place-content: center;
    cursor: pointer;
    z-index: 4;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.5), inset 0 0 0 4px theme('colors.ink');
    transition: transform 0.15s ease;
  }
  .hub:hover {
    transform: translate(-50%, -50%) scale(1.04);
  }
  .hub:active {
    transform: translate(-50%, -50%) scale(0.97);
  }
  .hub:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
  .hub:disabled:hover {
    transform: translate(-50%, -50%);
  }

  .config {
    position: absolute;
    top: 6%;
    right: 6%;
    width: 9%;
    aspect-ratio: 1 / 1;
    min-width: 24px;
    min-height: 24px;
    border-radius: 50%;
    display: grid;
    place-content: center;
    font-size: clamp(11px, 2.2cqw, 16px);
    background: var(--rw-panel);
    border: 1px solid var(--rw-line);
    color: var(--rw-muted);
    cursor: pointer;
    opacity: 0;
    z-index: 6;
    transition: opacity 0.15s ease, color 0.15s ease;
  }
  .wheel:hover .config,
  .config:focus-visible {
    opacity: 1;
  }
  .config:hover {
    color: var(--rw-paper);
  }

  .winner {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: var(--rw-overlay);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    cursor: pointer;
    z-index: 7;
    border: none;
    padding: 0;
    color: inherit;
    animation: winner-pop 0.25s ease;
  }
  @keyframes winner-pop {
    from {
      opacity: 0;
      transform: scale(0.92);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hub,
    .config {
      transition: none !important;
    }
    .winner {
      animation: none !important;
    }
  }
</style>
