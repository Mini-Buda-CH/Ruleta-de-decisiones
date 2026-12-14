import { DEFAULT_OPTIONS, cleanOptions } from '../spin/spin.js';

const KEY = 'ruleta-decisiones';

export function defaultConfig() {
  return {
    options: [...DEFAULT_OPTIONS],
    elimination: false,
    sound: true,
  };
}

// Acepta solo valores válidos del guardado
export function cleanConfig(raw) {
  const base = defaultConfig();

  if (!raw || typeof raw !== 'object') {
    return base;
  }

  return {
    options: cleanOptions(raw.options),
    elimination: raw.elimination === true,
    sound: raw.sound !== false,
  };
}

// Errores: si el navegador bloquea el guardado se usa la configuración base
export function loadConfig() {
  try {
    return cleanConfig(JSON.parse(localStorage.getItem(KEY)));
  } catch {
    return defaultConfig();
  }
}

export function saveConfig(config) {
  try {
    localStorage.setItem(KEY, JSON.stringify(config));
  } catch {
    // Sin guardado la app sigue funcionando
  }
}

export function clearConfig() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Sin guardado no hay nada que borrar
  }
}
