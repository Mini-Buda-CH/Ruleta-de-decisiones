import {
  MIN_OPTIONS,
  easeOut,
  indexAt,
  randomIndex,
  targetRotation,
} from './features/spin/spin.js';
import { listenShake } from './features/spin/shake.js';
import { createWheel, sliceTone } from './features/wheel/wheel.js';
import { createOptions } from './features/options/options.js';
import {
  clearConfig,
  defaultConfig,
  loadConfig,
  saveConfig,
} from './features/options/storage.js';
import { createResult } from './features/result/result.js';
import { createSound } from './features/effects/sound.js';
import { celebrate } from './features/effects/confetti.js';

const FULL_TURN = Math.PI * 2;
const SPIN_TIME = 5200;
const CALM_SPIN_TIME = 1400;

const canvas = document.getElementById('wheel');
const spinButton = document.getElementById('spinBtn');
const soundButton = document.getElementById('soundBtn');
const status = document.getElementById('status');
const modeTag = document.getElementById('modeTag');
const settingsDialog = document.getElementById('settings');
const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let config = loadConfig();
let rotation = 0;
let spinning = false;
let lastWinner = -1;

// Espera la fuente para que el texto de las porciones salga con Nunito
try {
  await document.fonts.load('800 20px Nunito');
} catch {
  // Sin la fuente se usa la del sistema
}

const wheel = createWheel(canvas);
const sound = createSound();
const result = createResult();

function describe() {
  // Texto de la ruleta para lectores de pantalla
  canvas.setAttribute('aria-label', `Ruleta con ${config.options.length} opciones: ${config.options.join(', ')}`);
  modeTag.hidden = !config.elimination;
}

function applyConfig(next) {
  config = next;
  wheel.setOptions(config.options);
  sound.setEnabled(config.sound);
  soundButton.setAttribute('aria-pressed', String(config.sound));
  describe();
}

const options = createOptions({
  initial: config,
  defaults: defaultConfig,

  onChange(next) {
    applyConfig(next);
    saveConfig(next);
  },

  onReset(next) {
    applyConfig(next);
    clearConfig();
  },
});

function setEnabled(enabled) {
  spinButton.disabled = !enabled;
  options.setEnabled(enabled);
}

function animate(from, to, duration, onFrame) {
  return new Promise((resolve) => {
    const begin = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - begin) / duration);

      onFrame(from + (to - from) * easeOut(t));

      if (t < 1) {
        requestAnimationFrame(frame);
        return;
      }

      resolve();
    }

    requestAnimationFrame(frame);
  });
}

async function spin() {
  const count = config.options.length;

  if (spinning || count < MIN_OPTIONS || settingsDialog.open || result.dialog.open) {
    return;
  }

  spinning = true;
  setEnabled(false);
  sound.unlock();

  // Textos de estado
  status.textContent = 'Girando…';

  const winner = randomIndex(count);
  const calm = calmMotion.matches;
  const end = targetRotation(rotation, winner, count, { turns: calm ? 1 : 6 });

  let shown = indexAt(rotation, count);

  await animate(rotation, end, calm ? CALM_SPIN_TIME : SPIN_TIME, (angle) => {
    wheel.setRotation(angle);

    const now = indexAt(angle, count);

    if (now !== shown) {
      shown = now;
      sound.tick();
    }
  });

  rotation = end % FULL_TURN;
  lastWinner = winner;
  status.textContent = `Salió: ${config.options[winner]}`;
  spinning = false;
  setEnabled(true);
  sound.win();

  result.show({
    text: config.options[winner],
    tone: sliceTone(winner, count),
    canRemove: count > MIN_OPTIONS,
    elimination: config.elimination,
  });

  celebrate();
}

function removeOption(index) {
  if (index < 0 || config.options.length <= MIN_OPTIONS) {
    return;
  }

  const next = {
    ...config,
    options: config.options.filter((_, i) => i !== index),
  };

  lastWinner = -1;
  applyConfig(next);
  saveConfig(next);
  options.update(next);
  status.textContent = `Se quitó una opción. Quedan ${next.options.length}.`;
}

// Al cerrar la ventana del ganador se quita o se vuelve a girar
result.dialog.addEventListener('close', () => {
  const action = result.dialog.returnValue;

  if (action === 'remove' || config.elimination) {
    removeOption(lastWinner);
  }

  if (action === 'again') {
    spin();
  }
});

function toggleSound() {
  const next = {
    ...config,
    sound: !config.sound,
  };

  applyConfig(next);
  saveConfig(next);
  options.update(next);
}

// Gira con la barra espaciadora fuera de los paneles y controles
function onKey(event) {
  if (event.code !== 'Space' || event.repeat) {
    return;
  }

  if (settingsDialog.open || result.dialog.open) {
    return;
  }

  if (event.target.closest('button, input, label, a')) {
    return;
  }

  event.preventDefault();
  spin();
}

spinButton.addEventListener('click', spin);
canvas.addEventListener('click', spin);
soundButton.addEventListener('click', toggleSound);
document.addEventListener('keydown', onKey);
listenShake(spin, spinButton);
applyConfig(config);
