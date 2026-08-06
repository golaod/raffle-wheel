<script>
  import { t } from '../../lib/i18n/index.js';
  import { selectedWheel, settings } from '../../lib/stores.js';
  import {
    renameWheel,
    removeWheel,
    setOptionsFromText,
    setAdvanced,
    addOption,
    sortWheelOptions,
    shuffleWheelOptions,
    clearWheelOptions,
    generateWheelOptions,
    setWheelOverride,
    patchWheelOverride,
    savePreset
  } from '../../lib/actions.js';
  import { announcement } from '../../lib/stores.js';
  import { optionsToText, optionsFromText, expandOptions, clampWeight, WEIGHT_CAP } from '../../lib/options.js';
  import { ARROW_POSITIONS, SPIN_SOUNDS, WIN_SOUNDS, resolveWheel } from '../../lib/settings.js';
  import {
    Button,
    TextInput,
    Textarea,
    Select,
    Checkbox,
    Slider,
    Field,
    Section,
    VirtualList
  } from '../../lib/ui/index.js';
  import OptionRow from '../OptionRow.svelte';
  import WheelSetting from '../WheelSetting.svelte';
  import OverridableSection from '../OverridableSection.svelte';
  import BackgroundEditor from '../BackgroundEditor.svelte';
  import SoundEditor from '../SoundEditor.svelte';
  import WheelList from '../WheelList.svelte';

  /** Must match OptionRow's fixed height for the virtual list to line up. */
  const OPTION_ROW_HEIGHT = 48;

  let draft = '';
  let syncedFrom = null;

  // syncedFrom tracks the text our own edit produced, so re-deriving after a
  // keystroke doesn't fight the caret — only outside changes resync it.
  $: derivedText = $selectedWheel ? optionsToText($selectedWheel.options) : '';
  $: if (derivedText !== syncedFrom) {
    draft = derivedText;
    syncedFrom = derivedText;
  }

  function onOptionsInput(e) {
    const value = e.currentTarget.value;
    draft = value;
    syncedFrom = optionsToText(optionsFromText(value, $selectedWheel.options));
    setOptionsFromText($selectedWheel.id, value);
  }

  $: expansion = $selectedWheel
    ? expandOptions($selectedWheel.options)
    : { slices: [], weightsIgnored: false };

  $: totalWeight = $selectedWheel
    ? $selectedWheel.options
        .filter((o) => !o.hidden && o.label.trim())
        .reduce((sum, o) => sum + clampWeight(o.weight), 0)
    : 0;

  $: resolved = $selectedWheel ? resolveWheel($selectedWheel, $settings) : null;
  $: overrides = $selectedWheel ? $selectedWheel.overrides : {};

  $: arrowOptions = ARROW_POSITIONS.map((value) => ({ value, label: $t(`wheel.arrow.${value}`) }));

  const reset = (key) => () => setWheelOverride($selectedWheel.id, key, null);

  function confirmRemove() {
    const label = $selectedWheel.name.trim() || $t('wheel.untitled');
    if (!confirm($t('wheel.delete.confirm', { values: { name: label } }))) return;
    removeWheel($selectedWheel.id);
  }

  function saveAsPreset() {
    const label = $selectedWheel.name.trim() || $t('wheel.untitled');
    savePreset('wheel', label, $selectedWheel);
    announcement.set($t('presets.saved', { values: { name: label } }));
  }
</script>

{#if !$selectedWheel}
  <Section title={$t('wheel.pick-one')}>
    <WheelList />
  </Section>
{:else}
  {@const wheel = $selectedWheel}

  <Section title={$t('wheel.section.general')}>
    <Field label={$t('wheel.name.label')}>
      <TextInput
        value={wheel.name}
        placeholder={$t('wheel.name.placeholder')}
        maxlength={80}
        on:input={(e) => renameWheel(wheel.id, e.currentTarget.value)}
      />
    </Field>
    <div class="flex flex-wrap gap-2">
      <Button on:click={saveAsPreset}>{$t('presets.save-this.label')}</Button>
      <Button variant="danger" on:click={confirmRemove}>{$t('wheel.delete.title')}</Button>
    </div>
  </Section>

  <Section title={$t('wheel.section.arrange')}>
    <div class="flex flex-wrap gap-2">
      <Button size="sm" on:click={() => sortWheelOptions(wheel.id, 'asc')}>{$t('wheel.sort.asc')}</Button>
      <Button size="sm" on:click={() => sortWheelOptions(wheel.id, 'desc')}>{$t('wheel.sort.desc')}</Button>
      <Button size="sm" on:click={() => shuffleWheelOptions(wheel.id)}>{$t('wheel.shuffle.label')}</Button>
    </div>
  </Section>

  <Section title={$t('wheel.section.options')}>
    <Checkbox
      checked={wheel.advanced}
      label={$t('wheel.options.advanced.label')}
      hint={$t('wheel.options.advanced.hint')}
      on:change={(e) => setAdvanced(wheel.id, e.currentTarget.checked)}
    />

    {#if wheel.advanced}
      {#if wheel.options.length === 0}
        <p class="text-[13px] text-muted">{$t('wheel.options.empty')}</p>
      {:else}
        <VirtualList items={wheel.options} rowHeight={OPTION_ROW_HEIGHT} let:item let:index>
          <OptionRow
            wheelId={wheel.id}
            option={item}
            {index}
            total={wheel.options.length}
            {totalWeight}
          />
        </VirtualList>
      {/if}
      <Button on:click={() => addOption(wheel.id)}>{$t('wheel.options.add.label')}</Button>
    {:else}
      <Field label={$t('wheel.options.label')} hint={$t('wheel.options.hint')}>
        <Textarea
          value={draft}
          rows={12}
          placeholder={$t('wheel.options.placeholder')}
          ariaLabel={$t('wheel.options.label')}
          on:input={onOptionsInput}
        />
      </Field>
    {/if}

    <p class="font-mono text-xs text-gold">
      {$t('wheel.options.count', { values: { count: expansion.slices.length.toLocaleString() } })}
    </p>

    {#if expansion.weightsIgnored}
      <p class="text-[11.5px] text-warn leading-relaxed">
        {$t('wheel.options.weights-ignored', { values: { cap: WEIGHT_CAP.toLocaleString() } })}
      </p>
    {/if}

    <div class="flex flex-wrap gap-2">
      <Button size="sm" on:click={() => generateWheelOptions(wheel.id)}>{$t('wheel.generate.label')}</Button>
      <Button size="sm" variant="ghost" on:click={() => clearWheelOptions(wheel.id)}>
        {$t('wheel.clear.label')}
      </Button>
    </div>

    <WheelSetting overridden={overrides.removeWinner !== null} onReset={reset('removeWinner')}>
      <Checkbox
        checked={resolved.removeWinner}
        label={$t('settings.remove-winner.label')}
        on:change={(e) => setWheelOverride(wheel.id, 'removeWinner', e.currentTarget.checked)}
      />
    </WheelSetting>
  </Section>

  <OverridableSection title={$t('wheel.section.appearance')}>
    <WheelSetting label={$t('wheel.arrow.label')} overridden={overrides.arrow !== null} onReset={reset('arrow')}>
      <Select
        options={arrowOptions}
        value={resolved.arrow}
        on:change={(e) => setWheelOverride(wheel.id, 'arrow', e.currentTarget.value)}
      />
    </WheelSetting>

    <WheelSetting overridden={overrides.background !== null} onReset={reset('background')}>
      <BackgroundEditor
        value={resolved.background}
        onChange={(next) => setWheelOverride(wheel.id, 'background', next)}
      />
    </WheelSetting>

    <WheelSetting overridden={overrides.showLabels !== null} onReset={reset('showLabels')}>
      <Checkbox
        checked={resolved.showLabels}
        label={$t('settings.show-labels.label')}
        on:change={(e) => setWheelOverride(wheel.id, 'showLabels', e.currentTarget.checked)}
      />
    </WheelSetting>
  </OverridableSection>

  <OverridableSection title={$t('wheel.section.animation')}>
    <WheelSetting overridden={overrides.spin !== null} onReset={reset('spin')}>
      <div class="flex flex-col gap-2">
        <Field label={$t('settings.duration.label')}>
          <Slider
            value={resolved.spin.duration}
            min={1}
            max={15}
            step={0.5}
            display={`${resolved.spin.duration}s`}
            ariaLabel={$t('settings.duration.label')}
            on:input={(e) =>
              patchWheelOverride(wheel.id, 'spin', { duration: Number(e.currentTarget.value) }, resolved.spin)}
          />
        </Field>
        <Field label={$t('settings.turns.label')}>
          <Slider
            value={resolved.spin.turns}
            min={1}
            max={25}
            step={1}
            display={`${resolved.spin.turns}×`}
            ariaLabel={$t('settings.turns.label')}
            on:input={(e) =>
              patchWheelOverride(wheel.id, 'spin', { turns: Number(e.currentTarget.value) }, resolved.spin)}
          />
        </Field>
      </div>
    </WheelSetting>
  </OverridableSection>

  <OverridableSection title={$t('wheel.section.sound')}>
    <WheelSetting
      label={$t('settings.spin-sound.label')}
      overridden={overrides.spinSound !== null}
      onReset={reset('spinSound')}
    >
      <SoundEditor
        kind="spin"
        catalogue={SPIN_SOUNDS}
        value={resolved.spinSound}
        onChange={(next) => setWheelOverride(wheel.id, 'spinSound', next)}
      />
    </WheelSetting>

    <WheelSetting
      label={$t('settings.win-sound.label')}
      overridden={overrides.winSound !== null}
      onReset={reset('winSound')}
    >
      <SoundEditor
        kind="win"
        catalogue={WIN_SOUNDS}
        value={resolved.winSound}
        onChange={(next) => setWheelOverride(wheel.id, 'winSound', next)}
      />
    </WheelSetting>
  </OverridableSection>
{/if}
