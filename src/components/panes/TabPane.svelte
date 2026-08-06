<script>
  import { t } from '../../lib/i18n/index.js';
  import { activeTab, activeWheels, announcement, MAX_WHEELS_PER_TAB } from '../../lib/stores.js';
  import { renameTab, addWheel, savePreset } from '../../lib/actions.js';
  import { Button, TextInput, Field, Section } from '../../lib/ui/index.js';
  import WheelList from '../WheelList.svelte';

  function saveAsPreset() {
    const label = $activeTab.name.trim() || $t('nav.tab.untitled');
    savePreset('tab', label, $activeTab);
    announcement.set($t('presets.saved', { values: { name: label } }));
  }
</script>

{#if $activeTab}
  <Section title={$t('tab.section.general')}>
    <Field label={$t('tab.name.label')}>
      <TextInput
        value={$activeTab.name}
        placeholder={$t('tab.name.placeholder')}
        maxlength={60}
        on:input={(e) => renameTab($activeTab.id, e.currentTarget.value)}
      />
    </Field>
    <Button on:click={saveAsPreset}>{$t('presets.save-this-tab.label')}</Button>
  </Section>

  <Section title={$t('tab.section.wheels')}>
    <WheelList />

    <Button
      disabled={$activeWheels.length >= MAX_WHEELS_PER_TAB}
      on:click={() => addWheel($activeTab.id)}
    >
      {$t('tab.add-wheel.label')}
    </Button>

    <p class="text-[11.5px] text-muted leading-relaxed">
      {$t('tab.limit', { values: { max: MAX_WHEELS_PER_TAB } })}
    </p>
  </Section>
{/if}
