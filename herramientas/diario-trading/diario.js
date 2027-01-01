/* Para Traders, Diario de Trading. Sin librerías y sin enviar nada: todo queda en este navegador. */
(() => {
'use strict';
const CLAVE = 'pt_diario_trading_v1', DANADO = 'pt_diario_trading_v1_danado', FORMATO = 'paratrades-diario-de-trading';
const $ = s => document.querySelector(s), pantalla = $('#pantalla');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- textos del material del curso ---------- */
const EMOCIONES = ['Calma', 'Confianza', 'Ansiedad', 'Miedo', 'Euforia', 'Frustración', 'Rabia', 'Neutral'];
const LISTA = [
  ['Yo', ['Estoy en calma: sin rabia, miedo ni prisa.', 'No estoy tratando de recuperar una pérdida.', 'Puedo explicar esta entrada en una oración.']],
  ['La entrada', ['Hay una zona clara de soporte o resistencia.', 'El mercado está en tendencia.', 'Una vela confirma mi idea.', 'Mi plan lo permite hoy.']],
  ['El riesgo', ['Sé dónde va mi stop y lo pongo al entrar.', 'Uso el tamaño que dice mi plan. No lo subí.', 'No he llegado a mi límite del día.', 'Acepto perder esta operación sin romper mis reglas.']]
];
const CASILLAS = LISTA.flatMap(([, l]) => l.map(t => ({ t })));
const DESDE = [0, 3, 7, 11];
/* respuestas del borrador: verdadero solo donde se tocó "Se cumple" */
const cumplidas = b => CASILLAS.map((_, i) => b?.datos?.r?.[i] === true);
const bloqueListo = (b, n) => cumplidas(b).slice(DESDE[n], DESDE[n + 1]).every(Boolean);
const hastaBloque = b => { let n = 0; while (n < LISTA.length && bloqueListo(b, n)) n++; return n; };
const CASOS = { razones: 'Busqué razones después de entrar', aferre: 'Me aferré a una pérdida', lote: 'Subí el lote sin razón', bonita: 'Entré por una vela bonita', invencible: 'Me sentí invencible' };
const RUTINA = { respire: 'Respiré 3 minutos', lei: 'Leí mi plan', noticias: 'Revisé las noticias económicas del día' };
const REAL = { plan: '¿Tengo mi plan escrito, leído y respetado?', reaccion: '¿Puedo operar sin reaccionar a lo que siento?', perder: '¿Acepto perder sin romper mis reglas?' };
const PIE = '<p class="pie"><b>paratrades.com</b> Material educativo. No da señales. Operar tiene riesgo de pérdida.</p>';

/* ---------- fechas y números ---------- */
const dos = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const hoy = () => iso(new Date()), ahora = () => { const d = new Date(); return `${dos(d.getHours())}:${dos(d.getMinutes())}`; };
const masDias = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
const lunesDe = s => masDias(s, -((deIso(s).getDay() + 6) % 7));
const mayus = s => s[0].toUpperCase() + s.slice(1), minus = s => s[0].toLowerCase() + s.slice(1);
const fecha = s => mayus(deIso(s).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', ''));
const corta = s => deIso(s).toLocaleDateString('es', { day: 'numeric', month: 'long' });
const num = v => { let s = String(v ?? '').replace(/[$\s]/g, ''); s = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.'); return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN; };
/* dinero escrito a mano. Con punto o coma y tres cifras detrás se entiende como miles y "duda" pide confirmarlo */
function monto(v) {
  const s = String(v ?? '').replace(/[$\s]/g, '');
  if (/^\d+([.,]\d{1,2})?$/.test(s)) return { n: Number(s.replace(',', '.')), duda: false };
  if (/^[1-9]\d{0,2}([.,])\d{3}(\1\d{3})*((?!\1)[.,]\d{1,2})?$/.test(s)) { const m = s.match(/[.,](\d{1,2})$/); return { n: Number((m ? s.slice(0, m.index) : s).replace(/[.,]/g, '') + (m ? '.' + m[1] : '')), duda: true }; }
  return { n: NaN, duda: false };
}
const plata = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
const conMiles = v => /^\d{1,3}([.,]\d{3})+$/.test(String(v ?? '').trim());
const dinero = n => (n < 0 ? '−' : n > 0 ? '+' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- guardado ---------- */
const vacio = () => ({ version: 1, limites: null, dias: [], semanas: {}, real: {}, borrador: null, calma: false });
const texto = (v, n = 600) => typeof v === 'string' ? v.slice(0, n) : typeof v === 'number' ? String(v) : '';
const siNo = v => v === true ? true : v === false ? false : null;
const esFecha = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(deIso(v)) && iso(deIso(v)) === v;
/* todo lo que entra (lo guardado o una copia) pasa por aquí: solo quedan campos conocidos */
function limpia(x) {
  const s = vacio(), lista = v => Array.isArray(v) ? v : [], o = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  if (x.limites) { s.limites = {}; for (const k of ['riesgo', 'seguidas', 'dinero', 'desde', 'hasta', 'senales', 'impulso', 'fecha']) s.limites[k] = texto(x.limites[k]); if (!esFecha(s.limites.fecha)) s.limites.fecha = hoy(); }
  const vistas = new Set();
  s.dias = lista(x.dias).map(o).filter(d => esFecha(d.fecha) && !vistas.has(d.fecha) && vistas.add(d.fecha)).map(d => ({
    id: texto(d.id, 40).replace(/\W/g, '') || nuevoId(), fecha: d.fecha, cuenta: d.cuenta === 'Real' ? 'Real' : 'Demo', rutina: lista(d.rutina).filter(k => k in RUTINA),
    emocional: Math.min(10, Math.max(1, Math.round(Number(d.emocional)) || 1)), opero: d.opero === true, porque: texto(d.porque), cerrado: d.cerrado === true,
    limite: siNo(d.limite), casos: lista(d.casos).filter(k => k in CASOS), termino: texto(d.termino), mejora: texto(d.mejora), graficos: d.graficos === true,
    ops: lista(d.ops).map(o).map(p => ({ id: texto(p.id, 40).replace(/\W/g, '') || nuevoId(), hora: texto(p.hora, 5), mercado: texto(p.mercado, 40), lado: p.lado === 'Venta' ? 'Venta' : 'Compra', porque: texto(p.porque), entrada: texto(p.entrada, 20), stop: texto(p.stop, 20), tp: texto(p.tp, 20), tamano: texto(p.tamano, 20), tam: ['El de siempre', 'Menor', 'Mayor'].includes(p.tam) ? p.tam : '',
      antes: EMOCIONES.includes(p.antes) ? p.antes : '', durante: EMOCIONES.includes(p.durante) ? p.durante : '', despues: EMOCIONES.includes(p.despues) ? p.despues : '', plan: siNo(p.plan), alejo: siNo(p.alejo), bien: texto(p.bien), mejoraria: texto(p.mejoraria), resultado: Number.isFinite(p.resultado) ? p.resultado : null, cerrada: p.cerrada === true && Number.isFinite(p.resultado), fin: Number(p.fin) || 0, sinLista: p.sinLista === true })),
    pases: lista(d.pases).map(o).map(p => ({ id: texto(p.id, 40).replace(/\W/g, '') || nuevoId(), hora: texto(p.hora, 5), falta: Number.isInteger(p.falta) && CASILLAS[p.falta] ? p.falta : null, porque: texto(p.porque) }))
  })).sort((a, b) => a.fecha < b.fecha ? -1 : 1);
  for (const [k, v] of Object.entries(o(x.semanas))) if (/^\d{4}-\d\d-\d\d(Demo|Real)$/.test(k)) s.semanas[k] = { cambio: texto(o(v).cambio), limite: siNo(o(v).limite) };
  for (const k in REAL) s.real[k] = o(x.real)[k] === true;
  s.calma = x.calma === true;
  const b = x.borrador; if (b && FLUJOS[b.flujo] && b.datos && typeof b.datos === 'object') s.borrador = { flujo: b.flujo, datos: b.datos, tope: Math.min(FLUJOS[b.flujo].pasos.length - 1, Math.max(0, Math.round(Number(b.tope)) || 0)), diaId: texto(b.diaId, 40), opId: texto(b.opId, 40), paseId: texto(b.paseId, 40), fecha: texto(b.fecha, 10) };
  return s;
}
let S = vacio();
function carga() {
  let bruto = null;
  try { bruto = localStorage.getItem(CLAVE); } catch { avisa('Este navegador no deja guardar. Lo que escribas se pierde al salir. Prueba fuera del modo privado.'); return; }
  if (!bruto) { S = vacio(); return; }
  try { S = limpia(JSON.parse(bruto)); } catch { try { localStorage.setItem(DANADO, bruto); } catch {} S = vacio(); avisa('No pudimos leer lo guardado. Dejamos aparte lo que había. Si tienes una copia, recupérala en Más.'); }
}
function guarda() {
  try { localStorage.setItem(CLAVE, JSON.stringify(S)); return true; } catch { avisa('No se pudo guardar el último cambio. Descarga una copia en Más y libera espacio en el dispositivo.'); return false; }
}
function avisa(t) { const a = $('#aviso'); a.textContent = t; a.hidden = !t; }
function di(t) { const v = $('#voz'); v.textContent = ''; setTimeout(() => { v.textContent = t; }, 60); }

/* ---------- cuentas ---------- */
const diaDeHoy = () => S.dias.find(d => d.fecha === hoy());
const diaPorId = id => S.dias.find(d => d.id === id);
const cerradas = d => d.ops.filter(o => o.cerrada).sort((a, b) => a.fin - b.fin);
/* una vez tocado el límite, el día sigue en límite aunque después se gane */
function estadoLimite(d, L = S.limites) {
  const maxS = parseInt(L?.seguidas, 10) || 0, n = monto(L?.dinero).n, maxD = n > 0 ? n : 0; let racha = 0, total = 0, motivo = '';
  for (const o of cerradas(d)) {
    total = Math.round((total + o.resultado) * 100) / 100; racha = o.resultado < 0 ? racha + 1 : 0;
    if (!motivo && maxS && racha >= maxS) motivo = `Llevas ${cuantos(racha, 'pérdida', 'pérdidas seguidas')}. Tu límite es ${maxS}.`;
    if (!motivo && maxD && total <= -maxD) motivo = `Llevas ${dinero(total)} en el día. Tu límite es $${maxD.toLocaleString('en-US')}.`;
  }
  return { maxS, maxD, racha, total, motivo };
}
function cuentaSemana(dias, lunes, cuenta) {
  const fin = masDias(lunes, 6), ds = dias.filter(d => d.fecha >= lunes && d.fecha <= fin && d.cuenta === cuenta), ops = ds.flatMap(d => d.ops.map(o => ({ ...o, dia: d })));
  const casos = Object.keys(CASOS).map(k => [k, ds.filter(d => d.casos.includes(k)).length]), max = Math.max(0, ...casos.map(c => c[1])), repe = max ? casos.filter(c => c[1] === max).map(c => c[0]) : [];
  const sint = {}; for (const d of ds) if (d.casos.some(k => repe.includes(k))) for (const o of d.ops) if (o.antes) sint[o.antes] = (sint[o.antes] || 0) + 1;
  const ms = Math.max(0, ...Object.values(sint));
  return { ds, ops, casos, repe, sentia: Object.keys(sint).filter(k => sint[k] === ms),
    numeros: [['Operaciones que hice', ops.length], ['Operaciones en las que seguí mi plan', ops.filter(o => o.plan === true).length], ['Veces que alejé el stop', ops.filter(o => o.alejo === true).length], ['Operaciones que dejé pasar', ds.reduce((n, d) => n + d.pases.length, 0)], ['Días que no respeté mi límite', ds.filter(d => d.limite === false).length], ['Días que decidí no operar', ds.filter(d => !d.opero).length]],
    perdedoras: ops.filter(o => o.cerrada && o.resultado < 0 && o.plan === true), ganadoras: ops.filter(o => o.cerrada && o.resultado > 0 && o.plan === false) };
}

/* ---------- piezas de pantalla ---------- */
const trazo = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IC = { atras: trazo('M20 12H5M11 5l-7 7 7 7'), hoy: trazo('M4 5h16v15H4zM4 10h16M8 3v4M16 3v4'), dias: trazo('M4 6h16M4 12h16M4 18h16'), semana: trazo('M5 20v-7M12 20V4M19 20v-11'), mas: trazo('M5 12h.01M12 12h.01M19 12h.01'), sigue: trazo('M9 5l7 7-7 7') };
/* la placa PLAN de la portada (el mismo metal), partida en 11: una fila por bloque, 3 + 4 + 4 */
const PIEZAS = (() => {
  const B = [[[0, 0], [114, 0], [215, 0], [330, 0]], [[0, 46], [45, 41], [82, 47], [110, 42], [165, 48], [220, 43], [248, 49], [290, 42], [330, 46]], [[0, 94], [35, 99], [70, 93], [82, 96], [130, 91], [165, 97], [178, 93], [248, 98], [262, 92], [300, 97], [330, 94]], [[0, 142], [64, 142], [172, 142], [268, 142], [330, 142]]];
  const C = [[[[114, 0], [105, 22], [110, 42]], [[215, 0], [225, 21], [220, 43]]], [[[82, 47], [89, 71], [82, 96]], [[165, 48], [158, 72], [165, 97]], [[248, 49], [255, 72], [248, 98]]], [[[70, 93], [77, 118], [64, 142]], [[178, 93], [169, 117], [172, 142]], [[262, 92], [270, 116], [268, 142]]]];
  return C.flatMap((cortes, r) => { const T = [B[r].slice(0, 1).concat(B[r + 1].slice(0, 1)), ...cortes, [B[r].at(-1), B[r + 1].at(-1)]]; return T.slice(1).map((der, k) => { const izq = T[k], entre = (L, a, b) => L.filter(p => p[0] > a[0] && p[0] < b[0]); return [...izq.slice(0, 1), ...entre(B[r], izq[0], der[0]), ...der, ...entre(B[r + 1], izq.at(-1), der.at(-1)).reverse(), ...izq.slice(1).reverse()].map(p => p.join()).join(' '); }); });
})();
let placas = 0;
/* n: cuántas piezas van puestas, o la lista de cuáles */
function placa(cuales, { nueva = -1, falta = -1, clase = '' } = {}) {
  const puesta = i => Array.isArray(cuales) ? cuales[i] : i < cuales, n = PIEZAS.filter((_, i) => puesta(i)).length, u = 'pl' + (++placas), entera = n === 11, img = '<image href="img/placa.webp" width="330" height="142" preserveAspectRatio="none"/>';
  const def = PIEZAS.map((q, i) => `<clipPath id="${u}c${i}"><polygon points="${q}"/></clipPath>`).join('');
  const p = PIEZAS.map((q, i) => puesta(i) ? `<g class="pieza${i === nueva ? ' nueva' : ''}"><g clip-path="url(#${u}c${i})">${img}</g><polygon class="grieta" points="${q}" clip-path="url(#${u}g)"/></g>` : `<polygon class="hueco${i === falta ? ' falta' : ''}" points="${q}"/>`).join('');
  return `<svg class="plan ${entera ? 'entera' : ''} ${clase}" viewBox="0 0 330 142" ${clase === 'grande' ? 'aria-hidden="true"' : `role="img" aria-label="Placa PLAN, ${n} de 11 piezas"`}><defs><clipPath id="${u}m"><polygon points="10,0 320,0 330,10 330,132 320,142 10,142 0,132 0,10"/></clipPath><clipPath id="${u}g"><polygon points="12,3 318,3 327,12 327,130 318,139 12,139 3,130 3,12"/></clipPath>${def}</defs><g clip-path="url(#${u}m)">${p}${entera ? `<g class="junta">${img}</g><rect class="brillo" x="-90" y="-20" width="60" height="190"/>` : ''}</g></svg>`;
}
const OPC = ' <small>Opcional</small>';
const campo = (k, et, v, { tipo = 'text', ayuda = '', extra = '', op = false } = {}) => `<div class="campo"><label for="c-${k}">${et}${op ? OPC : ''}</label>${ayuda ? `<p class="ayuda" id="a-${k}">${ayuda}</p>` : ''}<input id="c-${k}" name="${k}" type="${tipo}" value="${esc(v)}" autocomplete="off" maxlength="120" ${ayuda ? `aria-describedby="a-${k}"` : ''} ${extra}></div>`;
const area = (k, et, v, op = false) => `<div class="campo"><label for="c-${k}">${et}${op ? OPC : ''}</label><textarea id="c-${k}" name="${k}" rows="3" maxlength="500">${esc(v)}</textarea></div>`;
const opciones = (k, et, L, v, clase = '') => `<fieldset class="grupo ${clase}"><legend>${et}</legend><div>${L.map(o => { const [val, t] = Array.isArray(o) ? o : [o, o]; return `<label class="op"><input type="radio" name="${k}" value="${esc(val)}" ${String(v) === String(val) ? 'checked' : ''}><span>${esc(t)}</span></label>`; }).join('')}</div></fieldset>`;
const masCampos = (t, abierto, h) => `<details class="mas-campos" ${abierto ? 'open' : ''}><summary>${t}${OPC}</summary><div>${h}</div></details>`;
const casillas = (k, et, O, v, clase = '') => `<fieldset class="grupo marcas ${clase}"><legend>${et}</legend><div>${Object.entries(O).map(([val, t]) => `<label class="marca-op"><input type="checkbox" name="${k}" value="${val}" ${(v || []).includes(val) ? 'checked' : ''}><i aria-hidden="true"></i><span>${esc(t)}</span></label>`).join('')}</div></fieldset>`;
const DEC = 'inputmode="decimal"', NS = [['no', 'No'], ['si', 'Sí']];
const aSN = v => v === true ? 'si' : v === false ? 'no' : '', deSN = v => v === 'si' ? true : v === 'no' ? false : null;

/* ---------- recorridos: una decisión por pantalla ---------- */
const MALMONTO = 'Escribe solo la cantidad, sin signo. Ejemplo: 1500 o 35.50.';
const usados = () => [...new Set(S.dias.flatMap(x => x.ops.map(o => o.mercado)).reverse())].filter(Boolean).slice(0, 5);
const FLUJOS = {
  limites: { nombre: 'Mis límites', pasos: [
    { t: 'Arriesgo por operación, como máximo:', h: d => campo('riesgo', 'Dinero o porcentaje', d.riesgo, { extra: 'enterkeyhint="next"' }), ok: d => d.riesgo?.trim() ? '' : ['riesgo', 'Escribe tu máximo por operación, en dinero o en porcentaje.'], montos: ['riesgo'] },
    { t: 'Paro el día si pierdo:', h: d => campo('seguidas', 'Operaciones seguidas', d.seguidas, { extra: 'inputmode="numeric"' }) + campo('dinero', 'O esta cantidad de dinero', d.dinero, { extra: DEC }) + '<p class="ayuda">Con uno de los dos basta. El diario te avisa cuando llegues.</p>', ok: d => { const s = d.seguidas?.trim(), m = d.dinero?.trim(); if (!s && !m) return ['seguidas', 'Escribe al menos uno de los dos límites.']; if (s && !(/^\d{1,2}$/.test(s) && +s > 0)) return ['seguidas', 'Usa un número entero, como 2 o 3.']; if (m && !(monto(m).n > 0)) return ['dinero', MALMONTO]; return ''; }, montos: ['dinero'] },
    { t: 'Opero de…', h: d => `<div class="dos">${campo('desde', 'De', d.desde, { tipo: 'time', op: true })}${campo('hasta', 'A', d.hasta, { tipo: 'time', op: true })}</div>` },
    { t: 'Mis señales para parar', h: d => area('senales', 'Ejemplo: muevo el stop sin razón', d.senales, true) },
    { t: 'Si entro por impulso, lo noto porque:', h: d => area('impulso', 'Lo noto porque', d.impulso, true), boton: 'Guardar mis límites' }],
    fin: b => { const d = b.datos; S.limites = { ...d, fecha: hoy() }; di('Límites guardados'); return '#/hoy'; } },

  dia: { nombre: 'Antes', pasos: [
    { t: '¿Con qué cuenta operas hoy?', toca: [['Demo', 'Demo'], ['Real', 'Real']], k: 'cuenta', h: d => { const m = [...S.dias].reverse().find(x => x.mejora)?.mejora; return m ? `<p class="recuerdo">Tu mejora para hoy, escrita por ti: <b>${esc(m)}</b></p>` : ''; } },
    { t: 'Antes de abrir la plataforma', h: d => casillas('rutina', 'Marca lo que ya hiciste', RUTINA, d.rutina, 'grandes') },
    { t: '¿Qué tan emocional estoy?', h: d => opciones('emocional', '1 = en calma, 10 = muy alterado', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], d.emocional, 'escala') + '<p class="regla" id="regla">Más de 7: hoy no opero.</p>', ok: d => d.emocional ? '' : ['emocional', 'Elige un número del 1 al 10.'] },
    { t: 'Hoy:', h: d => opciones('opero', 'Decide antes de mirar el gráfico', [['no', 'No opero'], ['si', 'Opero']], d.opero, 'par-op') + area('porque', '¿Por qué?', d.porque, true), ok: d => d.opero ? '' : ['opero', 'Elige si hoy operas o no.'], boton: 'Empezar el día' }],
    /* más de 7: no hay decisión que tomar */
    salta: (d, n) => n === 3 && +d.emocional > 7 ? 'fin' : null,
    fin: b => { const d = b.datos, alto = +d.emocional > 7, op = !alto && d.opero === 'si'; if (!diaDeHoy()) S.dias.push({ id: nuevoId(), fecha: hoy(), cuenta: d.cuenta === 'Real' ? 'Real' : 'Demo', rutina: d.rutina || [], emocional: +d.emocional, opero: op, porque: alto ? '' : d.porque || '', cerrado: !op, limite: null, casos: [], termino: '', mejora: '', graficos: false, ops: [], pases: [] }); return '#/hoy'; } },

  lista: { nombre: 'Antes de entrar', pasos: LISTA.map(() => ({})), fin: () => '#/hoy' },

  op: { nombre: 'Operación', pasos: [
    { t: '¿Qué operas?', h: d => { const u = usados(); return campo('mercado', 'Mercado', d.mercado ?? u[0], { extra: 'autocapitalize="characters" autocorrect="off" spellcheck="false"' }) + (u.length > 1 ? `<div class="usados" role="group" aria-label="Mercados que ya usaste">${u.map(m => `<button type="button" data-hace="mercado" data-v="${esc(m)}">${esc(m)}</button>`).join('')}</div>` : '') + opciones('lado', 'Lado', ['Compra', 'Venta'], d.lado, 'par-op') + area('porque', 'Entro porque:', d.porque); }, ok: d => !d.mercado?.trim() ? ['mercado', 'Escribe el mercado. Ejemplo: EUR/USD.'] : !d.lado ? ['lado', 'Elige compra o venta.'] : d.porque?.trim() ? '' : ['porque', 'Escribe la razón antes de entrar.'] },
    { t: 'Antes de entrar', h: d => campo('stop', 'Stop', d.stop, { extra: DEC }) + opciones('antes', '¿Qué siento?', EMOCIONES, d.antes, 'emo') + masCampos('Entrada, take profit y tamaño', d.entrada || d.tp || d.tamano || d.tam, `<p class="ayuda">Si ahora no tienes tiempo, complétalos después con “Corregir la entrada”.</p><div class="dos">${campo('entrada', 'Entrada', d.entrada, { extra: DEC, op: true })}${campo('tp', 'Take profit', d.tp, { extra: DEC, op: true })}</div>${campo('tamano', 'Tamaño', d.tamano, { extra: DEC, op: true })}${opciones('tam', 'Este tamaño es' + OPC, ['El de siempre', 'Menor', 'Mayor'], d.tam, 'tres')}`), ok: d => { if (!d.stop?.trim()) return ['stop', 'Escribe el stop antes de entrar.']; const m = conMiles(d.stop) && conMiles(d.entrada), lee = v => num(m ? String(v).replace(/[.,]/g, '') : v), e = lee(d.entrada), s = lee(d.stop); if (conMiles(d.stop) === conMiles(d.entrada) && e >= 0 && s >= 0 && (d.lado === 'Compra' ? s >= e : s <= e)) return ['stop', `Revisa el stop: en una ${d.lado.toLowerCase()} va por ${d.lado === 'Compra' ? 'debajo' : 'encima'} de la entrada.`]; return d.antes ? '' : ['antes', 'Elige la emoción que más se parece.']; }, boton: 'Guardar la operación' }],
    fin: b => { const d = diaPorId(b.diaId), x = b.datos; if (!d) return '#/hoy'; const y = d.ops.find(o => o.id === b.opId), c = {}; for (const k of ['mercado', 'lado', 'porque', 'entrada', 'stop', 'tp', 'tamano', 'tam', 'antes']) c[k] = (x[k] || '').trim(); if (y) { Object.assign(y, c); return y.cerrada || d.fecha !== hoy() ? '#/dia/' + d.id : '#/hoy'; } d.ops.push({ id: nuevoId(), hora: d.fecha === hoy() ? ahora() : '', ...c, durante: '', despues: '', plan: null, alejo: null, bien: '', mejoraria: '', resultado: null, cerrada: false, fin: 0, sinLista: !!x.sinLista }); di('Operación guardada'); return '#/hoy'; } },

  cierre: { nombre: 'Al cerrar', pasos: [
    { t: 'Primero, tu plan', h: d => opciones('plan', '¿Seguí mi plan?', NS, d.plan, 'par-op') + opciones('alejo', '¿Alejé el stop?', NS, d.alejo, 'par-op') + opciones('signo', 'Resultado en dinero', [['-', 'En pérdida'], ['0', 'En cero'], ['+', 'En ganancia']], d.signo, 'tres') + campo('monto', 'Cuánto', d.monto, { extra: DEC }), ok: d => !d.plan ? ['plan', 'Contesta si seguiste tu plan.'] : !d.alejo ? ['alejo', 'Contesta si alejaste el stop.'] : !d.signo ? ['signo', 'Elige cómo cerró.'] : d.signo !== '0' && !(monto(d.monto).n > 0) ? ['monto', MALMONTO] : '', montos: d => d.signo === '0' ? [] : ['monto'] },
    { t: 'Sentí', h: d => opciones('durante', 'Durante', EMOCIONES, d.durante, 'emo') + opciones('despues', 'Después', EMOCIONES, d.despues, 'emo') + masCampos('Hice bien y mejoraría', d.bien || d.mejoraria, area('bien', 'Hice bien', d.bien, true) + area('mejoraria', 'Mejoraría', d.mejoraria, true)), ok: d => !d.durante ? ['durante', 'Elige qué sentiste durante la operación.'] : !d.despues ? ['despues', 'Elige qué sentiste después.'] : '', boton: 'Cerrar la operación' }],
    fin: b => { const d = diaPorId(b.diaId), o = d?.ops.find(y => y.id === b.opId), x = b.datos; if (!o) return '#/hoy'; const ya = o.cerrada; Object.assign(o, { plan: deSN(x.plan), alejo: deSN(x.alejo), durante: x.durante, despues: x.despues, resultado: x.signo === '0' ? 0 : monto(x.monto).n * (x.signo === '-' ? -1 : 1), bien: (x.bien || '').trim(), mejoraria: (x.mejoraria || '').trim(), cerrada: true, fin: o.fin || Date.now() }); di('Operación cerrada'); return ya ? '#/dia/' + d.id : '#/hoy'; } },

  fin: { nombre: 'Después', pasos: [
    { t: '¿Respeté mi límite del día?', h: (d, b) => { const x = diaPorId(b.diaId), e = estadoLimite(x); return (x.ops.length ? `<p class="recuerdo">Hoy: ${cuantos(x.ops.length, 'operación', 'operaciones')}, ${dinero(e.total)}. ${esc(e.motivo).replace('Llevas', 'Llegaste a')}</p>` : '') + opciones('limite', 'Contesta con lo que hiciste', NS, d.limite, 'par-op'); }, ok: d => d.limite ? '' : ['limite', 'Contesta sí o no.'] },
    { t: 'Hoy me pasó:', h: d => casillas('casos', 'Marca los que aparecieron. Si no fue ninguno, continúa.', CASOS, d.casos, 'grandes') },
    { t: '¿Cómo termino el día?', h: d => area('termino', 'En una línea', d.termino, true) + area('mejora', 'Una mejora para mañana. Solo una:', d.mejora, true) },
    { t: 'Último paso', h: d => casillas('graficos', 'Cuando los cierres, márcalo', { si: 'Cerré los gráficos' }, d.graficos, 'grandes'), boton: 'Cerrar el día' }],
    fin: b => { const d = diaPorId(b.diaId), x = b.datos; if (!d) return '#/hoy'; Object.assign(d, { limite: deSN(x.limite), casos: x.casos || [], termino: (x.termino || '').trim(), mejora: (x.mejora || '').trim(), graficos: (x.graficos || []).includes('si'), cerrado: true }); di('Día cerrado'); return d.fecha === hoy() ? '#/hoy' : '#/dia/' + d.id; } }
};
/* operación nueva que se dejó sin guardar, de hoy o de un día anterior */
const medias = () => { const b = S.borrador; return b?.flujo === 'op' && !b.opId && diaPorId(b.diaId) ? b : null; };
/* el mercado que sale puesto solo no cuenta como escrito */
const escrito = b => ['mercado', 'lado', 'porque', 'stop', 'antes', 'entrada', 'tp', 'tamano', 'tam'].some(k => { const v = String(b.datos[k] ?? '').trim(); return v && !(k === 'mercado' && v === usados()[0]); });
function tarjetaMedias(clase = '') {
  const b = medias(); if (!b) return ''; const d = diaPorId(b.diaId), sin = b.datos.sinLista;
  return `<div class="medias"><button class="placa ${clase} ancha" data-hace="seguir-op">Terminar de anotar la operación</button><p class="ayuda junto">${d.fecha === hoy() ? '' : `Es del ${minus(fecha(d.fecha))}. `}${sin ? 'Entraste sin pasar la lista.' : 'Ya cumpliste tus 11 casillas.'} Falta guardarla.</p>${sin ? '<button class="enlace" data-hace="descartar">Descartar</button>' : '<button class="enlace" data-hace="al-final-no">Al final no entré</button>'}</div>`;
}
async function abre(flujo, datos = {}, ids = {}) {
  const m = medias(); if (m && escrito(m) && !await pregunta('Tienes una operación sin guardar', 'Si sigues, se borra lo que escribiste de ella.', 'Descartarla')) return;
  S.borrador = { flujo, datos, tope: 0, diaId: '', opId: '', paseId: '', fecha: hoy(), ...ids }; guarda(); ve(`#/paso/${flujo}/0`); }

/* ---------- ejemplo inventado: vive aparte, nunca se guarda ---------- */
const EJEMPLO = { id: 'ejemplo', fecha: '2027-01-05', cuenta: 'Demo', rutina: ['respire', 'lei', 'noticias'], emocional: 4, opero: true, porque: '', cerrado: true, limite: true, casos: [], termino: 'Frustrado. Quería una tercera para recuperar y paré.', mejora: 'descansar 30 minutos después de la primera pérdida.', graficos: true,
  ops: [{ id: 'e1', hora: '', mercado: 'EUR/USD', lado: 'Compra', porque: 'Rebote en soporte, tendencia alcista y martillo', entrada: '1.1050', stop: '1.1030', tp: '1.1090', tamano: '0.10', tam: 'El de siempre', antes: 'Calma', durante: 'Ansiedad', despues: 'Frustración', plan: true, alejo: false, bien: 'Esperé la vela', mejoraria: 'Respirar una vez más antes de entrar', resultado: -20, cerrada: true, fin: 1 }, { id: 'e2', hora: '', mercado: 'EUR/USD', lado: 'Compra', porque: 'Mismo soporte, con vela envolvente', entrada: '1.1045', stop: '1.1025', tp: '1.1085', tamano: '0.10', tam: 'El de siempre', antes: 'Calma', durante: 'Miedo', despues: 'Frustración', plan: true, alejo: false, bien: 'Usé el mismo tamaño', mejoraria: 'Descansar antes de buscar otra entrada', resultado: -20, cerrada: true, fin: 2 }],
  pases: [{ id: 'e3', hora: '', falta: 9, porque: 'Ya había llegado a mi límite.' }] };

/* ---------- pantallas ---------- */
const fichas = ops => `<span class="fichas" aria-hidden="true">${ops.map(o => `<i class="${o.plan === true ? 'si' : o.plan === false ? 'no' : ''}"></i>`).join('')}</span>`;
const filaOp = o => `<li class="fila"><div><b>${esc(o.mercado)}, ${o.lado.toLowerCase()}</b><span>${o.hora ? esc(o.hora) + '. ' : ''}${o.cerrada ? (o.plan ? 'Seguí mi plan' : 'No seguí mi plan') : 'Abierta'}</span></div>${o.cerrada ? `<strong>${dinero(o.resultado)}</strong>` : ''}</li>`;
const filaPase = p => `<li class="fila pase"><div><b>La dejé pasar</b><span>${p.hora ? esc(p.hora) + '. ' : ''}${esc(p.porque || (p.falta !== null ? 'Faltó: ' + minus(CASILLAS[p.falta].t) : 'Al final no entré.'))}</span></div></li>`;

function vHoy() {
  const d = diaDeHoy(), pasada = lunesDe(masDias(hoy(), -7)), sem = [d?.cuenta || S.dias.at(-1)?.cuenta, 'Demo', 'Real'].map(c => S.semanas[pasada + c]?.cambio).find(Boolean);
  const pend = S.dias.filter(x => x.fecha < hoy()), sinCerrar = pend.filter(x => !x.cerrado).pop();
  const abiertas = S.dias.flatMap(x => x.ops.filter(o => !o.cerrada).map(o => ({ ...o, dia: x })));
  const tarjetas = abiertas.map(o => `<section class="abierta"><h2>${esc(o.mercado)}, ${o.lado.toLowerCase()}</h2><p>Abierta ${o.dia.fecha === hoy() ? 'hoy' : 'el ' + minus(fecha(o.dia.fecha))}${o.hora ? ' a las ' + esc(o.hora) : ''}. Stop en ${esc(o.stop)}. No lo alejes.</p><button class="placa" data-hace="cerrar-op" data-dia="${o.dia.id}" data-op="${o.id}">Cerrar la operación</button><button class="enlace" data-hace="corregir-op" data-dia="${o.dia.id}" data-op="${o.id}">Corregir la entrada</button></section>`).join('');
  const nota = sem ? `<p class="recuerdo">Esta semana cambio una sola cosa: <b>${esc(sem)}</b></p>` : '';
  const atraso = sinCerrar ? `<p class="recuerdo">El ${minus(fecha(sinCerrar.fecha))} quedó sin cerrar. <button class="enlace" data-hace="cerrar-dia" data-dia="${sinCerrar.id}">Cerrarlo ahora</button></p>` : '';
  if (!S.limites) return { c: 'bienvenida', h: `${placa(11, { clase: 'grande' })}<div><h1>Cada operación se anota. <span class="oro">Cada semana se revisa.</span></h1><p class="entrada">Empieza por tus límites. Se llenan una vez y se cambian solo en la revisión semanal.</p><div class="acciones"><button class="placa" data-hace="limites">Llenar mis límites</button><a class="placa hueca" href="#/ejemplo">Ver un ejemplo</a><label class="enlace" for="archivo">Ya tengo una copia</label><input type="file" id="archivo" accept=".json,application/json"></div><p class="error" id="error" role="alert"></p><p class="ayuda">Se guarda solo en este dispositivo. Para Traders no recibe nada de lo que escribes.</p></div>` };
  if (!d) return { c: 'inicio', h: `<div class="lado-a"><p class="fecha">${fecha(hoy())}</p><h1>Primero tú.<br><span class="oro">Después el gráfico.</span></h1>${nota}${tarjetaMedias('hueca')}<button class="placa ancha" data-hace="empezar">Empezar el día</button></div><div class="lado-b">${tarjetas}${atraso || (tarjetas ? '' : placa(11, { clase: 'grande' }))}</div>` };
  const e = estadoLimite(d), pases = d.pases, cosas = [...d.ops.map(o => [o.hora, filaOp(o)]), ...pases.map(p => [p.hora, filaPase(p)])].sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => x[1]).join('');
  const lista = cosas ? `<h2>Lo de hoy</h2><ul class="filas">${cosas}</ul>` : '';
  if (!d.opero && !d.ops.length) return { c: 'papel', h: `<p class="fecha">${fecha(d.fecha)}</p><h1>Hoy no operas.</h1><p class="entrada">${d.emocional > 7 ? `Marcaste ${d.emocional} de 10. Más de 7: hoy no opero.` : 'Lo decidiste antes de abrir el gráfico.'} Queda anotado en tu semana.</p>${d.porque ? `<p class="cita">${esc(d.porque)}</p>` : ''}<form data-forma="porque" class="simple"><div class="campo"><label for="c-pq">¿Por qué?${OPC}</label><textarea id="c-pq" name="porque" rows="2" maxlength="500">${esc(d.porque)}</textarea></div><button class="placa negra">Guardar</button></form>${tarjetas}${tarjetaMedias('negra') || '<p><button class="enlace" data-hace="sin-lista">Entré de todos modos. Anotarla</button></p>'}` };
  if (d.cerrado) return { c: 'cerrado', h: `<div class="lado-a"><p class="fecha">${fecha(d.fecha)}. Cuenta ${d.cuenta.toLowerCase()}</p><h1>Día cerrado.</h1>${d.mejora ? `<p class="entrada">Mañana, una sola mejora:</p><p class="cita">${esc(d.mejora)}</p>` : '<p class="entrada">Mañana se empieza de nuevo por tu rutina.</p>'}<div class="acciones"><a class="placa" href="#/semana">Ver mi semana</a><button class="placa hueca" data-hace="reabrir">Volver a abrir el día</button></div></div><div class="lado-b">${tarjetaMedias('hueca')}${tarjetas}${lista}</div>` };
  const lim = [e.maxS ? `<div><dt>Pérdidas seguidas</dt><dd>${e.racha} <small>de ${e.maxS}</small></dd></div>` : '', e.maxD ? `<div><dt>Resultado del día</dt><dd>${dinero(e.total)} <small>límite −$${e.maxD.toLocaleString('en-US')}</small></dd></div>` : ''].join('');
  const nueva = e.motivo ? tarjetaMedias('hueca') : tarjetaMedias() || `<button class="placa ${abiertas.length ? 'hueca' : ''} ancha" data-hace="lista">Nueva operación</button><p class="ayuda junto">11 casillas. Si falta una, no entras.${d.ops.length >= 2 ? ' Ya llevas ' + d.ops.length + ': otra, solo si tu plan lo permite.' : ''}</p>`;
  return { c: 'jornada', h: `<div class="lado-a"><p class="fecha">${fecha(d.fecha)}. Cuenta ${d.cuenta.toLowerCase()}</p>${e.motivo ? `<h1>Llegaste a tu límite.</h1><p class="entrada">${esc(e.motivo)} Tu plan dice que aquí paras.</p><button class="placa ancha" data-hace="cerrar-dia" data-dia="${d.id}">Cerrar el día</button>` : `<h1>${abiertas.length ? 'Una operación abierta.' : 'Tu plan, antes de cada entrada.'}</h1>`}${tarjetas}${nueva}<dl class="limites">${lim}</dl>${nota}</div><div class="lado-b">${atraso}${lista}<div class="acciones bajas">${e.motivo ? '' : `<button class="placa hueca" data-hace="cerrar-dia" data-dia="${d.id}">Cerrar el día</button>`}${medias() ? '' : '<button class="enlace" data-hace="sin-lista">Ya entré sin pasar la lista. Anotarla</button>'}</div></div>` };
}

function datoCasilla(i) {
  const e = estadoLimite(diaDeHoy()), L = S.limites;
  if (i === 6 && L?.desde && L?.hasta) return `Tu horario es de ${L.desde} a ${L.hasta}. Ahora son las ${ahora()}.`;
  if (i === 8 && L?.riesgo) return `Tu máximo por operación: ${L.riesgo}.`;
  if (i === 9) return e.motivo || [e.maxS ? `Pérdidas seguidas: ${e.racha} de ${e.maxS}.` : '', e.maxD ? `Resultado del día: ${dinero(e.total)}. Límite: −${plata(e.maxD)}.` : ''].join(' ').trim();
  return '';
}
const cuentaBloque = n => { const r = cumplidas(S.borrador).slice(DESDE[n], DESDE[n + 1]); return `${r.filter(Boolean).length} de ${r.length}`; };
const siguiente = n => cumplidas(S.borrador).findIndex((v, i) => i >= DESDE[n] && i < DESDE[n + 1] && !v);
function vLista(n) {
  const r = cumplidas(S.borrador), [nombre, textos] = LISTA[n];
  return { c: 'lista', h: `<div class="arriba"><div id="placa">${placa(r, { falta: siguiente(n) })}</div><div><h1>${nombre}</h1><p class="cuantas" id="cuantas">${cuentaBloque(n)}</p></div></div><div class="abajo"><ul class="casillas">${textos.map((t, k) => { const i = DESDE[n] + k, d = datoCasilla(i); return `<li><div role="group" aria-labelledby="t${i}"><p id="t${i}">${t}</p>${d ? `<small>${esc(d)}</small>` : ''}<div class="resp"><button data-hace="no" data-i="${i}">No se cumple</button><button data-hace="si" data-i="${i}" aria-pressed="${r[i]}">Se cumple</button></div></div></li>`; }).join('')}</ul>${bloqueListo(S.borrador, n) ? '<button class="placa ancha" data-hace="sigue-lista">Continuar</button>' : ''}</div>` };
}
function vPase() {
  const b = S.borrador, p = diaPorId(b.diaId)?.pases.find(x => x.id === b.paseId); if (!p) return null;
  return { c: 'papel pasa', h: `${placa(p.falta === null ? 11 : cumplidas(b), { falta: p.falta ?? -1, clase: 'rota' })}<div><h1>Déjala pasar.</h1><p class="entrada">${p.falta !== null ? `Faltó una: “${esc(CASILLAS[p.falta].t.replace(/\.$/, ''))}”. ` : ''}Si es por rabia, miedo o prisa, aléjate de la pantalla.</p><p>Ya quedó anotada como operación que dejaste pasar.</p><form data-forma="pase"><div class="campo"><label for="c-pp">¿Por qué?${OPC}</label><textarea id="c-pp" name="porque" rows="2" maxlength="500">${esc(p.porque)}</textarea></div><button class="placa negra">Listo</button></form>${p.falta !== null ? '<button class="enlace" data-hace="toque-mal">Toqué mal, volver a la casilla</button>' : ''}</div>` };
}
const vOnce = () => ({ c: 'once', h: `${placa(11, { nueva: 10, clase: 'grande' })}<div><h1>Cumples tu plan. <span class="oro">Tú decides.</span></h1><p class="entrada">No alejes el stop.</p><div class="acciones"><button class="placa" data-hace="registrar">Registrar la operación</button><button class="placa hueca" data-hace="no-entro">Al final no entro</button></div><p class="ayuda">Marcar las 11 no asegura una ganancia. Confirma que sigues tu plan.</p></div>` });

function vPaso(f, n) {
  const F = FLUJOS[f], b = S.borrador, p = F.pasos[n], d = b.datos; if (f === 'lista') return vLista(n);
  const toca = p.toca ? `<div class="sino">${p.toca.map(([v, t]) => `<button type="button" class="placa ${d[p.k] === v ? '' : 'crema'}" data-hace="toca" data-k="${p.k}" data-v="${v}">${t}</button>`).join('')}</div>` : '';
  return { c: 'paso', h: `<form data-forma="paso" novalidate><div class="cuerpo"><h1>${p.t}</h1>${p.h(d, b)}<p class="error" id="error" role="alert"></p></div>${toca || `<div class="base"><button class="placa ancha" id="sigue">${botonDe(f, n)}</button></div>`}</form>` };
}
const botonDe = (f, n) => f === 'dia' && n === 2 && +S.borrador.datos.emocional > 7 ? 'Hoy no opero' : FLUJOS[f].pasos[n].boton || 'Continuar';

const dato = (t, v) => v || v === 0 ? `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>` : '';
function detalle(d, ej) {
  const ops = d.ops.map((o, i) => `<section class="ficha"><h2>Operación ${i + 1} <b class="${o.plan === false ? 'fuera' : ''}">${o.cerrada ? (o.plan ? 'Con mi plan' : 'Fuera de mi plan') : 'Abierta'}</b></h2><dl class="datos">${dato('Mercado', `${o.mercado}, ${o.lado.toLowerCase()}`)}${dato('Hora', o.hora)}${dato('Entro porque', o.porque)}${dato('Entrada / Stop / Take profit', [o.entrada, o.stop, o.tp].map(x => x || 'sin dato').join(' / '))}${dato('Tamaño', [o.tamano, o.tam && o.tam.toLowerCase()].filter(Boolean).join(', '))}${dato('Sentí (antes / durante / después)', [o.antes, o.durante, o.despues].filter(Boolean).join(', '))}${o.cerrada ? dato('¿Seguí mi plan?', o.plan ? 'Sí' : 'No') + dato('¿Alejé el stop?', o.alejo ? 'Sí' : 'No') : ''}${dato('Hice bien', o.bien)}${dato('Mejoraría', o.mejoraria)}${o.cerrada ? dato('Resultado en dinero', dinero(o.resultado)) : ''}${o.sinLista ? dato('Lista de 11', 'Entré sin pasarla') : ''}</dl>${ej ? '' : `<div class="menudas"><button class="enlace" data-hace="corregir-op" data-dia="${d.id}" data-op="${o.id}">Corregir la entrada</button><button class="enlace" data-hace="cerrar-op" data-dia="${d.id}" data-op="${o.id}">${o.cerrada ? 'Corregir el cierre' : 'Cerrar la operación'}</button><button class="enlace malo" data-hace="borrar-op" data-dia="${d.id}" data-op="${o.id}">Borrar</button></div>`}</section>`).join('');
  return `<dl class="datos">${dato('Antes', d.rutina.map(k => RUTINA[k]).join('. '))}${dato('Emocional', `${d.emocional} de 10`)}${dato('Hoy', (d.opero ? 'Opero. ' : 'No opero. ') + d.porque)}</dl>${ops}${d.pases.length ? `<h2>Operaciones que dejé pasar</h2><ul class="filas">${d.pases.map(filaPase).join('')}</ul>` : ''}${d.opero && d.cerrado ? `<h2>Después</h2><dl class="datos">${dato('¿Respeté mi límite del día?', d.limite === null ? '' : d.limite ? 'Sí' : 'No')}${dato('Hoy me pasó', d.casos.map(k => CASOS[k]).join('. ') || 'Ninguna')}${dato('¿Cómo termino el día?', d.termino)}${dato('Una mejora para mañana', d.mejora)}${dato('Cerré los gráficos', d.graficos ? 'Sí' : 'No')}</dl>` : ''}`;
}
function vDias() {
  if (!S.dias.length) return { c: 'dias', h: '<h1>Tus días</h1><p class="entrada">Aquí queda cada día que anotes, también los que decidas no operar. Si un día se te pasa, sigue con la hoja de hoy.</p><a class="placa" href="#/hoy">Ir a hoy</a>' };
  return { c: 'dias', h: `<h1>Tus días</h1><p class="ayuda">Pieza dorada: seguiste tu plan. Pieza apagada: no lo seguiste.</p><ul class="filas toca">${[...S.dias].reverse().map(d => `<li><a class="fila" href="#/dia/${d.id}"><div><b>${fecha(d.fecha)}</b><span>${d.cuenta}. ${d.opero || d.ops.length ? cuantos(d.ops.length, 'operación', 'operaciones') + (d.pases.length ? ', ' + cuantos(d.pases.length, 'dejada pasar', 'dejadas pasar') : '') + (d.cerrado ? '' : '. Sin cerrar') : 'No operé'}</span></div>${fichas(d.ops)}${IC.sigue}</a></li>`).join('')}</ul>` };
}
function vDia(id) { const d = diaPorId(id); return d && { c: 'detalle', h: `<a class="volver" href="#/dias">${IC.atras} Tus días</a><h1>${fecha(d.fecha)}</h1><p class="fecha">Cuenta ${d.cuenta.toLowerCase()}</p>${detalle(d)}<div class="acciones">${d.cerrado ? '' : `<button class="placa" data-hace="cerrar-dia" data-dia="${d.id}">Cerrar el día</button>`}<button class="enlace malo" data-hace="borrar-dia" data-dia="${d.id}">Borrar este día</button></div>` }; }

function cuadroSemana(w) {
  const con = w.numeros[1][1], tot = w.ops.length;
  return `<div class="col"><h2>Cuenta</h2>${tot ? `<div class="tira" role="img" aria-label="${con} de ${tot} operaciones con mi plan">${w.ops.map(o => `<i class="${o.plan === true ? 'si' : o.plan === false ? 'no' : ''}"></i>`).join('')}</div>` : ''}<dl class="numeros">${w.numeros.map(([t, n]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl></div><div class="col"><h2>¿Quién apareció?</h2><ul class="quien">${w.casos.map(([k, n]) => `<li class="${n ? 'hay' : ''}"><span>${CASOS[k]}</span><b>${cuantos(n, 'día', 'días')}</b></li>`).join('')}</ul><dl class="datos">${dato('El que más se repitió', w.repe.map(k => CASOS[k]).join('. ') || 'Ninguno esta semana')}${w.sentia.length ? dato('Lo que sentí justo antes', w.sentia.join(', ')) : ''}</dl></div>`;
}
const prueba = (t, L, si) => `<div class="prueba"><h3>${t}</h3>${L.length ? `<ul class="filas">${L.map(o => `<li class="fila"><div><b>${esc(o.mercado)}, ${o.lado.toLowerCase()}</b><span>${o.dia.id === 'ejemplo' ? '' : fecha(o.dia.fecha) + '. '}${esc(o.porque)}</span></div><strong>${dinero(o.resultado)}</strong></li>`).join('')}</ul><p class="ayuda">${si}</p>` : '<p class="ayuda">Ninguna esta semana.</p>'}</div>`;
const pruebas = w => prueba('Perdedoras en las que sí seguí mi plan', w.perdedoras, 'Perder siguiendo el plan es parte de operar.') + prueba('Ganadoras en las que no lo seguí', w.ganadoras, 'Ganar fuera del plan también cuenta como romperlo.');
let verCuenta = '';
function vSemana(l) {
  const lunes = esFecha(l) ? lunesDe(l) : lunesDe(hoy()), fin = masDias(lunes, 6), ds = S.dias.filter(d => d.fecha >= lunes && d.fecha <= fin), cs = [...new Set(ds.map(d => d.cuenta))];
  const cuenta = cs.includes(verCuenta) ? verCuenta : ds.at(-1)?.cuenta || 'Demo', w = cuentaSemana(S.dias, lunes, cuenta), g = S.semanas[lunes + cuenta] || {}, prev = masDias(lunes, -7), sig = masDias(lunes, 7);
  const barra = `<div class="mueve"><a href="#/semana/${prev}" aria-label="Semana anterior">${IC.atras}</a><p>${corta(lunes)} al ${corta(fin)}</p>${sig <= hoy() ? `<a class="der" href="#/semana/${sig}" aria-label="Semana siguiente">${IC.atras}</a>` : '<span></span>'}</div>${cs.length > 1 ? `<div class="cuentas" role="group" aria-label="Cuenta">${['Demo', 'Real'].map(c => `<button data-hace="cuenta" data-v="${c}" aria-pressed="${c === cuenta}">${c}</button>`).join('')}</div>` : ''}`;
  if (!w.ds.length) return { c: 'semana', h: `<h1>Tu semana</h1>${barra}<p class="entrada">Todavía no hay días anotados en esta semana. Cuando anotes, las cuentas salen solas.</p><a class="placa" href="#/hoy">Ir a hoy</a>` };
  const abierto = diaDeHoy() && !diaDeHoy().cerrado, suyas = [...new Set(w.ds.map(d => d.mejora).filter(Boolean)), ...w.casos.filter(c => c[1]).sort((a, b) => b[1] - a[1]).map(c => 'Que no se repita: ' + minus(CASOS[c[0]]))], otra = g.cambio && !suyas.includes(g.cambio);
  return { c: 'semana', h: `<h1>Tu semana</h1>${barra}<div class="columnas">${cuadroSemana(w)}</div><section class="decide"><h2>Decide</h2>${pruebas(w)}<form data-forma="semana" data-clave="${lunes + cuenta}"><fieldset class="grupo cambio"><legend>La semana que viene voy a cambiar <b>una sola cosa:</b></legend><div>${suyas.map(t => `<label class="op"><input type="radio" name="cambio" value="${esc(t)}" ${g.cambio === t ? 'checked' : ''}><span>${esc(mayus(t))}</span></label>`).join('')}<label class="op"><input type="radio" name="cambio" value="*" ${otra || !suyas.length ? 'checked' : ''}><span>Escribir otra</span></label></div></fieldset><div class="campo otra"><label for="c-otra">Mi cambio</label><input id="c-otra" name="otra" maxlength="160" autocomplete="off" value="${esc(otra ? g.cambio : '')}"></div><p class="error" id="error" role="alert"></p><button class="placa ancha">${g.cambio ? 'Guardar el cambio' : 'Elegir esta'}</button><div class="recuerda" id="recuerda" hidden><p><b>Guarda también una copia.</b> Si cambias de teléfono o borras los datos del navegador, la vas a necesitar.</p><button type="button" class="placa hueca" data-hace="copia">Descargar una copia</button></div></form><div class="tope"><h3>¿Cambio algún límite?</h3><p class="ayuda">Los límites se cambian aquí, con calma. Durante la sesión se quedan como están.</p>${abierto ? '<p class="recuerdo">Tienes el día abierto. Ciérralo y vuelve.</p>' : '<button class="placa hueca" data-hace="limites">Sí, revisar mis límites</button>'}</div></section>` };
}
function vMas() {
  return { c: 'mas', h: `<h1>Más</h1><ul class="filas toca"><li><a class="fila" href="#/limites"><div><b>Mis límites</b><span>${S.limites ? 'Desde el ' + corta(S.limites.fecha) : 'Sin llenar'}</span></div>${IC.sigue}</a></li><li><a class="fila" href="#/real"><div><b>Antes de pasar de demo a real</b><span>Tres preguntas</span></div>${IC.sigue}</a></li><li><a class="fila" href="#/ejemplo"><div><b>Ver un ejemplo</b><span>Inventado. No se mezcla con lo tuyo</span></div>${IC.sigue}</a></li><li><a class="fila" href="../../index.html#tools"><div><b>Mis herramientas</b><span>Volver a las 11 del curso</span></div>${IC.sigue}</a></li></ul><section><h2>Tus datos</h2><p>Se guardan solo en este dispositivo y en este navegador. Para Traders no los recibe. Si borras los datos del navegador o cambias de teléfono, se pierden: descarga una copia cada semana.</p><div class="acciones"><button class="placa" data-hace="copia">Descargar una copia</button><label class="placa hueca" for="archivo">Recuperar una copia</label><input type="file" id="archivo" accept=".json,application/json"></div><p class="error" id="error" role="alert"></p><button class="enlace malo" data-hace="borrar-todo">Borrar todo</button></section><section><h2>Pantalla</h2><label class="marca-op suelta"><input type="checkbox" id="calma" ${S.calma ? 'checked' : ''}><i aria-hidden="true"></i><span>Menos movimiento</span></label></section>${PIE}` };
}
function vLimites() {
  const L = S.limites; if (!L) return null;
  return { c: 'detalle', h: `<a class="volver" href="#/mas">${IC.atras} Más</a><h1>Mis límites</h1><p class="fecha">Desde el ${corta(L.fecha)}</p><dl class="datos">${dato('Arriesgo por operación, como máximo', L.riesgo)}${dato('Paro el día si pierdo', [L.seguidas && cuantos(+L.seguidas, 'operación', 'operaciones seguidas'), monto(L.dinero).n > 0 && plata(monto(L.dinero).n)].filter(Boolean).join(', o '))}${dato('Opero de', L.desde && L.hasta ? `${L.desde} a ${L.hasta}` : '')}${dato('Mis señales para parar', L.senales)}${dato('Si entro por impulso, lo noto porque', L.impulso)}</dl>${S.dias.length ? '<p class="recuerdo">Se cambian solo en la revisión semanal. Durante la sesión se quedan como están.</p><a class="placa hueca" href="#/semana">Ir a la revisión semanal</a>' : '<button class="placa hueca" data-hace="limites">Corregir antes de empezar</button>'}` };
}
function vReal() {
  const n = Object.keys(REAL).filter(k => S.real[k]).length;
  return { c: 'detalle', h: `<a class="volver" href="#/mas">${IC.atras} Más</a><h1>Antes de pasar de demo a real</h1>${casillas('real', 'Marca solo si es sí.', REAL, Object.keys(REAL).filter(k => S.real[k]), 'grandes')}<p class="regla" id="real-dice" role="status">${diceReal(n)}</p>` };
}
const diceReal = n => n === 3 ? 'Las tres son sí. La decisión es tuya. Con dinero real puedes perder.' : 'Si queda una sin marcar, sigue en demo.';
function vEjemplo(sem) {
  const w = cuentaSemana([EJEMPLO], '2027-01-04', 'Demo');
  return { c: 'detalle ejemplo', h: `<div class="cuentas"><a href="#/ejemplo" ${sem ? '' : 'aria-current="page"'}>El día</a><a href="#/ejemplo/semana" ${sem ? 'aria-current="page"' : ''}>La semana</a></div>${sem ? `<h1>Las cuentas salen solas</h1><div class="columnas">${cuadroSemana(w)}</div>${pruebas(w)}` : `<h1>Día de −$40 en el que el plan se siguió completo.</h1>${detalle(EJEMPLO, true)}`}` };
}

/* ---------- navegación ---------- */
const MENU = [['hoy', 'Hoy'], ['dias', 'Días'], ['semana', 'Semana'], ['mas', 'Más']];
let antes = '', actual = '', primera = true;
const ve = (h, cambia) => { if (cambia) location.replace(h); else location.hash = h; };
const atras = h => { if (antes === h) history.back(); else ve(h, true); };
const alTitulo = () => { const h = pantalla.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
function pinta() {
  const r = (location.hash || '#/hoy').slice(2).split('/'), b = S.borrador; let v = null, flujo = null, n = 0;
  if (r[0] === 'paso') {
    flujo = r[1]; n = Math.max(0, parseInt(r[2], 10) || 0);
    const d = b && diaPorId(b.diaId), valido = b && b.flujo === flujo && FLUJOS[flujo] && (flujo === 'limites' || (flujo === 'dia' ? !diaDeHoy() && b.fecha === hoy() : flujo === 'lista' ? d && d === diaDeHoy() && !d.cerrado && !b.paseId : flujo === 'cierre' || (flujo === 'op' && b.opId) ? d?.ops.some(o => o.id === b.opId) : d));
    if (!valido) return ve('#/hoy', true); const tope = flujo === 'lista' ? hastaBloque(b) : b.tope; if (n > tope) return ve(`#/paso/${flujo}/${tope}`, true);
    if (flujo === 'lista' && n === LISTA.length) v = vOnce(); else if (n < FLUJOS[flujo].pasos.length) v = vPaso(flujo, n);
  } else if (r[0] === 'pase') v = b?.paseId ? vPase() : null;
  else v = { hoy: vHoy, dias: vDias, dia: () => vDia(r[1]), semana: () => vSemana(r[1]), mas: vMas, limites: vLimites, real: vReal, ejemplo: () => vEjemplo(r[1] === 'semana') }[r[0]]?.();
  if (!v) return ve('#/hoy', true);
  const era = actual; actual = location.hash || '#/hoy'; if (era !== actual) antes = era;
  const ej = r[0] === 'ejemplo', enPaso = r[0] === 'paso' || r[0] === 'pase', total = flujo && FLUJOS[flujo].pasos.length;
  const pa = era.split('/'), vuelve = pa[2] === r[1] && r[0] === 'paso' && +pa[3] > n;
  document.body.className = `${v.c.split(' ')[0]} ${v.c} ${enPaso ? 'en-paso' : ''} ${vuelve ? 'vuelve' : ''} ${v.c.startsWith('papel') ? 'claro' : ''} ${r[0] === 'hoy' ? 'con-salida' : ''} ${enPaso || (!S.limites && r[0] === 'hoy') ? '' : 'con-menu'}`; document.documentElement.classList.toggle('calma', S.calma);
  $('meta[name=theme-color]').content = v.c.startsWith('papel') ? '#F5F0E6' : '#000000';
  $('#cabeza').innerHTML = enPaso && r[0] === 'paso' ? `<button class="ico" data-hace="atras" aria-label="Atrás">${IC.atras}</button><p>${FLUJOS[flujo].nombre} <b>${Math.min(n + 1, total)} de ${total}</b></p><button class="enlace" data-hace="salir">Salir</button><progress max="${total}" value="${Math.min(n + 1, total)}" aria-label="Avance"></progress>` : `<a class="marca" href="#/hoy" aria-label="Diario de Trading, ir a hoy"><img src="img/leon.webp" alt="" width="36" height="36"><span>Diario<i> de Trading</i></span></a>${r[0] === 'hoy' ? '<a class="enlace" href="../../index.html#tools">Mis herramientas</a>' : ''}${ej ? '<a class="enlace" href="#/hoy">Salir del ejemplo</a>' : ''}`;
  pantalla.innerHTML = (ej ? '<p class="rotulo">EJEMPLO INVENTADO</p>' : '') + v.h;
  const dentro = { dia: 'dias', limites: 'mas', real: 'mas', ejemplo: 'mas' }[r[0]] || r[0];
  $('#menu').hidden = enPaso || (!S.limites && r[0] === 'hoy'); $('#menu').innerHTML = MENU.map(([k, t]) => `<a href="#/${k}" ${dentro === k ? 'aria-current="page"' : ''}>${IC[k]}<span>${t}</span></a>`).join('');
  const h1 = pantalla.querySelector('h1'); document.title = `${h1?.textContent.trim().replace(/[.:]$/, '') || 'Diario de Trading'} | Diario de Trading`;
  if (!primera && era !== actual) { scrollTo(0, 0); alTitulo(); } primera = false;
  if (flujo === 'dia' && n === 2) marcaRegla();
}
function marcaRegla() { const v = +S.borrador.datos.emocional || 0; $('#regla')?.classList.toggle('activa', v > 7); const s = $('#sigue'); if (s) s.textContent = botonDe('dia', 2); }

/* ---------- acciones ---------- */
function lee(form) { const d = {}; for (const e of form.elements) { if (!e.name) continue; if (e.type === 'radio') { if (e.checked) d[e.name] = e.value; } else if (e.type === 'checkbox') { d[e.name] ??= []; if (e.checked) d[e.name].push(e.value); } else d[e.name] = e.value; } return d; }
function falla([k, t]) { const e = $('#error'); if (!e) return; e.textContent = t; pantalla.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid')); const c = pantalla.querySelector(`[name="${k}"]`); if (c) { const m = c.closest('details'); if (m) m.open = true; c.setAttribute('aria-invalid', 'true'); c.focus(); } e.classList.remove('sacude'); void e.offsetWidth; e.classList.add('sacude'); e.scrollIntoView({ block: 'nearest' }); }
function termina() { const b = S.borrador, a = FLUJOS[b.flujo].fin(b); S.borrador = null; guarda(); ve(a, true); }
async function avanza() {
  const [, , f, n0] = location.hash.split('/'), n = +n0, F = FLUJOS[f], b = S.borrador, p = F.pasos[n], m = p.ok?.(b.datos);
  if (m) return falla(m);
  for (const k of (typeof p.montos === 'function' ? p.montos(b.datos) : p.montos) || []) {
    const x = monto(b.datos[k]); if (!x.duda) continue;
    const aqui = location.hash, si = await pregunta(`¿Son ${plata(x.n)}?`, `Escribiste ${b.datos[k].trim()}. Lo entendimos como ${plata(x.n)}.`, `Sí, ${plata(x.n)}`, 'Corregir');
    if (location.hash !== aqui || S.borrador !== b) return;
    if (!si) { const e = pantalla.querySelector(`[name="${k}"]`); e.focus(); e.select(); return; }
    b.datos[k] = k === 'riesgo' ? plata(x.n) : String(x.n);
  }
  if (n + 1 >= F.pasos.length || F.salta?.(b.datos, n + 1) === 'fin') return termina();
  b.tope = Math.max(b.tope, n + 1); guarda(); ve(`#/paso/${f}/${n + 1}`);
}
function pregunta(t, p, si, no = 'Cancelar') { const d = $('#confirma'); $('#confirma-t').textContent = t; $('#confirma-p').textContent = p; $('#confirma-si').textContent = si; $('#confirma-no').textContent = no; $('#confirma-si').classList.toggle('peligro', /^(Borrar|Descartar)/.test(si)); d.returnValue = 'no'; d.showModal(); $('#confirma-no').focus(); return new Promise(r => d.addEventListener('close', () => r(d.returnValue === 'si'), { once: true })); }
const pasar = (falta) => { const d = diaPorId(S.borrador.diaId), p = { id: nuevoId(), hora: d.fecha === hoy() ? ahora() : '', falta, porque: '' }; d.pases.push(p); S.borrador.paseId = p.id; guarda(); ve('#/pase', true); };

const HACE = {
  limites: () => { if (diaDeHoy() && !diaDeHoy().cerrado) return; const b = S.borrador; if (b?.flujo === 'limites' && b.fecha === hoy()) return ve('#/paso/limites/' + b.tope); abre('limites', { ...(S.limites || {}) }); },
  empezar: () => { const b = S.borrador; if (b?.flujo === 'dia' && b.fecha === hoy()) return ve('#/paso/dia/' + b.tope); abre('dia'); },
  lista: () => { const d = diaDeHoy(); if (!d || estadoLimite(d).motivo) return pinta(); abre('lista', { r: [] }, { diaId: d.id }); },
  si: e => {
    const n = +location.hash.split('/')[3], i = +e.i, r = cumplidas(S.borrador); if (r[i]) return;
    r[i] = true; S.borrador.datos.r = r; guarda();
    $('#placa').innerHTML = placa(r, { nueva: i, falta: siguiente(n) }); $('#cuantas').textContent = cuentaBloque(n); pantalla.querySelector(`[data-hace=si][data-i="${i}"]`).setAttribute('aria-pressed', 'true');
    /* con el bloque completo pasa solo; la pausa deja ver encajar la última pieza */
    if (bloqueListo(S.borrador, n)) { const aqui = location.hash; setTimeout(() => { if (location.hash === aqui && S.borrador?.flujo === 'lista' && bloqueListo(S.borrador, n)) ve('#/paso/lista/' + (n + 1)); }, 450); }
  },
  'sigue-lista': () => ve('#/paso/lista/' + (+location.hash.split('/')[3] + 1)),
  no: e => { const r = cumplidas(S.borrador); r[+e.i] = false; S.borrador.datos.r = r; pasar(+e.i); },
  'no-entro': () => pasar(null),
  'toque-mal': () => { const b = S.borrador, d = diaPorId(b.diaId), p = d.pases.find(x => x.id === b.paseId); d.pases = d.pases.filter(x => x !== p); b.paseId = ''; guarda(); ve('#/paso/lista/' + (DESDE.findIndex(x => x > p.falta) - 1), true); },
  registrar: () => { const d = diaDeHoy(); S.borrador = { flujo: 'op', datos: {}, tope: 0, diaId: d.id, opId: '', paseId: '' }; guarda(); ve('#/paso/op/0', true); },
  'seguir-op': () => ve('#/paso/op/' + S.borrador.tope),
  descartar: async () => { if (escrito(medias()) && !await pregunta('¿Descartar esta operación?', 'Se borra lo que escribiste. No se puede deshacer.', 'Descartar')) return; S.borrador = null; guarda(); pinta(); alTitulo(); di('Operación descartada'); },
  'al-final-no': async () => { const b = medias(); if (escrito(b) && !await pregunta('¿Al final no entraste?', 'Se borra lo que escribiste y queda anotada como operación que dejaste pasar.', 'No entré')) return; Object.assign(b, { flujo: 'lista', datos: { r: CASILLAS.map(() => true) }, tope: 0 }); pasar(null); },
  'sin-lista': () => abre('op', { sinLista: true }, { diaId: diaDeHoy().id }),
  'corregir-op': e => { const o = diaPorId(e.dia).ops.find(x => x.id === e.op); abre('op', { ...o }, { diaId: e.dia, opId: e.op }); },
  'cerrar-op': e => { const o = diaPorId(e.dia).ops.find(x => x.id === e.op), b = S.borrador; if (b?.flujo === 'cierre' && b.opId === o.id) return ve('#/paso/cierre/' + b.tope); abre('cierre', o.cerrada ? { plan: aSN(o.plan), alejo: aSN(o.alejo), durante: o.durante, despues: o.despues, signo: o.resultado < 0 ? '-' : o.resultado > 0 ? '+' : '0', monto: o.resultado ? String(Math.abs(o.resultado)) : '', bien: o.bien, mejoraria: o.mejoraria } : {}, { diaId: e.dia, opId: e.op }); },
  'cerrar-dia': e => { const d = diaPorId(e.dia), b = S.borrador; if (b?.flujo === 'fin' && b.diaId === d.id) return ve('#/paso/fin/' + b.tope); abre('fin', { limite: aSN(d.limite), casos: d.casos, termino: d.termino, mejora: d.mejora, graficos: d.graficos ? ['si'] : [] }, { diaId: d.id }); },
  reabrir: () => { diaDeHoy().cerrado = false; guarda(); pinta(); },
  toca: e => { S.borrador.datos[e.k] = e.v; avanza(); },
  mercado: e => { const c = $('#c-mercado'); c.value = e.v; S.borrador.datos.mercado = e.v; guarda(); c.focus(); },
  atras: () => { const [, , f, n] = location.hash.split('/'); atras(+n ? `#/paso/${f}/${+n - 1}` : '#/hoy'); },
  salir: () => ve('#/hoy', true),
  cuenta: e => { verCuenta = e.v; pinta(); pantalla.querySelector(`[data-hace=cuenta][data-v=${e.v}]`)?.focus(); },
  'borrar-op': async e => { if (!await pregunta('¿Borrar esta operación?', 'Sale de tu día y de las cuentas de la semana. No se puede deshacer.', 'Borrar')) return; const d = diaPorId(e.dia); d.ops = d.ops.filter(o => o.id !== e.op); guarda(); pinta(); di('Operación borrada'); },
  'borrar-dia': async e => { if (!await pregunta('¿Borrar este día?', 'Se borran sus operaciones y las que dejaste pasar. No se puede deshacer.', 'Borrar el día')) return; S.dias = S.dias.filter(d => d.id !== e.dia); guarda(); ve('#/dias', true); di('Día borrado'); },
  copia: () => { const u = URL.createObjectURL(new Blob([JSON.stringify({ formato: FORMATO, fecha: hoy(), datos: { ...S, borrador: null } }, null, 1)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = `diario-de-trading-${hoy()}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); di('Copia lista para guardar'); },
  'borrar-todo': async () => { if (!await pregunta('¿Borrar todo tu diario?', `Se borran tus límites, ${cuantos(S.dias.length, 'día', 'días')} y tus revisiones de este dispositivo. No se puede deshacer. Si no tienes una copia, cancela y descárgala primero.`, 'Borrar todo')) return; try { localStorage.removeItem(CLAVE); localStorage.removeItem(DANADO); } catch {} S = vacio(); ve('#/hoy', true); di('Diario borrado'); }
};
async function recupera(f) {
  let x; try { if (f.size > 5e6) throw 0; x = JSON.parse(await f.text()); if (x?.formato !== FORMATO || !x.datos || !Array.isArray(x.datos.dias)) throw 0; x = limpia({ ...x.datos, borrador: null }); } catch { return falla(['', 'Ese archivo no es una copia de este diario. Busca uno que empiece por diario-de-trading.']); }
  const n = x.dias.length, o = x.dias.reduce((a, d) => a + d.ops.length, 0);
  if (!await pregunta('¿Recuperar esta copia?', `Trae ${cuantos(n, 'día', 'días')} y ${cuantos(o, 'operación', 'operaciones')}. ${S.limites || S.dias.length ? `Reemplaza lo que hay ahora en este dispositivo (${cuantos(S.dias.length, 'día', 'días')}).` : 'Este dispositivo todavía no tiene nada guardado.'}`, 'Recuperar')) return;
  S = x; if (guarda()) { ve('#/dias', true); di('Copia recuperada'); }
}

document.addEventListener('click', e => { const b = e.target.closest('[data-hace]'); if (b) { e.preventDefault(); HACE[b.dataset.hace]?.(b.dataset); } });
/* al abrir una parte plegada, la pantalla baja hasta sus campos */
document.addEventListener('click', e => {
  const m = e.target.closest('summary')?.parentElement; if (!m || m.open) return;
  requestAnimationFrame(() => m.scrollIntoView({ block: m.offsetHeight > innerHeight - 200 ? 'start' : 'nearest', behavior: S.calma || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }));
});
document.addEventListener('submit', e => {
  const f = e.target.dataset.forma; if (!f) return; e.preventDefault();
  if (f === 'paso') { if ($('#sigue')) { Object.assign(S.borrador.datos, lee(e.target)); avanza(); } }
  else if (f === 'pase') { const b = S.borrador, p = diaPorId(b.diaId).pases.find(x => x.id === b.paseId); p.porque = e.target.elements.porque.value.trim(); S.borrador = null; guarda(); ve('#/hoy', true); di('Quedó anotada'); }
  else if (f === 'porque') { diaDeHoy().porque = e.target.elements.porque.value.trim(); guarda(); pinta(); di('Guardado'); }
  else if (f === 'semana') { const d = lee(e.target), c = d.cambio === '*' ? d.otra.trim() : d.cambio; if (!c) return falla([d.cambio === '*' ? 'otra' : 'cambio', d.cambio === '*' ? 'Escribe la cosa que vas a cambiar.' : 'Elige una sola cosa.']); S.semanas[e.target.dataset.clave] = { cambio: c, limite: null }; guarda(); const t = $('#error'); t.textContent = ''; const bt = e.target.querySelector('button.ancha'); bt.textContent = 'Guardado'; bt.classList.add('listo'); $('#recuerda').hidden = false; $('#recuerda').scrollIntoView({ block: 'nearest' }); di('Guardado. Lo verás la semana que viene al empezar el día. Descarga también una copia.'); }
});
/* al elegir pérdida o ganancia, la cantidad no puede quedar bajo el botón fijo */
document.addEventListener('change', e => { if (e.target.name === 'signo' && e.target.value !== '0') pantalla.querySelector('[name=monto]')?.scrollIntoView({ block: 'nearest' }); });
/* cada letra queda guardada: si se cierra la página, se sigue donde iba */
document.addEventListener('input', e => {
  const f = e.target.closest('form'); if (f?.dataset.forma === 'paso' && S.borrador) { Object.assign(S.borrador.datos, lee(f)); guarda(); $('#error').textContent = ''; e.target.removeAttribute('aria-invalid'); if (e.target.name === 'emocional') marcaRegla(); }
  if (f?.dataset.forma === 'semana') { const b = f.querySelector('button.ancha'); if (b.classList.contains('listo')) { b.classList.remove('listo'); b.textContent = 'Guardar el cambio'; } }
  if (e.target.name === 'real') { S.real[e.target.value] = e.target.checked; guarda(); $('#real-dice').textContent = diceReal(Object.values(S.real).filter(Boolean).length); }
  if (e.target.id === 'calma') { S.calma = e.target.checked; guarda(); document.documentElement.classList.toggle('calma', S.calma); }
});
document.addEventListener('change', e => { if (e.target.id === 'archivo' && e.target.files[0]) { recupera(e.target.files[0]); e.target.value = ''; } });
addEventListener('hashchange', pinta);
/* otra pestaña escribió: se toma lo último, sin pisarlo */
addEventListener('storage', e => { if (e.key === CLAVE || e.key === null) { carga(); pinta(); } });
/* si la página quedó abierta y cambió el día, "Hoy" se pone al día */
let ultimo = hoy(); document.addEventListener('visibilitychange', () => { if (!document.hidden && hoy() !== ultimo) { ultimo = hoy(); pinta(); } });
carga(); pinta();
})();
