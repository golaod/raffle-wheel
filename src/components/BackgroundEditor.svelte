<script>
  // Shared by the global settings pane and each wheel's override — not single-use.
  import { t } from '../lib/i18n/index.js';
  import { BACKGROUND_KINDS, DEFAULT_BACKGROUND } from '../lib/settings.js';
  import { prepareWheelImage, dataUrlBytes, ImageTooLargeError } from '../lib/images.js';
  import { Button, Select, ColorInput, Field } from '../lib/ui/index.js';

  /** @type {{kind: string, color: string, image: string|null}} */
  export let value = DEFAULT_BACKGROUND;
  export let onChange;

  let fileInput;
  let error = '';
  let busy = false;

  $: kindOptions = BACKGROUND_KINDS.map((k) => ({
    value: k,
    label: $t(`settings.background.kind.${k}`)
  }));

  $: sizeLabel = value.image ? `${Math.round(dataUrlBytes(value.image) / 1024)} kB` : '';

  function setKind(kind) {
    error = '';
    // picking "image" with nothing uploaded yet goes straight to the picker
    if (kind === 'image' && !value.image) {
      onChange({ ...value, kind });
      fileInput.click();
      return;
    }
    onChange({ ...value, kind });
  }

  async function onFile(e) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;

    busy = true;
    error = '';
    try {
      const image = await prepareWheelImage(file);
      onChange({ ...value, kind: 'image', image });
    } catch (err) {
      error =
        err instanceof ImageTooLargeError
          ? $t('settings.background.too-large')
          : $t('settings.background.failed');
    } finally {
      busy = false;
    }
  }

  function removeImage() {
    error = '';
    onChange({ ...value, kind: 'none', image: null });
  }
</script>

<Field label={$t('settings.background.label')} hint={$t('settings.background.hint')}>
  <Select options={kindOptions} value={value.kind} on:change={(e) => setKind(e.currentTarget.value)} />
</Field>

{#if value.kind === 'color'}
  <div class="flex items-center gap-2">
    <ColorInput value={value.color} on:input={(e) => onChange({ ...value, color: e.currentTarget.value })} />
    <span class="font-mono text-[11px] text-muted">{value.color}</span>
  </div>
{/if}

{#if value.kind === 'image'}
  {#if value.image}
    <img
      src={value.image}
      alt=""
      class="w-full h-28 object-cover rounded-lg border border-line bg-ink"
    />
    <p class="font-mono text-[11px] text-muted">
      {$t('settings.background.size', { values: { size: sizeLabel } })}
    </p>
  {/if}

  <div class="flex flex-wrap gap-2">
    <Button size="sm" disabled={busy} on:click={() => fileInput.click()}>
      {value.image ? $t('settings.background.replace.label') : $t('settings.background.choose.label')}
    </Button>
    {#if value.image}
      <Button size="sm" variant="ghost" on:click={removeImage}>
        {$t('settings.background.remove.label')}
      </Button>
    {/if}
  </div>
{/if}

{#if error}
  <p class="text-[11.5px] text-warn leading-relaxed">{error}</p>
{/if}

<input
  bind:this={fileInput}
  type="file"
  accept="image/*"
  class="hidden"
  on:change={onFile}
/>
