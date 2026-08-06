<script>
  // Anything clickable goes through here, not a hand-rolled button.

  export let variant = 'default'; // default | primary | ghost | danger
  export let size = 'md'; // sm | md
  export let iconOnly = false;
  export let active = false;
  export let disabled = false;
  export let type = 'button';
  export let title = undefined;
  export let ariaLabel = undefined;

  const VARIANTS = {
    default: 'border-line bg-btnBg text-paper hover:border-goldDim hover:bg-btnBgHover',
    primary: 'border-gold bg-gold text-ink hover:brightness-110',
    ghost: 'border-transparent bg-transparent text-muted hover:text-paper hover:bg-btnBg',
    danger: 'bg-dangerBg border-dangerBorder text-dangerText hover:border-flagRed hover:bg-dangerBgHover'
  };
  const TEXT_SIZES = { sm: 'h-8 px-2.5 text-[12.5px]', md: 'h-9 px-3.5 text-[13.5px]' };
  // icon glyphs need to run noticeably larger than body text to read as icons
  const ICON_SIZES = { sm: 'w-8 h-8 text-[17px]', md: 'w-10 h-10 text-[20px]' };

  $: geometry = iconOnly ? ICON_SIZES[size] : TEXT_SIZES[size];
  $: tone = active ? 'border-gold bg-btnBgHover text-paper' : VARIANTS[variant];
</script>

<button
  {type}
  {disabled}
  {title}
  aria-label={ariaLabel}
  aria-pressed={active ? true : undefined}
  class="inline-flex items-center justify-center gap-2 shrink-0 font-body font-semibold rounded-lg border
    transition cursor-pointer select-none whitespace-nowrap
    active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60
    {geometry} {tone} {$$restProps.class || ''}"
  on:click
>
  <slot />
</button>
