<script>
  import { t, locale, LOCALES } from '../../lib/i18n/index.js';
  import { settings, storageOK } from '../../lib/stores.js';
  import { exportData, importData, resetEverything } from '../../lib/actions.js';
  import { ARROW_POSITIONS, SPIN_SOUNDS, WIN_SOUNDS, THEMES } from '../../lib/settings.js';
  import { Button, Select, Checkbox, Slider, Field, Section } from '../../lib/ui/index.js';
  import BackgroundEditor from '../BackgroundEditor.svelte';
  import SoundEditor from '../SoundEditor.svelte';

  let fileInput;

  const set = (key, value) => settings.update((s) => ({ ...s, [key]: value }));
  const setIn = (group, key, value) =>
    settings.update((s) => ({ ...s, [group]: { ...s[group], [key]: value } }));

  $: themeOptions = THEMES.map((value) => ({ value, label: $t(`settings.theme.${value}`) }));
  $: arrowOptions = ARROW_POSITIONS.map((value) => ({ value, label: $t(`wheel.arrow.${value}`) }));
  $: languageOptions = LOCALES.map((l) => ({ value: l.value, label: $t(l.labelKey) }));

  function onLanguageChange(e) {
    const value = e.currentTarget.value;
    set('language', value);
    locale.set(value);
  }

  function onImportFile(e) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;
    if (!confirm($t('settings.import.confirm'))) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (!importData(JSON.parse(String(reader.result)))) throw new Error('bad payload');
      } catch (err) {
        alert($t('settings.import.failed'));
      }
    };
    reader.onerror = () => alert($t('settings.import.failed'));
    reader.readAsText(file);
  }

  function confirmReset() {
    if (!confirm($t('settings.reset.confirm'))) return;
    resetEverything();
  }
</script>

<Section title={$t('settings.section.appearance')}>
  <p class="text-[11.5px] text-muted leading-relaxed">{$t('settings.global-hint')}</p>

  <Field label={$t('settings.theme.label')}>
    <Select options={themeOptions} value={$settings.theme} on:change={(e) => set('theme', e.currentTarget.value)} />
  </Field>
  <Field label={$t('settings.arrow-default.label')}>
    <Select options={arrowOptions} value={$settings.arrow} on:change={(e) => set('arrow', e.currentTarget.value)} />
  </Field>
  <Checkbox
    checked={$settings.showLabels}
    label={$t('settings.show-labels.label')}
    hint={$t('settings.show-labels.hint')}
    on:change={(e) => set('showLabels', e.currentTarget.checked)}
  />
  <Checkbox
    checked={$settings.removeWinner}
    label={$t('settings.remove-winner.label')}
    on:change={(e) => set('removeWinner', e.currentTarget.checked)}
  />
  <Checkbox
    checked={$settings.confetti}
    label={$t('settings.confetti.label')}
    hint={$t('settings.confetti.hint')}
    on:change={(e) => set('confetti', e.currentTarget.checked)}
  />
</Section>

<Section title={$t('settings.section.background')}>
  <BackgroundEditor value={$settings.background} onChange={(next) => set('background', next)} />
</Section>

<Section title={$t('settings.section.spin')}>
  <Field label={$t('settings.duration.label')}>
    <Slider
      value={$settings.spin.duration}
      min={1}
      max={15}
      step={0.5}
      display={`${$settings.spin.duration}s`}
      ariaLabel={$t('settings.duration.label')}
      on:input={(e) => setIn('spin', 'duration', Number(e.currentTarget.value))}
    />
  </Field>
  <Field label={$t('settings.turns.label')} hint={$t('settings.turns.hint')}>
    <Slider
      value={$settings.spin.turns}
      min={1}
      max={25}
      step={1}
      display={`${$settings.spin.turns}×`}
      ariaLabel={$t('settings.turns.label')}
      on:input={(e) => setIn('spin', 'turns', Number(e.currentTarget.value))}
    />
  </Field>
</Section>

<Section title={$t('settings.section.sound')}>
  <Field label={$t('settings.spin-sound.label')}>
    <SoundEditor
      kind="spin"
      catalogue={SPIN_SOUNDS}
      value={$settings.spinSound}
      onChange={(next) => set('spinSound', next)}
    />
  </Field>

  <Field label={$t('settings.win-sound.label')}>
    <SoundEditor
      kind="win"
      catalogue={WIN_SOUNDS}
      value={$settings.winSound}
      onChange={(next) => set('winSound', next)}
    />
  </Field>
</Section>

<Section title={$t('settings.section.language')}>
  <Field label={$t('settings.language.label')}>
    <Select options={languageOptions} value={$settings.language} on:change={onLanguageChange} />
  </Field>
</Section>

<Section title={$t('settings.section.data')}>
  {#if !storageOK}
    <p class="text-[11.5px] text-warn leading-relaxed">{$t('settings.storage-blocked')}</p>
  {/if}

  <Button on:click={exportData}>{$t('settings.export.label')}</Button>
  <p class="text-[11.5px] text-muted leading-relaxed -mt-1">{$t('settings.export.hint')}</p>

  <Button on:click={() => fileInput.click()}>{$t('settings.import.label')}</Button>
  <input bind:this={fileInput} type="file" accept="application/json,.json" class="hidden" on:change={onImportFile} />

  <Button variant="danger" on:click={confirmReset}>{$t('settings.reset.label')}</Button>
</Section>
