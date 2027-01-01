/* Para Traders, portada estilo Apple. Conserva lo de la web actual: idioma en pt_lang, acceso con Auth (js/auth.js),
   ids del modal, id="tools" y el regreso desde las herramientas con #return-tools. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  // ---------- idiomas ----------
  const EN = {
    saltar: 'Skip to content', nav1: 'Tools', nav2: 'I have my code', nav2c: 'My code', compra1: 'Have your plan ready before the next loss.', compra2: 'All 11 tools included. If it is not for you, request a refund on Hotmart within 7 days. Classes in Spanish.', h1t: 'Trading psychology course', h1a: 'YOU LOSE.', h1b: 'YOU DOUBLE.', h1c: 'AND YOU BREAK YOUR PLAN.',
    sub: 'Six video modules for traders who break their plan after a loss. With 11\u00a0web\u00a0tools.',
    cta: 'Buy the course, $97', nota: 'One payment on Hotmart. You have 7\u00a0days to request a refund there. Classes in Spanish.', nota2: 'Price in US dollars, plus taxes where they apply. Classes in Spanish.',
    c1: 'DOUBLE: −$310.', c2: 'DON’T: −$50.',
    c3: 'A $1,000 account, five losses in a row and $10 at risk. If you double every time, you end at $690. If you keep to $10, you end at $950.',
    s1: 'Doubling', s2: 'With your plan', jugar: 'Double or not? Try it', ej: 'Educational example, fees not included.',
    ariaV: 'Doubling, each loss is bigger than the last: 10, 20, 40, 80 and 160 dollars. With the plan, all five are 10 dollars.',
    t1: '11 TOOLS.', t2: 'THREE MOMENTS.', t3: 'They come with the course and open in your browser with your access code.',
    abrir: 'Included', abrir2: 'Included', dt1: 'AND YOUR TRADING JOURNAL.', dt2: 'Eleven checks before each trade. At the end of the week, the totals add themselves up.', dt3: 'Trading Journal', dt4: 'You use it before and after each trade. In Spanish.', alt7: 'Trading Journal screen, in Spanish, with the totals of a sample week', tcompra: 'All 11 and the journal come with the course.', juego1: 'In module 4 you decide when you get in and write down when you stop.', m1: 'Before you trade', m2: 'While you trade', m3: 'After you trade',
    n1: 'Mental Readiness Test', d1: 'Five questions about how you react when you lose.', n2: 'Fear Inventory', d2: 'You mark your fears and rate them from 1 to 5.',
    n3: 'Saboteur Detector', d3: 'You name the mistake you keep repeating.', n4: 'Emotional Journal', d4: 'Once, at the end of the day: how you started, what you felt and whether you followed your plan.',
    n5: '4-Count Breathing', d5: 'An on-screen guide to slow down.', n6: 'Mental Anchor Generator', d6: 'You pick a gesture that reminds you to go back to the plan.',
    n7: 'Pre-Market Checklist', d7: 'Twelve questions before you open your platform.', n8: 'Contingency Plan', d8: 'Your steps, already written, for when anger takes over.',
    n9: 'Scenario Simulator', d9: 'Ten situations. In Pressure mode, 30 seconds for each one.', n10: 'Progress Tracker', d10: 'You score your discipline each week and see how it changes.',
    n11: 'Commitment Contract', d11: 'You choose your commitments and sign them.',
    z1: 'YOU LOSE.', z2: 'THE PLAN HOLDS.', z3: 'That is what you train in the course. We give no signals and promise no profits.',
    riesgo: 'Trading carries a high level of risk and you can lose money. This course is educational and covers the psychological side of trading. Past performance does not indicate future results.',
    f1: 'Privacy', f2: 'Terms', f3: 'Contact', f5: "© 2027 Para Traders. All rights reserved.",
    md1: 'Enter your code', md2: 'We emailed it to you when you bought the course. It opens all 11 tools and the journal.', md3: 'Open the tools', md4: 'Go back', md5: 'Don’t have the course yet? Buy it here',
    titulo: 'Trading psychology course in Spanish | Para Traders', descripcion: 'Video course in Spanish for traders who break their plan after a loss. Includes 11 web tools. $97 on Hotmart, with a 7-day guarantee.',
    nav3: 'Modules', nav4: 'Questions', ctac: 'Buy, $97', alt6: 'The gold plate with the word plan, put together from seven pieces',
    mt1: '6 MODULES.', mt2: 'ONE PLAN.',
    mo0: 'Welcome', mp0: 'Trading without a plan, moving your stop, doubling your size. You start there.',
    mo1: 'Wake up', mp1: 'You learn to spot the 7 stages of the emotional cycle.',
    mo2: 'Saboteurs', mp2: 'You go over your last 5 trades and look for the mistake that repeats.',
    mo3: 'Pro mindset', mp3: 'You build a 5-step routine and practice pausing to breathe.',
    mo4: 'The plan', mp4: 'You decide when you get in and write down when you stop.',
    mo5: 'Demo', mp5: 'You practice for 5 days in demo and note whether you followed your plan.',
    mo6: 'Final check', mp6: 'You answer 3 questions before you go live.',
    q01: 'YOU CAN ENTER.', q02: 'CAN YOU STOP?', q1: 'It is for you', q2: 'It is not for you', qs0: 'You can read a chart and you trade, even if it’s only demo.', qs1: 'You’ve moved your stop or doubled your size to win it back.', qn0: 'You’ve never opened a chart. Learn the basics first.', qn1: 'You want signals or guaranteed profits.',
    p01: 'ASK FIRST.', p02: 'THEN DECIDE.',
    pp0: 'What do I get?', pr0: 'An introduction and 6 video modules in Spanish, with exercises. You also get 11 web tools for before, during and after you trade, and a Trading Journal in Spanish. They open in your browser, with nothing to install. And a private student group on Telegram, in Spanish, with no signals.',
    pp1: 'What happens after I pay?', pr1: 'You get two emails at the address you used to buy. Hotmart’s opens the classes. Ours has your code for the tools. If one is missing, check your spam folder and write to us. If you switch phones or browsers, enter the code again.',
    pp2: 'Is it in English?', pr2: 'The classes are in Spanish. The 11 web tools work in Spanish and English. The Trading Journal and the student group are in Spanish.',
    pp3: 'Do you give signals?', pr3: 'No. You make every trading decision.',
    pp4: 'Is it for me if I’ve never traded?', pr4: 'Not yet. Learn to read a chart and practice in demo first.',
    pp5: 'How much is it?', pr5: '$97 USD, one payment. Hotmart adds taxes if they apply in your country.',
    pp6: 'What if I don’t like it?', pr6: 'You have a 7-day guarantee. You request the refund on Hotmart.',
    pp7: 'Where do I get help?', pr7: 'Write to support@paratrades.com. For payments and refunds, go to Hotmart.',
    pp8: 'What is trading psychology?', pr8: 'Trading psychology is the mental side of trading: how fear, anger or the urge to win it back changes what you do with your plan. You train it with rules written before you open your platform, pauses and a record of how you traded. This course focuses on what you do right after a loss.',
    alt1: 'A red candle breaks a gold plate with the word plan in two', alt2: 'Clipboard with three questions from the pre-market list', alt3: 'Gold square frame with a sphere that travels around it, like four-count breathing', alt4: 'A gold magnifying glass over a red candle', alt5: 'The red candle hits the gold plate and the plate holds',
  };
  const ES = {};
  $$('[data-i]').forEach(e => { ES[e.dataset.i] ??= e.textContent; });
  $$('[data-alt]').forEach(e => { ES[e.dataset.alt] = e.alt; }); ES.ariaV = $('#velas').getAttribute('aria-label'); ES.descripcion = $('meta[name=description]').content;
  const JUEGO = {
    es: { tu: 'Tú', seguir: 'Seguir con $10', doblar: a => `Doblar a $${a}`, turno: (a, n) => `Perdiste $${a}. ${['', 'La segunda', 'La tercera', 'La cuarta', 'La última'][n]} también va a perder. ¿Con cuánto entras?`,
      bien: 'Cinco pérdidas y no doblaste. Terminas en $950. Duele, pero seguiste tu plan.', mal: (v, s, d) => `Doblaste ${v} ${v === 1 ? 'vez' : 'veces'} y terminas en $${s}. Con tu plan tendrías $950. Los otros $${d} se fueron por doblar.`, otra: 'Intentarlo otra vez',
      validando: 'Revisando tu código...', si: 'Listo. Tus 11 herramientas y tu Diario de Trading están abiertos.', no: 'Ese código no funciona. Revísalo y escríbelo otra vez.', vacio: 'Escribe tu código para continuar.' },
    en: { tu: 'You', seguir: 'Stay at $10', doblar: a => `Double to $${a}`, turno: (a, n) => `You lost $${a}. ${['', 'The second trade', 'The third trade', 'The fourth trade', 'The last trade'][n]} will lose too. How much do you risk?`,
      bien: 'Five losses and you never doubled. You end at $950. It hurts, but you followed your plan.', mal: (v, s, d) => `You doubled ${v} ${v === 1 ? 'time' : 'times'} and end at $${s}. With your plan you would have $950. The other $${d} went to doubling.`, otra: 'Try again',
      validando: 'Checking your code...', si: 'Done. Your 11 tools and your Trading Journal are open.', no: 'That code does not work. Check it and type it again.', vacio: 'Type your code to continue.' },
  };
  let idioma = 'es'; try { idioma = localStorage.getItem('pt_lang') === 'en' ? 'en' : 'es'; } catch {}
  const J = () => JUEGO[idioma];
  function poner(l) {
    idioma = l; try { localStorage.setItem('pt_lang', l); } catch {}
    const d = l === 'en' ? EN : ES; document.documentElement.lang = l;
    $$('[data-i]').forEach(e => { e.textContent = d[e.dataset.i]; }); $$('[data-alt]').forEach(e => { e.alt = d[e.dataset.alt]; });
    $$('[data-en]').forEach(e => { e.dataset.es ??= e.getAttribute('src'); const s = e.dataset[l]; if (e.getAttribute('src') !== s) e.src = s; }); // la tablilla trae texto: una imagen por idioma
    $$('[data-nombre]').forEach(e => e.setAttribute('aria-label', d[e.dataset.nombre]));
    $('#velas').setAttribute('aria-label', d.ariaV); $('meta[name=description]').content = d.descripcion; $$('[data-solo]').forEach(e => { e.hidden = e.dataset.solo !== l; });
    $$('.lang-btn').forEach(b => { b.classList.toggle('active', b.dataset.lang === l); b.setAttribute('aria-pressed', b.dataset.lang === l); });
    // quien ya tiene su código ve "Abrir"; quien no, que vienen incluidas
    const dentro = Auth.isUnlocked(); if (dentro) $$('[data-i^=abrir]').forEach(e => { e.textContent = l === 'en' ? 'Open' : 'Abrir'; }); document.documentElement.classList.toggle('dentro', dentro); if (dentro) document.documentElement.classList.remove('comprar'); $('#con-el-curso').hidden = dentro;
    pintar(); acomodar();
  }
  $$('.lang-btn').forEach(b => b.addEventListener('click', () => poner(b.dataset.lang)));

  // ---------- las dos cuentas ----------
  const MAX = 320, DOBLANDO = [10, 20, 40, 80, 160]; let riesgos = DOBLANDO, jugando = false;
  function pintar(nuevas = 0) {
    const caja = $('#velas'), n = riesgos.length; let t = 0;
    caja.innerHTML = [0, 1, 2, 3, 4].map(i => {
      if (i >= n) return '<div class="dia vacio"><i></i></div>';
      const r = riesgos[i], quieto = jugando && i < n - nuevas ? ';animation:none' : '', d = jugando ? 0 : i * 130;
      const h = `<div class="dia"><i class="t" style="top:${t / MAX * 100}%;height:${r / MAX * 100}%;--d:${d}ms${quieto}"></i><i class="p" style="top:${i * 10 / MAX * 100}%;height:${10 / MAX * 100}%;--d:${d + 60}ms${quieto}"></i><b>−$${r}</b></div>`;
      t += r; return h;
    }).join('');
    const mio = 1000 - t, plan = 1000 - 10 * n, cifra = v => '$' + v.toLocaleString('en-US'); $('#saldo-tuyo').textContent = cifra(mio); $('#saldo-plan').textContent = cifra(plan);
    const fin = n === 5, ult = riesgos[n - 1], k = $('#relato');
    if (jugando) {
      $('#quien').textContent = J().tu; $('#seguir').textContent = J().seguir; $('#doblar').textContent = J().doblar(ult * 2);
      const v = riesgos.filter((r, i) => i && r > riesgos[i - 1]).length;
      k.textContent = !fin ? J().turno(ult, n) : v ? J().mal(v, mio, 950 - mio) : J().bien;
      caja.setAttribute('aria-label', k.textContent); if (fin) $('#jugar').textContent = J().otra;
    }
    $$('.tras-juego').forEach(e => { e.hidden = !(jugando && fin); }); $('.mandos').classList.toggle('dos', jugando && !fin); $('#jugar').hidden = jugando && !fin; $('#jugar').className = jugando && fin ? 'otra' : 'placa crema'; $('#seguir').hidden = $('#doblar').hidden = !jugando || fin;
  }
  // al terminar, el foco queda en la frase: seguir tocando Enter no compra ni borra el resultado
  const apostar = r => { riesgos = [...riesgos, r]; pintar(1); if (riesgos.length === 5) $('#puente').focus({ preventScroll: true }); };
  $('#jugar').addEventListener('click', () => { jugando = true; riesgos = [10]; pintar(1); $('#seguir').focus({ preventScroll: true }); });
  $('#seguir').addEventListener('click', () => apostar(10));
  $('#doblar').addEventListener('click', () => apostar(riesgos[riesgos.length - 1] * 2));

  // ---------- código de acceso ----------
  const velo = $('#modal-overlay'), campo = $('#modal-input'), aviso = $('#modal-error'), enviar = $('#modal-submit'); let antes = null, destino = null; const fondo = ['.saltar', '.cabeza', 'main', 'footer'].map($);
  const ir = t => { location.href = `herramientas/${t}/index.html`; };
  function abrir(t = null) { destino = t; antes = document.activeElement; aviso.textContent = ''; aviso.className = ''; campo.value = ''; campo.removeAttribute('aria-invalid');
    const o = (antes?.closest('button') || document.body).getBoundingClientRect(), k = $('.caja'); k.style.transformOrigin = `${o.left + o.width / 2 - k.offsetLeft}px ${o.top + o.height / 2 - k.offsetTop}px`;
    velo.classList.add('active'); document.documentElement.classList.add('fijo'); fondo.forEach(e => { e.inert = true; }); campo.focus({ preventScroll: true }); }
  function cerrar() { velo.classList.remove('active'); document.documentElement.classList.remove('fijo'); fondo.forEach(e => { e.inert = false; }); antes?.focus({ preventScroll: true }); }
  $$('[data-tool]').forEach(b => b.addEventListener('click', () => Auth.isUnlocked() ? ir(b.dataset.tool) : abrir(b.dataset.tool)));
  $$('[data-abrir-codigo]').forEach(b => b.addEventListener('click', () => Auth.isUnlocked() ? $('#tools').scrollIntoView() : abrir()));
  $('.caja').addEventListener('submit', async e => {
    e.preventDefault(); const c = campo.value.trim(); aviso.className = ''; const falla = m => { aviso.textContent = m; campo.setAttribute('aria-invalid', 'true'); campo.focus(); }; if (!c) return falla(J().vacio);
    enviar.disabled = true; aviso.textContent = J().validando; let ok = false; try { ok = await Auth.unlock(c); } catch {} enviar.disabled = false;
    if (!ok) return falla(J().no); campo.removeAttribute('aria-invalid'); poner(idioma);
    aviso.className = 'bien'; aviso.textContent = J().si; setTimeout(() => { cerrar(); destino ? ir(destino) : $('#tools').scrollIntoView(); }, 800);
  });
  $('#modal-cancel').addEventListener('click', cerrar); velo.addEventListener('click', e => { if (e.target === velo) cerrar(); });
  document.addEventListener('keydown', e => {
    if (!velo.classList.contains('active')) return; if (e.key === 'Escape') return cerrar();
    if (e.key === 'Tab') { const f = [...velo.querySelectorAll('input,button,a')], i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  });

  // ---------- movimiento ligado al desplazamiento ----------
  // Un solo reloj: cada valor persigue al desplazamiento desde donde va (sin rebote, se puede invertir en cualquier punto) y se apaga al llegar.
  const mueve = document.documentElement.classList.contains('mueve'), lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), tramo = (t, a, b) => lim((t - a) / (b - a)), suave = x => x * x * (3 - 2 * x), mez = (a, b, k) => a + (b - a) * k;
  const GEO = { ancha: { cx: .5, cy: 0.6183, w: 0.5094, h: 0.2175 }, alta: { cx: .5, cy: 0.6992, w: 0.8122, h: 0.3478 } }; // lugar de la placa dentro del cuadro
  const TOTAL = { portada: 48, cierre: 30, armar: 36 };
  const escenas = mueve ? $$('.escena').map(e => ({ e, n: e.dataset.escena, lienzo: e.querySelector('canvas'), cuadro: e.querySelector('.cuadro'), dicho: e.querySelector('.dicho'), remate: e.querySelector('.remate'), fotos: [], t: null })) : [];
  const objetos = mueve ? $$('.objeto').map(e => ({ e, img: e.firstElementChild, v: null })) : [];
  const arma = mueve ? { n: 'armar', uni: true, e: $('[data-pieza]'), lienzo: $('[data-pieza] canvas'), pasos: $$('.paso'), fotos: [], t: null } : null;
  let CABEZA = 64, forma, ancho, alto, dpr, corre = false, ultimo = 0;
  function cargar(s) { // primero el cuadro de entrada, luego uno de cada ocho, y al final el resto
    const f = s.uni ? 'uni' : forma; if (s.forma === f) return; s.forma = f; s.fotos = []; const N = TOTAL[s.n], orden = [0, N - 1]; for (const p of [8, 4, 2, 1]) for (let i = 0; i < N; i += p) if (!orden.includes(i)) orden.push(i);
    const sig = () => { const i = orden.shift(); if (i === undefined || s.forma !== f) return; const im = new Image(); im.onload = async () => { await im.decode().catch(() => 0); if (s.forma === f) { s.fotos[i] = im; s.sucio = true; despierta(); } sig(); }; im.onerror = sig; im.src = `img/seq/${s.n}-${s.uni ? '' : f + '-'}${String(i).padStart(2, '0')}.webp`; };
    for (let i = 0; i < 6; i++) sig();
  }
  function acomodar() {
    if (!mueve || !escenas.length) return; CABEZA = $('.cabeza').offsetHeight; ancho = document.documentElement.clientWidth; dpr = Math.min(devicePixelRatio || 1, 2); forma = innerWidth > innerHeight ? 'ancha' : 'alta';
    for (const s of escenas) { alto = s.cuadro.clientHeight; const W = Math.round(ancho * dpr), H = Math.round(alto * dpr); if (s.lienzo.width !== W || s.lienzo.height !== H) { s.lienzo.width = W; s.lienzo.height = H; } s.alto = alto;
      const g = GEO[forma], base = Math.max(ancho, forma === 'ancha' ? Math.min(ancho * 1.12, 1500) : 0), d = s.dicho, pone = (y, Y, holgura, tope = 1) => { const libre = Y - y, k = Math.min(tope, libre * holgura / (base * g.h), ancho * .93 / (base * g.w)); return { y: (y + Y) / 2, a: base * k }; };
      if (s.n === 'portada') { s.ini = pone(d.offsetTop + d.offsetHeight, alto, .6, 1.15); s.fin = pone(CABEZA, s.remate.offsetTop, .44); s.ini.y += alto * .01; }
      else s.ini = s.fin = pone(CABEZA, d.offsetTop, .62);
      s.sucio = true; if (s.forma && s.forma !== forma) cargar(s); }
    if (arma) { const l = arma.lienzo; l.width = Math.round(l.clientWidth * dpr); l.height = Math.round(l.clientHeight * dpr); arma.sucio = true; }
    despierta();
  }
  const cuadro = (s, t) => { const N = TOTAL[s.n], q = Math.round(t * (N - 1)); let im; for (let i = 0; i < N && !im; i++) im = s.fotos[q - i] || s.fotos[q + i]; return im; };
  // módulos: cada paso que cruza la línea de lectura pone su pieza de la placa
  function armarPlaca(k) {
    const r = arma.e.getBoundingClientRect(); if (r.top < innerHeight * 2.5 && r.bottom > -innerHeight) cargar(arma); if (r.top > innerHeight || r.bottom < 0) { arma.t = null; return false; }
    const raya = innerHeight * (innerWidth < 700 ? .9 : .7), av = arma.pasos.map(p => { const q = p.getBoundingClientRect(); return lim((raya - q.top) / Math.min(q.height * .8, innerHeight * .4)); }), meta = av.reduce((a, b) => a + b, 0) / av.length;
    const va = arma.t === null ? meta : Math.abs(meta - arma.t) < .0008 ? meta : arma.t + (meta - arma.t) * k;
    if (va !== arma.t || arma.sucio) { arma.t = va; arma.sucio = false; const im = cuadro(arma, va), l = arma.lienzo, c = l.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, l.width, l.height);
      if (im) { const e = Math.min(l.width / (im.naturalWidth * .84), l.height / (im.naturalHeight * .8)), w = im.naturalWidth * e, h = im.naturalHeight * e; c.imageSmoothingQuality = 'high'; c.drawImage(im, (l.width - w) / 2, (l.height - h) / 2, w, h); } }
    return va !== meta;
  }
  function dibuja(s) {
    const t = s.t, im = cuadro(s, t); const c = s.lienzo.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, ancho, s.alto);
    if (im) { const g = GEO[forma], k = suave(tramo(t, .08, .42)), a = mez(s.ini.a, s.fin.a, k), y = mez(s.ini.y, s.fin.y, k), h = a * im.naturalHeight / im.naturalWidth, x = ancho / 2 - a * g.cx, Y = y - h * g.cy;
      if (Y > 0) c.drawImage(im, 0, 0, im.naturalWidth, 2, x, 0, a, Y + 1); c.drawImage(im, x, Y, a, h); }
    const pon = (e, o, dy) => { if (!e) return; e.style.opacity = o; e.style.transform = `translateY(${dy}px)`; e.style.pointerEvents = o < .3 ? 'none' : ''; };
    if (s.n === 'portada') { const f = tramo(t, .04, .16); pon(s.dicho, 1 - f, -40 * f); const r = tramo(t, .56, .72); pon(s.remate, r, 24 * (1 - suave(r))); }
    else { const f = tramo(t, .52, .72); pon(s.dicho, f, 28 * (1 - suave(f))); }
  }
  function paso(ahora) {
    const dt = Math.min(.05, (ahora - ultimo) / 1000 || .016), k = 1 - Math.exp(-dt * 14); ultimo = ahora; let vivo = false;
    for (const s of escenas) { const r = s.e.getBoundingClientRect(); if (r.top < innerHeight * 2.5 && r.bottom > -innerHeight) cargar(s); if (r.top > innerHeight || r.bottom < 0) { if (s.t !== null) { s.t = null; } continue; }
      const meta = lim(-r.top / (r.height - s.alto)), va = s.t === null ? meta : Math.abs(meta - s.t) < .0008 ? meta : s.t + (meta - s.t) * k; if (va !== s.t || s.sucio) { s.t = va; s.sucio = false; dibuja(s); } if (va !== meta) vivo = true; }
    if (arma && armarPlaca(k)) vivo = true;
    for (const o of objetos) { const r = o.e.getBoundingClientRect(); if (r.top > innerHeight * 1.2 || r.bottom < 0) continue; const meta = tramo(innerHeight - r.top, 0, innerHeight * .75), va = o.v === null ? meta : Math.abs(meta - o.v) < .002 ? meta : o.v + (meta - o.v) * k;
      if (va !== o.v) { o.v = va; const e = suave(va); o.img.style.opacity = mez(.15, 1, e); o.img.style.transform = `translateY(${mez(46, 0, e)}px) scale(${mez(.86, 1, e)}) rotate(${mez(-5, 0, e)}deg)`; } if (va !== meta) vivo = true; }
    if (vivo) requestAnimationFrame(paso); else corre = false;
  }
  function despierta() { if (!mueve || corre) return; corre = true; ultimo = performance.now(); requestAnimationFrame(paso); }
  if (mueve) {
    addEventListener('scroll', despierta, { passive: true }); addEventListener('resize', acomodar); document.fonts?.ready.then(acomodar);
    const v = $('#velas'); v.classList.add('espera'); new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { v.classList.remove('espera'); o.disconnect(); } }, { threshold: .35 }).observe(v);
  }

  // con el teclado: si el botón al que se llega está en un texto escondido, la página va a la parte de la escena donde se ve
  for (const s of escenas) s.dicho.addEventListener('focusin', () => { if (+s.dicho.style.opacity < .9) scrollTo({ top: s.n === 'portada' ? 0 : s.e.offsetTop + s.e.offsetHeight - s.alto, behavior: 'instant' }); });
  // si la persona pide menos movimiento con la página abierta, se respeta en el momento
  matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', () => location.reload());
  addEventListener('pageshow', e => { if (e.persisted) poner(idioma); });

  // celular: pasada la portada, el botón de compra sube a la barra mientras no haya otro a la vista
  if ('IntersectionObserver' in window) { const ve = new Set(), o = new IntersectionObserver(es => { for (const x of es) x.isIntersecting ? ve.add(x.target) : ve.delete(x.target); document.documentElement.classList.toggle('comprar', !Auth.isUnlocked() && !ve.size && $('.portada').getBoundingClientRect().bottom < innerHeight); }, { rootMargin: '-64px 0px 0px' }); $$('main a.placa, .cuentas').forEach(e => o.observe(e)); }

  poner(idioma);
  if (location.hash === '#return-tools') { history.replaceState(null, '', location.pathname); $('#tools').scrollIntoView({ behavior: 'instant' }); }
})();
