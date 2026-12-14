// Ventana con la opción ganadora
export function createResult() {
  const dialog = document.getElementById('winner');
  const name = document.getElementById('winnerName');
  const note = document.getElementById('winnerNote');
  const removeButton = document.getElementById('removeBtn');

  function show({ text, tone, canRemove, elimination }) {
    dialog.style.setProperty('--tone', `var(--slice-${tone})`);
    dialog.style.setProperty('--tone-ink', `var(--slice-${tone}-ink)`);
    name.textContent = text;
    removeButton.hidden = elimination || !canRemove;

    // Textos del modo eliminación
    if (elimination && canRemove) {
      note.textContent = 'Modo eliminación: esta opción sale de la ruleta.';
    } else if (elimination) {
      note.textContent = 'Quedan 2 opciones, ya no se quitan más.';
    } else {
      note.textContent = '';
    }

    note.hidden = note.textContent === '';
    dialog.returnValue = '';
    dialog.showModal();
  }

  // Cierra al tocar fuera de la ventana
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  return {
    show,
    dialog,
  };
}
