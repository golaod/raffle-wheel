const COLORS = ['#e3b341', '#d64545', '#3e7cb1', '#3f9c6d', '#b15fbf', '#4fb3bf'];

export function burstConfetti() {
  const reduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  const count = 46;
  const frag = document.createDocumentFragment();
  const pieces = [];

  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'fixed top-[-12px] w-2 h-3.5 pointer-events-none z-[60]';
    el.style.opacity = '0.95';
    el.style.willChange = 'transform, opacity';

    const left = Math.random() * 100;
    const duration = 2200 + Math.random() * 1400;
    const delay = Math.random() * 200;
    const rot = 180 + Math.random() * 540;
    const color = COLORS[i % COLORS.length];

    el.style.left = left + 'vw';
    el.style.background = color;
    el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    el.style.animation = `confetti-fall-${i % 2 === 0 ? 'a' : 'b'} ${duration}ms cubic-bezier(.2,.6,.4,1) ${delay}ms forwards`;
    el.style.setProperty('--rot', rot + 'deg');

    pieces.push(el);
    frag.appendChild(el);
  }

  document.body.appendChild(frag);
  setTimeout(() => pieces.forEach((p) => p.remove()), 4200);
}
