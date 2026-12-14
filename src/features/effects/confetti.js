const PIECES = 140;
const DURATION = 2400;
const GRAVITY = 0.0009;

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function paletteColors() {
  const style = getComputedStyle(document.documentElement);
  const colors = [];

  for (let tone = 1; tone <= 6; tone += 1) {
    colors.push(style.getPropertyValue(`--slice-${tone}`).trim());
  }

  return colors;
}

// Lluvia de confeti al ganar, se omite con movimiento reducido
export function celebrate() {
  if (reducedMotion()) {
    return;
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const ratio = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const colors = paletteColors();

  canvas.className = 'confetti';
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.popover = 'manual';
  document.body.appendChild(canvas);

  // Como popover queda encima de la ventana del ganador
  canvas.showPopover?.();
  ctx.scale(ratio, ratio);

  const pieces = Array.from({ length: PIECES }, () => ({
    x: width / 2 + (Math.random() - 0.5) * width * 0.3,
    y: height * 0.35,
    vx: (Math.random() - 0.5) * 1.1,
    vy: -0.4 - Math.random() * 0.7,
    size: 6 + Math.random() * 6,
    spin: Math.random() * Math.PI,
    turn: (Math.random() - 0.5) * 0.02,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  const begin = performance.now();

  let previous = begin;

  function frame(now) {
    const dt = now - previous;
    const elapsed = now - begin;

    previous = now;
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, elapsed - DURATION * 0.6) / (DURATION * 0.4));

    for (const piece of pieces) {
      piece.vy += GRAVITY * dt;
      piece.x += piece.vx * dt;
      piece.y += piece.vy * dt;
      piece.spin += piece.turn * dt;

      ctx.save();
      ctx.translate(piece.x, piece.y);
      ctx.rotate(piece.spin);
      ctx.fillStyle = piece.color;
      ctx.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
      ctx.restore();
    }

    if (elapsed < DURATION) {
      requestAnimationFrame(frame);
      return;
    }

    canvas.remove();
  }

  requestAnimationFrame(frame);
}
