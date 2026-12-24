(() => {
  'use strict';

  /* As animações só ligam se este arquivo carregar e rodar inteiro; sem ele, tudo fica visível e parado. */
  const raiz = document.documentElement;
  raiz.classList.add('js');
  try { inicia(); } catch (e) { raiz.classList.remove('js'); throw e; }

  function inicia() {

  const WHATS = '5598988186263';
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fixado = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 34rem)');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const limita = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Motor: um único requestAnimationFrame, que dorme quando nada se move ---------- */
  const molas = [];
  let quadro = 0, antes = 0;
  const acorda = () => { if (!quadro && !parado) { antes = performance.now(); quadro = requestAnimationFrame(passo); } };
  function passo(agora) {
    const dt = Math.min(0.033, (agora - antes) / 1000); antes = agora;
    let vivo = false;
    for (const m of molas) vivo = m(dt) || vivo;
    quadro = vivo ? requestAnimationFrame(passo) : 0;
  }

  /* ---------- Placas penduradas: pêndulos ---------- */
  const placas = $$('.pendura').map((el, i) => {
    const p = { el, ang: 0, vel: 0 };
    molas.push((dt) => {
      if (!p.ang && !p.vel) return false;
      p.vel += (-24 * p.ang - 1.7 * p.vel) * dt;
      p.ang = limita(p.ang + p.vel * dt, -7, 7);
      if (Math.abs(p.ang) < 0.05 && Math.abs(p.vel) < 0.4) p.ang = p.vel = 0;
      el.style.setProperty('--ang', p.ang.toFixed(2) + 'deg');
      return p.ang !== 0 || p.vel !== 0;
    });
    el.addEventListener('pointerenter', (e) => { p.vel += limita(e.movementX * 4, -26, 26) || 14; acorda(); });
    if (!parado) { p.ang = -5 - i * 0.6; el.style.setProperty('--ang', p.ang + 'deg'); }
    return p;
  });

  /* ---------- Rede: listras finas entre curvas que partem dos mesmos punhos ---------- */
  const redeEl = $('[data-rede]');
  const rede = redeEl && montaRede(redeEl, $('.varanda__texto'));
  function montaRede(el, texto) {
    const svg = $('svg', el), NS = 'http://www.w3.org/2000/svg';
    const cria = (tag, attrs, pai = svg) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); pai.append(n); return n; };
    /* [largura, cor] da borda ao meio; a outra metade é espelhada */
    const MEIA = [
      [3, '--p-agua'], [0.7, '--algodao'], [1.6, '--p-agua'], [0.7, '--algodao'], [6, '--areia'], [0.6, '--algodao'], [1.4, '--p-telha'], [2.2, '--p-ocre'], [1.4, '--p-telha'],
      [0.6, '--algodao'], [9, '--areia'], [0.7, '--p-ocre'], [1.2, '--areia'], [0.7, '--p-ocre'], [7, '--areia-escura'], [0.7, '--algodao'], [2.4, '--p-agua'], [0.7, '--algodao']
    ];
    const listras = [...MEIA, [10, '--areia'], ...[...MEIA].reverse()];
    const total = listras.reduce((n, [l]) => n + l, 0);
    const defs = cria('defs', {});
    const luz = cria('linearGradient', { id: 'rede-luz', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    cria('stop', { offset: '0.35', 'stop-opacity': 0, style: 'stop-color: var(--carvao)' }, luz);
    cria('stop', { offset: '1', 'stop-opacity': 0.42, style: 'stop-color: var(--carvao)' }, luz);
    const cordas = cria('path', { fill: 'none', 'stroke-width': 1, style: 'stroke: var(--madeira)' });
    const franja = cria('path', { fill: 'none', 'stroke-width': 1.25, 'stroke-linecap': 'round', style: 'stroke: var(--algodao)' });
    /* Wi-Fi: um nó e três fios que saem de trás da rede e se curvam em sinal. k é o raio de cada um; o nó é o 0 */
    const sinal = cria('g', { fill: 'none', 'stroke-linecap': 'round' });
    const fios = [0, 0.4, 0.7, 1].map((k) => ({
      k, r: parado ? 1 : 0, v: 0, alvo: parado ? 1 : 0, espera: 0, toque: 0,
      n: k ? ['--areia', '--p-ocre'].map((cor) => cria('path', { style: `stroke: var(${cor})` }, sinal)) : [cria('circle', { style: 'fill: var(--areia)' }, sinal)]
    }));
    const emite = (vao, toque) => { fios.forEach((f, i) => { f.espera = 0.001 + i * vao; f.toque = toque; }); acorda(); };
    let soma = 0;
    const faixas = listras.map(([l, cor]) => { const a = soma / total; soma += l; return { a, b: soma / total, n: cria('path', { style: `fill: var(${cor})` }) }; });
    const sombra = cria('path', { fill: 'url(#rede-luz)' });

    const s = { x: 0, y: 0, vx: 0, vy: 0, W: 0, H: 0, R: 0, vista: false };
    const mede = () => {
      s.W = el.clientWidth; s.H = el.clientHeight;
      const livre = s.H * 0.54 - Math.max(0, texto.getBoundingClientRect().bottom - el.getBoundingClientRect().top);
      s.R = limita((livre - 28) / 1.3, 36, 136);
      fios.forEach(({ k, n }) => { if (k) { n[0].setAttribute('stroke-width', s.R * 0.13); n[1].setAttribute('stroke-width', s.R * 0.022); } else n[0].setAttribute('r', s.R * 0.1); });
      svg.setAttribute('viewBox', `0 0 ${s.W} ${s.H}`); desenha();
    };
    function desenhaSinal() {
      const { W, H, R } = s, X = W / 2 + s.x * 0.35, borda = H * 0.54 + s.y * 0.25, inclina = limita(s.x * 0.06 - s.vx * 0.025, -R * 0.2, R * 0.2);
      /* arco de 90 graus em uma curva só; em r = 0 o fio está deitado na borda, escondido pelo pano */
      const ARCO = [[-0.7071, -0.7071], [-0.3166, -1.0976], [0.3166, -1.0976], [0.7071, -0.7071]];
      for (const { k, r, n } of fios) {
        const ponto = ([a, b]) => { const de = borda + R * 0.14, ate = borda - R * 0.2 + b * k * R; return `${(X + (a * R + inclina * r) * k).toFixed(1)} ${(de + (ate - de) * r).toFixed(1)}`; };
        if (k) { const [p, q, t, u] = ARCO.map(ponto); n.forEach((c) => c.setAttribute('d', `M${p}C${q} ${t} ${u}`)); }
        else { const [cx, cy] = ponto([0, 0]).split(' '); n[0].setAttribute('cx', cx); n[0].setAttribute('cy', cy); }
      }
    }
    function moveSinal(dt) {
      let vivo = false;
      for (const f of fios) {
        if (f.espera > 0 && (f.espera -= dt) <= 0) { f.alvo = 1; f.v += f.toque; }
        f.v += (90 * (f.alvo - f.r) - 11.5 * f.v) * dt; f.r += f.v * dt;
        if (Math.abs(f.alvo - f.r) < 0.002 && Math.abs(f.v) < 0.02) { f.r = f.alvo; f.v = 0; }
        vivo = vivo || f.espera > 0 || f.v !== 0;
      }
      return vivo;
    }
    function desenha() {
      const { W, H, x, y } = s;
      const ax = W * 0.05, bx = W * 0.95, py = H * 0.1, m = W / 2;
      const cy = (t) => (0.98 + t * 0.6) * H + y * (0.5 + t * 0.7);
      const cx = (t) => m + x * (0.7 + t * 0.7);
      const faixa = (a, b) => `M${ax} ${py}Q${cx(a).toFixed(1)} ${cy(a).toFixed(1)} ${bx} ${py}Q${cx(b).toFixed(1)} ${cy(b).toFixed(1)} ${ax} ${py}Z`;
      for (const f of faixas) f.n.setAttribute('d', faixa(f.a, Math.min(1, f.b + 0.004)));
      sombra.setAttribute('d', faixa(0, 1));
      let c = '';
      for (let i = 0; i < 9; i++) { const t = (i - 4) * H * 0.012; c += `M${ax + 6} ${py}L${-30} ${-H * 0.06 + t}M${bx - 6} ${py}L${W + 30} ${-H * 0.06 + t}`; }
      cordas.setAttribute('d', c);
      const passos = Math.round(limita(W / 6.5, 56, 240)), inc = limita(-s.vx * 0.03 + x * 0.05, -10, 10), comp = H * 0.05;
      let d = '';
      for (let i = 2; i <= passos - 2; i++) {
        const t = i / passos, u = 1 - t;
        const X = u * u * ax + 2 * u * t * cx(1) + t * t * bx, Y = u * u * py + 2 * u * t * cy(1) + t * t * py;
        d += `M${X.toFixed(1)} ${(Y - 2).toFixed(1)}l${inc.toFixed(1)} ${(comp * (0.45 + 2.2 * t * u)).toFixed(1)}`;
      }
      franja.setAttribute('d', d);
      desenhaSinal();
    }
    molas.push((dt) => {
      if (!s.vista) return false;
      if (!moveSinal(dt) && !s.x && !s.y && !s.vx && !s.vy) return false;
      s.vx += (-7 * s.x - 0.75 * s.vx) * dt; s.vy += (-26 * s.y - 2.6 * s.vy) * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (Math.abs(s.x) + Math.abs(s.y) < 0.4 && Math.abs(s.vx) + Math.abs(s.vy) < 2) s.x = s.y = s.vx = s.vy = 0;
      desenha();
      return true;
    });
    const empurra = (dx, dy) => { const teto = s.W * 0.32; s.vx = limita(s.vx + dx, -teto, teto); s.vy = limita(s.vy + dy, -s.H, s.H); acorda(); };
    el.addEventListener('pointermove', (e) => empurra(limita(e.movementX, -60, 60) * 1.6, limita(e.movementY, -40, 40) * 0.8));
    el.addEventListener('pointerdown', (e) => empurra((e.offsetX < s.W / 2 ? 1 : -1) * s.W * 0.26, s.H * 0.14));
    el.addEventListener('pointerdown', () => { if (fios[0].alvo) emite(0.09, 2.2); });
    new IntersectionObserver(([e]) => { const entrou = e.isIntersecting && !s.vista; s.vista = e.isIntersecting; if (entrou) empurra(s.W * 0.2, 0); }, { threshold: 0.2 }).observe(el);
    const sobe = new IntersectionObserver(([e]) => { if (e.isIntersecting) { sobe.disconnect(); if (!parado) emite(0.17, 0); } }, { threshold: 0.5 });
    sobe.observe(el);
    const medidor = new ResizeObserver(mede);
    medidor.observe(el); medidor.observe(texto);
    mede();
    return { empurra, s };
  }

  /* ---------- Rolagem ---------- */
  const dunas = $$('[data-duna]').map((n) => ({ n, f: +n.dataset.duna, p: +n.dataset.periodo }));
  const abertura = $('.abertura'), recado = $('.recado'), cenas = $$('.cena');
  const atalhos = $$('[data-atalho]'), reservar = $('#reservar');
  let y0 = scrollY, pendente = false, cenaAtual = -1;

  function rola() {
    pendente = false;
    const y = scrollY, dy = y - y0, vh = innerHeight; y0 = y;

    const passou = y > abertura.offsetHeight * 0.75;
    const naReserva = reservar.getBoundingClientRect().top < vh * 0.55;
    atalhos.forEach((a) => a.classList.toggle('is-visivel', passou && !naReserva));

    if (parado) return;

    if (y < abertura.offsetHeight) for (const d of dunas) d.n.setAttribute('transform', `translate(${((y * d.f) % d.p).toFixed(1)} 0)`);

    const r = recado.getBoundingClientRect();
    if (r.top < vh * 0.45 && r.bottom > 0) {
      const p = limita(-r.top / Math.max(1, r.height - vh), 0, 0.999);
      const alvo = Math.floor(p * cenas.length);
      if (alvo !== cenaAtual) {
        cenaAtual = alvo;
        recado.dataset.cena = alvo;
        cenas.forEach((c, i) => { c.classList.toggle('is-ativa', i === alvo); c.classList.toggle('is-depois', i < alvo); });
        sincronizaVideos();
      }
    }

    if (dy) {
      const sopro = limita(dy, -50, 50);
      placas.forEach((q, i) => { q.vel += sopro * (0.14 + (i % 3) * 0.03); });
      if (rede && rede.s.vista) rede.empurra(sopro * 1.1, sopro * 0.9);
      acorda();
    }
  }
  addEventListener('scroll', () => { if (!pendente) { pendente = true; requestAnimationFrame(rola); } }, { passive: true });
  addEventListener('resize', rola);
  fixado.addEventListener('change', () => sincronizaVideos());

  /* ---------- Mosaicos: as peças chegam de fora e se encaixam ---------- */
  const encaixa = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); encaixa.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
  $$('[data-encaixe]').forEach((el) => encaixa.observe(el));

  /* ---------- Vídeos: a capa carrega perto da tela; só toca o que está visível, sempre com botão de pausa ---------- */
  const capas = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.poster = e.target.dataset.poster; capas.unobserve(e.target); } }), { rootMargin: '500px 0px' });
  $$('video[data-poster]').forEach((v) => { v.controls = false; capas.observe(v); });
  const grupos = $$('[data-pausa]').map((btn) => {
    const caixa = btn.closest('.recado, .peca');
    const g = { caixa, btn, videos: $$('video', caixa), vista: false, pausado: parado, rotulo: btn.textContent.replace('Pausar ', '') };
    btn.addEventListener('click', () => { g.pausado = !g.pausado; sincronizaVideos(); });
    new IntersectionObserver(([e]) => { g.vista = e.isIntersecting; sincronizaVideos(); }).observe(caixa);
    return g;
  });
  function sincronizaVideos() {
    for (const g of grupos) {
      g.btn.textContent = (g.pausado ? 'Reproduzir ' : 'Pausar ') + g.rotulo;
      for (const v of g.videos) {
        const cena = v.closest('.cena');
        const toca = g.vista && !g.pausado && (!cena || !fixado.matches || cena.classList.contains('is-ativa'));
        if (toca) v.play().catch(() => {}); else v.pause();
      }
    }
  }

  /* ---------- Pedido pelo WhatsApp ---------- */
  const form = $('.pedido'), aviso = $('#aviso'), previa = $('[data-mensagem]'), enviar = $('[data-enviar]'), anuncio = $('[data-anuncio]');
  const { chegada, saida, pessoas } = form.elements;
  const campoSaida = $('[data-campo-saida]'), dicaPessoas = $('#pessoas-dica'), menos = $('[data-passo="-1"]');
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const hoje = iso(new Date());
  const seguinte = (dia) => { const d = new Date(dia + 'T12:00'); d.setDate(d.getDate() + 1); return iso(d); };
  const br = (dia) => dia.split('-').reverse().join('/');
  const link = (texto) => `https://wa.me/${WHATS}?text=${encodeURIComponent(texto)}`;
  const quantas = () => limita(parseInt(pessoas.value, 10) || 1, 1, 99);
  const CHAVE = 'chale-pedido';
  let relogio = 0;

  /* Devolve [campo, aviso] ou null. `enviando` cobra o que só faz falta na hora de mandar. */
  function confere(tipo, enviando) {
    const festa = tipo === 'Aniversário', c = chegada.value, s = festa ? '' : saida.value;
    if (c && c < hoje) return [chegada, `A ${festa ? 'data da festa' : 'chegada'} precisa ser de hoje em diante.`];
    if (s && s < hoje) return [saida, 'A saída precisa ser de hoje em diante.'];
    if (c && s && s < c) return [saida, 'A saída está antes da chegada. Confira as datas.'];
    if (c && s === c && tipo !== 'Diária') return [saida, 'Chegada e saída estão no mesmo dia. Confira a saída.'];
    if (s && !c && enviando) return [chegada, 'Falta escolher a data de chegada.'];
    return null;
  }

  function atualiza(enviando = false) {
    const tipo = form.elements.tipo.value, festa = tipo === 'Aniversário', n = quantas();
    $('label[for="chegada"]').textContent = festa ? 'Data da festa' : 'Chegada';
    $('label[for="pessoas"]').textContent = festa ? 'Convidados' : 'Pessoas';
    campoSaida.hidden = festa;
    dicaPessoas.hidden = festa;
    chegada.min = hoje;
    saida.min = !chegada.value || chegada.value < hoje ? hoje : tipo === 'Diária' ? chegada.value : seguinte(chegada.value);

    const erro = confere(tipo, enviando);
    if (aviso.textContent !== (erro ? erro[1] : '')) aviso.textContent = erro ? erro[1] : '';
    for (const campo of [chegada, saida]) campo.setAttribute('aria-invalid', String(!!erro && erro[0] === campo));
    const data = (campo) => (erro && erro[0] === campo ? 'confira a data' : campo.value ? br(campo.value) : 'a combinar');

    const linhas = ['Olá! Vi o site do Chalé Areia Vermelha e quero reservar.', '', `Tipo: ${tipo || 'quero entender as opções'}`];
    linhas.push(`${festa ? 'Data da festa' : 'Chegada'}: ${data(chegada)}`);
    if (!festa && saida.value) linhas.push(`Saída: ${data(saida)}`);
    linhas.push(`${festa ? 'Convidados' : 'Pessoas'}: ${n}`);
    const texto = linhas.join('\n');
    if (previa.textContent !== texto) {
      previa.textContent = texto;
      clearTimeout(relogio);
      if (pronto) relogio = setTimeout(() => { anuncio.textContent = 'Mensagem atualizada. ' + linhas.slice(2).join(', ') + '.'; }, 900);
    }
    enviar.href = link(texto);
    menos.setAttribute('aria-disabled', String(n <= 1));
    try { sessionStorage.setItem(CHAVE, JSON.stringify({ tipo, chegada: chegada.value, saida: saida.value, pessoas: n })); } catch (e) { /* navegação privada: segue sem guardar */ }
    return erro;
  }
  const tentaEnviar = () => { const erro = atualiza(true); if (erro) erro[0].focus(); return !erro; };

  let pronto = false;
  try {
    const g = JSON.parse(sessionStorage.getItem(CHAVE) || 'null');
    if (g) { if (g.tipo) form.elements.tipo.value = g.tipo; chegada.value = g.chegada || ''; saida.value = g.saida || ''; pessoas.value = limita(+g.pessoas || 2, 1, 99); }
  } catch (e) { /* nada guardado */ }

  form.addEventListener('input', () => { if (+pessoas.value > 99) pessoas.value = 99; atualiza(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); if (tentaEnviar()) enviar.focus(); });
  pessoas.addEventListener('blur', () => { pessoas.value = quantas(); atualiza(); });
  $$('[data-passo]').forEach((b) => b.addEventListener('click', () => { pessoas.value = limita(quantas() + +b.dataset.passo, 1, 99); atualiza(); }));
  enviar.addEventListener('click', (e) => { if (!tentaEnviar()) e.preventDefault(); });
  $$('[data-tipo]').forEach((a) => a.addEventListener('click', () => { form.elements.tipo.value = a.dataset.tipo; atualiza(); }));

  atualiza();
  pronto = true;
  rola();
  acorda();
  }
})();
