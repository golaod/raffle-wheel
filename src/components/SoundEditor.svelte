<script>
  // Shared by the global settings pane and each wheel's override — not single-use.
  import { t } from '../lib/i18n/index.js';
  import { prepareWheelAudio, dataUrlBytes, AudioTooLargeError } from '../lib/audioAssets.js';
  import { playSpin, playWin } from '../lib/audio.js';
  import { Button, Select, Slider } from '../lib/ui/index.js';

  /** 'spin' | 'win' — which catalogue label set and preview sound to use. */
  export let kind = 'spin';
  /** @type {string[]} */
  export let catalogue = [];
  /** @type {{sound: string, volume: number, custom: string|null}} */
  export let value;
  export let onChange;

  let fileInput;
  let error = '';
  let busy = false;

  $: soundOptions = catalogue.map((s) => ({ value: s, label: $t(`settings.sound.${s}`) }));
  $: sizeLabel = value.custom ? `${Math.round(dataUrlBytes(value.custom) / 1024)} kB` : '';
  $: canPreview = value.sound !== 'none' && (value.sound !== 'custom' || value.custom);

  function setSound(sound) {
    error = '';
    // picking "custom" with nothing uploaded yet goes straight to the picker
    if (sound === 'custom' && !value.custom) {
      onChange({ ...value, sound });
      fileInput.click();
      return;
    }
    onChange({ ...value, sound });
  }

  async function onFile(e) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;

    busy = true;
    error = '';
    try {
      const custom = await prepareWheelAudio(file);
      onChange({ ...value, sound: 'custom', custom });
    } catch (err) {
      error = err instanceof AudioTooLargeError ? $t('settings.sound.too-large') : $t('settings.sound.failed');
    } finally {
      busy = false;
    }
  }

  function removeCustom() {
    error = '';
    onChange({ ...value, sound: 'none', custom: null });
  }

  function preview() {
    if (kind === 'win') playWin(value);
    else playSpin(value);
  }

  const pct = (v) => `${Math.round(v * 100)}%`;
</script>

<div class="flex flex-col gap-2">
  <div class="flex items-center gap-2">
    <Select options={soundOptions} value={value.sound} on:change={(e) => setSound(e.currentTarget.value)} />
    <Button
      iconOnly
      size="sm"
      variant="ghost"
      disabled={!canPreview}
      title={$t('settings.sound.preview')}
      ariaLabel={$t('settings.sound.preview')}
      on:click={preview}
    >
      ▶
    </Button>
  </div>

  {#if value.sound === 'custom'}
    <div class="flex flex-wrap items-center gap-2">
      <Button size="sm" disabled={busy} on:click={() => fileInput.click()}>
        {value.custom ? $t('settings.sound.replace.label') : $t('settings.sound.choose.label')}
      </Button>
      {#if value.custom}
        <Button size="sm" variant="ghost" on:click={removeCustom}>{$t('settings.sound.remove.label')}</Button>
        <span class="font-mono text-[11px] text-muted">
          {$t('settings.sound.size', { values: { size: sizeLabel } })}
        </span>
      {/if}
    </div>
  {/if}

  {#if error}
    <p class="text-[11.5px] text-warn leading-relaxed">{error}</p>
  {/if}

  <Slider
    value={value.volume}
    min={0}
    max={1}
    step={0.05}
    display={pct(value.volume)}
    disabled={value.sound === 'none'}
    ariaLabel={$t('settings.volume.label')}
    on:input={(e) => onChange({ ...value, volume: Number(e.currentTarget.value) })}
  />
</div>

<input bind:this={fileInput} type="file" accept="audio/*" class="hidden" on:change={onFile} />
