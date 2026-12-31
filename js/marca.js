/* Para Traders: lo que la marca agrega a las 11 herramientas. No toca su lógica, sus cuentas ni sus claves. */
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  // el título de la pestaña y los botones de idioma siguen el idioma de la herramienta
  const pon = () => { const h = $('.tool-header h1'); if (h) document.title = h.textContent.trim() + " | Para Traders"; $$('.lang-btn').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('active'))); };

  // Teclado y lector de pantalla: lo que se elige con el dedo también se elige con Tab y Espacio. Aquí solo van nombre y estado;
  // al elegir se hace el mismo toque de siempre, así la herramienta responde igual.
  const EN = () => document.documentElement.lang === 'en', marcado = (e, c = 'selected') => e.classList.contains(c), texto = (e, s) => $(s, e)?.textContent.trim();
  const PARTES = [ // qué, papel, [estado, valor], nombre
    ['.state-card', 'checkbox', e => ['aria-checked', marcado(e)]],
    ['.gesture-card', 'button', e => ['aria-pressed', marcado(e)]],
    ['.chip-group .chip', 'button', e => ['aria-pressed', marcado(e)]],
    ['.star-rating .star', 'button', e => ['aria-pressed', marcado(e, 'active')], e => e.dataset.star + (EN() ? ' of 5' : ' de 5')],
    ['.commitment-check', 'checkbox', e => ['aria-checked', marcado(e.closest('.commitment-item'), 'checked')], e => texto(e.closest('.commitment-item'), '.commitment-text').replace(/\s+/g, ' ')],
    ['.fear-checkbox', 'checkbox', e => ['aria-checked', marcado(e.closest('.fear-card'))], e => texto(e.closest('.fear-card'), '.fear-name')],
    ['.timeline-entry', 'button'],
    ['.category-header', 'button', e => ['aria-expanded', marcado(e.parentElement, 'open')]],
    ['#form-toggle', 'button', () => ['aria-expanded', !marcado($('#entry-form'), 'collapsed')]],
    ['#history-toggle', 'button', () => ['aria-expanded', !marcado($('#history-section'), 'collapsed')]],
  ];
  const da = (e, a, v) => { if (e && v != null && e.getAttribute(a) !== String(v)) e.setAttribute(a, v); };
  function nombra() {
    for (const [s, papel, estado, nombre] of PARTES) $$(s).forEach(e => { da(e, 'role', papel); da(e, 'tabindex', 0); if (estado) da(e, ...estado(e)); if (nombre) da(e, 'aria-label', nombre(e)); });
    $$('.chip-group,.star-rating,.radio-group,.scale-buttons').forEach(e => { const q = e.closest('.form-group,.question-card')?.querySelector('.form-label,.question-text,h3'); if (q) { da(e, 'role', 'group'); da(e, 'aria-label', q.textContent.trim()); } });
    // casillas, barras y campos que tenían su nombre al lado, pero sin unir
    $$('.toggle-switch input').forEach(e => da(e, 'aria-label', texto(e.closest('.toggle-row,.check-item,.form-group'), '.toggle-label,.check-text')));
    $$('main :is(input:not([type=range],[type=radio],[type=checkbox]),select,textarea)').forEach(e => { if (!e.labels?.length) da(e, 'aria-label', texto(e.closest('.field-group,.form-group,.extra-field') || e.parentElement, 'label') || texto(e.closest('.commitment-item,.step-card'), '.commitment-text,h2,h3')?.replace(/\s+/g, ' ')); });
    da($('#toast'), 'role', 'status'); // "guardado" también se oye
    let nivel = 1; $$('main :is(h1,h2,h3,h4)').forEach(e => { if (!e.checkVisibility()) return; const v = Math.min(+e.tagName[1], nivel + 1); da(e, 'aria-level', v); nivel = v; }); // títulos sin saltos de nivel
    $$('input[type=range]').forEach(e => { const q = e.closest('.fear-card') ? texto(e.closest('.fear-card'), '.fear-name') + ', ' + texto(e.closest('.fear-card'), '.intensity-label').toLowerCase() : texto(e.closest('.metric-slider-group,.mood-row,.form-group'), '.metric-slider-label,.form-label,label'); da(e, 'aria-label', q); });
    $$('.history-item-delete').forEach(e => da(e, 'aria-label', (EN() ? 'Delete ' : 'Borrar ') + (texto(e.closest('.history-item'), '.history-item-week') || '')));
    ventana();
  }
  document.addEventListener('keydown', e => {
    const x = e.target; if ((e.key !== ' ' && e.key !== 'Enter') || !['button', 'checkbox'].includes(x.getAttribute?.('role')) || /^(BUTTON|INPUT|A)$/.test(x.tagName)) return;
    e.preventDefault(); if (e.repeat) return; const p = x.parentElement, i = [...p.children].indexOf(x); x.click(); nombra(); if (!x.isConnected) p.children[i]?.focus({ preventScroll: true }); // algunas listas se dibujan de nuevo al elegir
  });

  // aviso de "borrar todo" del Tracker: entra el foco, Escape cancela y el foco vuelve a su botón
  let abierta = false;
  function ventana() {
    const v = $('#confirm-overlay'); if (!v) return; const c = $('.confirm-box', v), h = $('h3', v); da(c, 'role', 'alertdialog'); da(c, 'aria-modal', true); if (h) da(c, 'aria-label', h.textContent.trim());
    const ya = marcado(v, 'visible'); if (ya === abierta) return; abierta = ya; ya ? $('#btn-cancel-clear').focus() : $('#btn-clear')?.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', e => { if (!abierta) return; const b = $$('#confirm-overlay button'); if (e.key === 'Escape') b[0].click(); if (e.key === 'Tab') { e.preventDefault(); b[(b.indexOf(document.activeElement) + 1) % b.length].focus(); } });

  // con menos movimiento pedido, los saltos de la página tampoco se deslizan
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { const v = Element.prototype.scrollIntoView, s = window.scrollTo; Element.prototype.scrollIntoView = function (o) { return v.call(this, typeof o === 'object' ? { ...o, behavior: 'auto' } : o); }; window.scrollTo = (a, b) => typeof a === 'object' ? s.call(window, { ...a, behavior: 'auto' }) : s.call(window, a, b); }

  new MutationObserver(() => setTimeout(() => { pon(); nombra(); })).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  addEventListener('DOMContentLoaded', () => { pon(); nombra(); let pide = 0; new MutationObserver(() => { pide ||= setTimeout(() => { pide = 0; nombra(); }); }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); });
})();
