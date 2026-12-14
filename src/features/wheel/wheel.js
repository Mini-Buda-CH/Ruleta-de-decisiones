const TONES = 6;
const FULL_TURN = Math.PI * 2;

// Tono de 1 a 6 sin repetir color junto a la primera porción
export function sliceTone(index, count) {
  const tone = (index % TONES) + 1;
  const isLast = index === count - 1;

  if (isLast && count > 1 && tone === 1) {
    return 3;
  }

  return tone;
}

function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function readColors() {
  const tones = [];

  for (let tone = 1; tone <= TONES; tone += 1) {
    tones[tone] = {
      fill: cssVar(`--slice-${tone}`),
      ink: cssVar(`--slice-${tone}-ink`),
    };
  }

  return {
    tones,
    page: cssVar('--surface-page'),
    rim: cssVar('--surface-panel'),
    light: cssVar('--color-fog'),
    pointer: cssVar('--color-snow'),
  };
}

// Corta el texto con puntos suspensivos si no cabe
function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) {
    return text;
  }

  let end = text.length;

  while (end > 1 && ctx.measureText(`${text.slice(0, end)}…`).width > maxWidth) {
    end -= 1;
  }

  return `${text.slice(0, end)}…`;
}

// Ruleta dibujada en canvas, se adapta al tamaño de su contenedor
export function createWheel(canvas) {
  const ctx = canvas.getContext('2d');
  const colors = readColors();
  const logo = new Image();

  let size = 0;
  let options = [];
  let rotation = 0;

  function draw() {
    if (!size || options.length === 0) {
      return;
    }

    const ratio = window.devicePixelRatio || 1;
    const center = size / 2;
    const rimWidth = Math.max(10, size * 0.035);
    const radius = center - rimWidth - size * 0.02;
    const hub = radius * 0.16;
    const count = options.length;
    const slice = FULL_TURN / count;
    const fontSize = Math.max(10, Math.min(26, slice * radius * 0.42, radius * 0.11));

    // El texto empieza donde la porción ya es más ancha que la letra
    const textStart = Math.max(hub + fontSize * 0.7, (fontSize * 1.15) / slice);
    const textWidth = radius - fontSize * 0.7 - textStart;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, size, size);

    // Aro exterior con luces
    ctx.beginPath();
    ctx.arc(center, center, radius + rimWidth, 0, FULL_TURN);
    ctx.fillStyle = colors.rim;
    ctx.fill();

    const lights = 24;

    for (let i = 0; i < lights; i += 1) {
      const angle = (i / lights) * FULL_TURN;
      const x = center + Math.cos(angle) * (radius + rimWidth / 2);
      const y = center + Math.sin(angle) * (radius + rimWidth / 2);

      ctx.beginPath();
      ctx.arc(x, y, rimWidth * 0.16, 0, FULL_TURN);
      ctx.fillStyle = colors.light;
      ctx.globalAlpha = i % 2 === 0 ? 0.9 : 0.35;
      ctx.fill();
    }

    ctx.globalAlpha = 1;

    // Porciones
    ctx.font = `800 ${fontSize}px Nunito, system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';

    for (let i = 0; i < count; i += 1) {
      const tone = colors.tones[sliceTone(i, count)];
      const start = -Math.PI / 2 + rotation + i * slice;

      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, start, start + slice);
      ctx.closePath();
      ctx.fillStyle = tone.fill;
      ctx.fill();
      ctx.lineWidth = count > 30 ? 1 : 2;
      ctx.strokeStyle = colors.page;
      ctx.stroke();

      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(start + slice / 2);
      ctx.fillStyle = tone.ink;
      ctx.fillText(fitText(ctx, options[i], textWidth), radius - fontSize * 0.7, 0);
      ctx.restore();
    }

    // Centro con el logo
    ctx.beginPath();
    ctx.arc(center, center, hub, 0, FULL_TURN);
    ctx.fillStyle = colors.page;
    ctx.fill();
    ctx.lineWidth = Math.max(3, hub * 0.12);
    ctx.strokeStyle = colors.pointer;
    ctx.stroke();

    if (logo.complete && logo.naturalWidth) {
      const side = hub * 1.05;

      ctx.drawImage(logo, center - side / 2, center - side / 2, side, side);
    }

    // Puntero arriba
    const tip = center - radius + rimWidth * 0.9;
    const half = Math.max(12, size * 0.035);
    const top = center - radius - rimWidth - size * 0.012;

    ctx.beginPath();
    ctx.moveTo(center, tip);
    ctx.lineTo(center - half, top);
    ctx.lineTo(center + half, top);
    ctx.closePath();
    ctx.fillStyle = colors.pointer;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = colors.page;
    ctx.stroke();
  }

  function resize() {
    const box = canvas.parentElement.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;

    size = Math.floor(Math.min(box.width, box.height));
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    canvas.width = Math.round(size * ratio);
    canvas.height = Math.round(size * ratio);
    draw();
  }

  new ResizeObserver(resize).observe(canvas.parentElement);
  logo.addEventListener('load', draw);
  logo.src = 'assets/logo.png';

  return {
    setOptions(next) {
      options = next;
      draw();
    },

    setRotation(next) {
      rotation = next;
      draw();
    },
  };
}
