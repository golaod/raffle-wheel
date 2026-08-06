<script>
  import { t } from '../../lib/i18n/index.js';
  import { presets, activeTab, activeWheels, selectedWheelId, announcement } from '../../lib/stores.js';
  import { savePreset, restorePreset, deletePreset } from '../../lib/actions.js';
  import { Button, TextInput, Select, Field, Section } from '../../lib/ui/index.js';

  let draftName = '';
  let pickedWheelId = null;

  $: wheelOptions = $activeWheels.map((w, i) => ({
    value: w.id,
    label: w.name.trim() || `${$t('wheel.untitled')} ${i + 1}`
  }));

  // falls back to the board selection, then the first wheel, so the button is never dead
  $: effectiveWheelId =
    ($activeWheels.some((w) => w.id === pickedWheelId) && pickedWheelId) ||
    $selectedWheelId ||
    $activeWheels[0]?.id ||
    null;

  $: pickedWheel = $activeWheels.find((w) => w.id === effectiveWheelId) || null;

  function save(kind) {
    const source = kind === 'tab' ? $activeTab : pickedWheel;
    if (!source) return;
    savePreset(kind, draftName.trim() || source.name, source);
    draftName = '';
  }

  function restore(id) {
    const result = restorePreset(id);
    if (!result) return;
    announcement.set(
      $t(result.kind === 'tab' ? 'presets.restored-tab' : 'presets.restored-wheel', {
        values: { name: result.name }
      })
    );
  }

  function remove(preset) {
    if (!confirm($t('presets.delete.confirm', { values: { name: preset.name } }))) return;
    deletePreset(preset.id);
  }
</script>

<Section title={$t('presets.section.save')}>
  <Field label={$t('presets.name.label')} hint={$t('presets.name.hint')}>
    <TextInput bind:value={draftName} placeholder={$t('presets.name.placeholder')} maxlength={60} />
  </Field>

  <Field label={$t('presets.which-wheel.label')}>
    <div class="flex gap-2">
      <Select options={wheelOptions} value={effectiveWheelId} on:change={(e) => (pickedWheelId = e.currentTarget.value)} />
      <Button disabled={!pickedWheel} on:click={() => save('wheel')}>
        {$t('presets.save-wheel.label')}
      </Button>
    </div>
  </Field>

  <div class="border-t border-line pt-3">
    <Button disabled={!$activeTab} on:click={() => save('tab')}>
      {$t('presets.save-tab.label')}
    </Button>
  </div>
</Section>

<Section title={$t('presets.section.saved')}>
  {#if $presets.length === 0}
    <p class="text-[13px] text-muted">{$t('presets.empty')}</p>
  {:else}
    <div class="flex flex-col gap-1.5">
      {#each $presets as preset (preset.id)}
        <div class="flex items-center gap-2 px-3 h-11 rounded-lg border border-line bg-ink">
          <span class="font-mono text-[10px] uppercase tracking-wider text-gold shrink-0">
            {$t(`presets.kind.${preset.kind}`)}
          </span>
          <span class="flex-1 min-w-0 truncate text-[13px]">{preset.name}</span>
          <Button
            size="sm"
            variant="ghost"
            iconOnly
            title={$t('presets.restore.title')}
            ariaLabel={$t('presets.restore.title')}
            on:click={() => restore(preset.id)}
          >
            ↥
          </Button>
          <Button
            size="sm"
            variant="ghost"
            iconOnly
            title={$t('presets.delete.title')}
            ariaLabel={$t('presets.delete.title')}
            on:click={() => remove(preset)}
          >
            ×
          </Button>
        </div>
      {/each}
    </div>
  {/if}
</Section>
