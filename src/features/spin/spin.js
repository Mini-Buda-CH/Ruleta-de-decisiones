export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 50;
export const MAX_LENGTH = 40;

export const DEFAULT_OPTIONS = [
  'Opción 1',
  'Opción 2',
  'Opción 3',
  'Opción 4',
  'Opción 5',
  'Opción 6',
];

const FULL_TURN = Math.PI * 2;
const TURNS = 6;

// Recorta textos, quita vacíos y respeta el máximo de opciones
export function cleanOptions(list) {
  if (!Array.isArray(list)) {
    return [...DEFAULT_OPTIONS];
  }

  const clean = list
    .map((text) => String(text ?? '').trim().slice(0, MAX_LENGTH))
    .filter((text) => text.length > 0)
    .slice(0, MAX_OPTIONS);

  if (clean.length < MIN_OPTIONS) {
    return [...DEFAULT_OPTIONS];
  }

  return clean;
}

// Entero sin sesgo entre 0 y max - 1 con el generador seguro del navegador
export function randomIndex(max) {
  const range = 2 ** 32;
  const limit = range - (range % max);
  const buffer = new Uint32Array(1);

  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);

  return buffer[0] % max;
}

// Número entre 0 y 1 con el generador seguro
function randomUnit() {
  const buffer = new Uint32Array(1);

  crypto.getRandomValues(buffer);

  return buffer[0] / 2 ** 32;
}

function normalize(angle) {
  return ((angle % FULL_TURN) + FULL_TURN) % FULL_TURN;
}

// Porción que queda bajo el puntero de arriba
export function indexAt(rotation, count) {
  const slice = FULL_TURN / count;
  const index = Math.floor(normalize(-rotation) / slice);

  return Math.min(index, count - 1);
}

// Giro final para que la porción elegida quede bajo el puntero
export function targetRotation(current, index, count, options = {}) {
  const offset = options.offset ?? 0.15 + randomUnit() * 0.7;
  const turns = options.turns ?? TURNS;
  const slice = FULL_TURN / count;
  const landing = normalize(-(index + offset) * slice);
  const base = current - normalize(current) + landing;

  return base + turns * FULL_TURN;
}

// Frenado suave al final del giro
export function easeOut(t) {
  return 1 - (1 - t) ** 4;
}
