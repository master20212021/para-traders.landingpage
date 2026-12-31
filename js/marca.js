/* P'Traders: el título de la pestaña sigue el idioma de la herramienta. No toca su lógica. */
(() => { const pon = () => { const h = document.querySelector('.tool-header h1'); if (h) document.title = h.textContent.trim() + " | P'Traders"; document.querySelectorAll('.lang-btn').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('active'))); };
  new MutationObserver(() => setTimeout(pon)).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); addEventListener('DOMContentLoaded', pon); })();
