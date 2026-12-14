import { MAX_LENGTH, MAX_OPTIONS, MIN_OPTIONS } from '../spin/spin.js';
import { sliceTone } from '../wheel/wheel.js';

function clip(text) {
  return text.trim().slice(0, MAX_LENGTH);
}

// Panel lateral para escribir las opciones y elegir el modo
export function createOptions({ initial, onChange, onReset, defaults }) {
  const dialog = document.getElementById('settings');
  const list = document.getElementById('optionList');
  const count = document.getElementById('optionCount');
  const addForm = document.getElementById('addForm');
  const addInput = document.getElementById('newOption');
  const addButton = document.getElementById('addBtn');
  const elimination = document.getElementById('eliminationToggle');
  const resetButton = document.getElementById('resetBtn');
  const openButton = document.getElementById('logoBtn');

  let config = structuredClone(initial);

  function emit() {
    onChange(structuredClone(config));
  }

  function updateCount() {
    const total = config.options.length;
    const full = total >= MAX_OPTIONS;

    addInput.disabled = full;
    addButton.disabled = full;

    // Textos del contador
    count.textContent = full
      ? `Llegaste al máximo de ${MAX_OPTIONS} opciones.`
      : `${total} de ${MAX_OPTIONS} opciones`;
  }

  function render(focusIndex = -1) {
    const total = config.options.length;

    list.replaceChildren();

    config.options.forEach((text, index) => {
      const item = document.createElement('li');
      const swatch = document.createElement('span');
      const input = document.createElement('input');
      const remove = document.createElement('button');

      item.style.setProperty('--tone', `var(--slice-${sliceTone(index, total)})`);
      swatch.className = 'swatch';
      swatch.setAttribute('aria-hidden', 'true');
      input.className = 'option-input';
      input.type = 'text';
      input.value = text;
      input.maxLength = MAX_LENGTH;
      input.setAttribute('aria-label', `Opción ${index + 1}`);
      remove.type = 'button';
      remove.className = 'remove';
      remove.textContent = '×';
      remove.disabled = total <= MIN_OPTIONS;
      remove.setAttribute('aria-label', `Quitar ${text}`);

      // Errores: un texto vacío regresa al valor anterior
      input.addEventListener('change', () => {
        const next = clip(input.value);

        if (!next) {
          input.value = config.options[index];
          return;
        }

        input.value = next;
        config.options[index] = next;
        remove.setAttribute('aria-label', `Quitar ${next}`);
        emit();
      });

      remove.addEventListener('click', () => {
        if (config.options.length <= MIN_OPTIONS) {
          return;
        }

        config.options.splice(index, 1);
        render(Math.min(index, config.options.length - 1));
        emit();
      });

      item.append(swatch, input, remove);
      list.appendChild(item);
    });

    if (focusIndex >= 0) {
      list.children[focusIndex]?.querySelector('.option-input')?.focus();
    }

    elimination.checked = config.elimination;
    updateCount();
  }

  function addTexts(texts) {
    const room = MAX_OPTIONS - config.options.length;
    const clean = texts.map(clip).filter(Boolean).slice(0, room);

    if (clean.length === 0) {
      return;
    }

    config.options.push(...clean);
    render();
    list.lastElementChild?.scrollIntoView({ block: 'nearest' });
    emit();
  }

  addForm.addEventListener('submit', (event) => {
    event.preventDefault();
    addTexts([addInput.value]);
    addInput.value = '';
    addInput.focus();
  });

  // Pegar una lista agrega una opción por renglón
  addInput.addEventListener('paste', (event) => {
    const text = event.clipboardData?.getData('text') ?? '';
    const lines = text.split(/\r?\n/);

    if (lines.length < 2) {
      return;
    }

    event.preventDefault();
    addTexts(lines);
  });

  elimination.addEventListener('change', () => {
    config.elimination = elimination.checked;
    emit();
  });

  resetButton.addEventListener('click', () => {
    config = {
      ...defaults(),
      sound: config.sound,
    };

    render();
    onReset(structuredClone(config));
  });

  openButton.addEventListener('click', () => dialog.showModal());

  // Cierra al tocar fuera del panel
  dialog.addEventListener('click', (event) => {
    const box = dialog.getBoundingClientRect();
    const outside =
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom;

    if (outside) {
      dialog.close();
    }
  });

  render();

  return {
    setEnabled(enabled) {
      openButton.disabled = !enabled;
    },

    update(next) {
      config = structuredClone(next);
      render();
    },
  };
}
