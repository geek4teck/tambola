// The ticket maker page. tambola.js is built from the package by build.js.

(() => {
  const { withSeed, ticketsToHtml } = window.tambola;
  const TICKETS_PER_SHEET = 6;
  const PREVIEW_WIDTH = 800;
  const PREVIEW_HEIGHT = 1130;

  const byId = id => document.getElementById(id);
  const form = byId('form');
  const title = byId('title');
  const count = byId('count');
  const code = byId('code');
  const newCode = () =>
    crypto.getRandomValues(new Uint32Array(1))[0].toString(36).padStart(7, '0');
  const preview = byId('preview');
  const status = byId('status');
  let tickets = [];

  const chosen = name => form.querySelector(`[name="${name}"]:checked`).value;

  const pageHtml = () => ticketsToHtml(tickets, { title: title.value.trim() });

  // The preview has its own buttons next to it, so hide the ones inside
  const showPreview = () => {
    preview.srcdoc = pageHtml().replace(
      '</style>',
      '.toolbar { display: none; }</style>'
    );
  };

  const makeTickets = () => {
    if (!form.reportValidity()) return;

    if (!code.value.trim()) code.value = newCode();
    const game = withSeed(code.value.trim());
    const wanted = Number(count.value);
    const options = { columns: chosen('columns') };
    tickets =
      chosen('kind') === 'strips'
        ? Array.from({ length: Math.ceil(wanted / TICKETS_PER_SHEET) }, () =>
            game.generateStrip(options)
          ).flat()
        : Array.from({ length: wanted }, () => game.generateTicket(options));

    const sheets = Math.ceil(tickets.length / TICKETS_PER_SHEET);
    status.textContent = `${tickets.length} ${tickets.length === 1 ? 'ticket' : 'tickets'} on ${sheets} ${sheets === 1 ? 'sheet' : 'sheets'} of paper`;
    showPreview();
  };

  const fitPreview = () => {
    const box = byId('frame-box');
    const scale = Math.min(1, box.clientWidth / PREVIEW_WIDTH);
    preview.style.transform = `scale(${scale})`;
    box.style.height = `${PREVIEW_HEIGHT * scale + 2}px`;
  };

  form.addEventListener('submit', event => {
    event.preventDefault();
    code.value = newCode();
    makeTickets();
  });
  form.addEventListener('change', event => {
    if (event.target !== title) makeTickets();
  });
  code.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      makeTickets();
    }
  });
  // A new name keeps the same numbers
  title.addEventListener('input', showPreview);

  byId('print').addEventListener('click', () => {
    if (!form.reportValidity()) return;
    preview.contentWindow.focus();
    preview.contentWindow.print();
  });

  byId('save').addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob([pageHtml()], { type: 'text/html' })
    );
    link.download = 'tambola-tickets.html';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });

  window.addEventListener('resize', fitPreview);
  fitPreview();
  makeTickets();
})();
