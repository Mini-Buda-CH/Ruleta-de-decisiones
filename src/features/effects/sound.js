const GAP = 30;

// Clic corto en cada porción, generado sin archivos de audio
export function createSound() {
  let context = null;
  let last = 0;
  let enabled = true;

  // Errores: si el navegador no tiene audio la ruleta gira en silencio
  function unlock() {
    if (!enabled) {
      return;
    }

    try {
      context ??= new AudioContext();
      context.resume();
    } catch {
      context = null;
    }
  }

  function tick() {
    const now = performance.now();

    if (!enabled || !context || now - last < GAP) {
      return;
    }

    last = now;

    const start = context.currentTime;
    const osc = context.createOscillator();
    const gain = context.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1400, start);
    osc.frequency.exponentialRampToValueAtTime(700, start + 0.04);
    gain.gain.setValueAtTime(0.12, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.05);
    osc.connect(gain);
    gain.connect(context.destination);
    osc.start(start);
    osc.stop(start + 0.06);
  }

  function win() {
    if (!enabled || !context) {
      return;
    }

    const start = context.currentTime;
    const notes = [523, 659, 784];

    notes.forEach((frequency, i) => {
      const osc = context.createOscillator();
      const gain = context.createGain();
      const at = start + i * 0.09;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, at);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.15, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.35);
      osc.connect(gain);
      gain.connect(context.destination);
      osc.start(at);
      osc.stop(at + 0.4);
    });
  }

  return {
    unlock,
    tick,
    win,

    setEnabled(next) {
      enabled = next;
    },
  };
}
