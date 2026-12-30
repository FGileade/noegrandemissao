/* Padrão Gileade Games nas telas do jogo (30/12/2026).
 * Roda antes do código de cada fase e liga a fase à casca (window.NoeCasca, em /gileade/casca.js):
 * pausa de verdade, 60 quadros por segundo em qualquer tela, imagem nítida em Full HD e 4K,
 * progresso guardado pela casca (convidado não grava no aparelho), dicas conforme o controle em uso. */
(function (global) {
  'use strict';
  const CHAVE = 'noe_progress';
  let casca = null;
  try { if (global.parent && global.parent !== global) casca = global.parent.NoeCasca || null; } catch { casca = null; }

  // ------------------------------------------------------------------ progresso
  const listas = ['completed', 'unlocked', 'rescued', 'secretsDiscovered', 'secretsCompleted'];
  const objeto = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  function ler(texto) {
    try { return objeto(JSON.parse(texto || '{}')); } catch { return {}; }
  }
  /** Junta o que a fase gravou ao que já existia: nada conquistado se perde quando a fase regrava só uma parte. */
  function juntar(antes, novo) {
    const r = { ...antes, ...novo };
    for (const l of listas) {
      const a = Array.isArray(antes[l]) ? antes[l] : [];
      const b = Array.isArray(novo[l]) ? novo[l] : [];
      if (a.length || b.length) r[l] = Array.from(new Set([...a, ...b]));
    }
    const sa = objeto(antes.stageStats), sb = objeto(novo.stageStats);
    const stats = {};
    for (const c of new Set([...Object.keys(sa), ...Object.keys(sb)])) {
      const x = objeto(sa[c]), y = objeto(sb[c]);
      stats[c] = { ...x, ...y };
      for (const n of ['stars', 'scrolls', 'leaf']) stats[c][n] = Math.max(Number(x[n]) || 0, Number(y[n]) || 0);
    }
    if (Object.keys(stats).length) r.stageStats = stats;
    return r;
  }
  let avulso = '{}'; // tela aberta fora da casca: fica só na memória
  const lerTexto = () => (casca ? casca.lerProgresso() : avulso);
  const gravarTexto = (t) => { if (casca) casca.gravarProgresso(t); else avulso = t; };
  if (global.Storage) {
    const p = global.Storage.prototype;
    const { getItem, setItem, removeItem } = p;
    p.getItem = function (k) { return k === CHAVE ? lerTexto() : getItem.call(this, k); };
    p.setItem = function (k, v) {
      if (k !== CHAVE) return setItem.call(this, k, v);
      gravarTexto(JSON.stringify(juntar(ler(lerTexto()), ler(v))));
    };
    p.removeItem = function (k) { if (k === CHAVE) gravarTexto('{}'); else removeItem.call(this, k); };
  }

  // ------------------------------------------------------------------ quadros e pausa
  const quadroNativo = global.requestAnimationFrame.bind(global);
  let fila = new Map();
  let proximoId = 1;
  let proximo = 0;
  let pausado = !!(casca && casca.pausado());
  let lentos = 0, medidos = 0, ultimoQuadro = 0;
  const ajudaAberta = () => { const d = document.getElementById('helpModal'); return !!(d && d.open); };
  global.requestAnimationFrame = (f) => { const id = proximoId++; fila.set(id, f); return id; };
  global.cancelAnimationFrame = (id) => { fila.delete(id); };
  function bater(t) {
    quadroNativo(bater);
    if (pausado || ajudaAberta()) { ultimoQuadro = 0; return; }
    // As fases contam o tempo em quadros: em telas de 90, 120 ou 144 Hz elas correriam rápido demais.
    if (t < proximo - 2) return;
    proximo = Math.max(proximo + 1000 / 60, t - 1000 / 60);
    medir(t);
    ajustarTelas();
    const agora = fila;
    fila = new Map();
    for (const f of agora.values()) { try { f(t); } catch (e) { global.console && console.error(e); } }
  }
  quadroNativo(bater);

  // ------------------------------------------------------------------ nitidez
  const PRINCIPAIS = ['gameCanvas', 'mapCanvas', 'arkCanvas', 'blueprintCanvas'];
  const telas = [];
  let reducao = 0;
  function medir(t) {
    if (ultimoQuadro) {
      const d = t - ultimoQuadro;
      if (d < 250) { medidos++; if (d > 24) lentos++; }
      if (medidos >= 180) {
        // Qualidade Automática: se o aparelho não acompanha, a imagem fica mais leve.
        if (lentos > 90 && reducao < 3 && qualidade() === 'auto') { reducao++; telas.forEach((x) => { x.velho = true; }); }
        medidos = 0; lentos = 0;
      }
    }
    ultimoQuadro = t;
  }
  const qualidade = () => (casca ? casca.qualidade() : 'auto');
  function escalaPara(tela) {
    const q = qualidade();
    if (q === 'leve') return 1;
    const r = tela.canvas.getBoundingClientRect();
    const largura = Math.min(r.width, (r.height * tela.w) / tela.h) || tela.w;
    const toque = !!(casca && casca.deToque());
    const densidade = Math.min(global.devicePixelRatio || 1, toque ? 2 : 4);
    const precisa = Math.ceil((largura * densidade) / tela.w - 0.12);
    const teto = toque ? 2 : 4;
    if (q === 'alta') return Math.max(2, Math.min(teto, precisa));
    return Math.max(1, Math.min(teto, precisa) - reducao);
  }
  function ajustarTelas() {
    for (const x of telas) {
      if (!x.velho) continue;
      x.velho = false;
      const k = escalaPara(x);
      if (k !== x.k) {
        const suave = x.ctx.imageSmoothingEnabled;
        x.k = k;
        x.largura.set.call(x.canvas, x.w * k);
        x.altura.set.call(x.canvas, x.h * k);
        x.ctx.scale(k, k);
        x.ctx.imageSmoothingEnabled = suave;
      }
      const real = x.canvas.getBoundingClientRect().width * (global.devicePixelRatio || 1) / (x.w * k);
      const inteiro = real >= 0.98 && Math.abs(real - Math.round(real)) < 0.02;
      x.canvas.style.setProperty('image-rendering', inteiro ? 'pixelated' : 'auto', 'important');
    }
  }
  if (global.HTMLCanvasElement) {
    const p = global.HTMLCanvasElement.prototype;
    const { getContext } = p;
    const largura = Object.getOwnPropertyDescriptor(p, 'width');
    const altura = Object.getOwnPropertyDescriptor(p, 'height');
    p.getContext = function (tipo, ...resto) {
      const ctx = getContext.call(this, tipo, ...resto);
      if (tipo === '2d' && ctx && PRINCIPAIS.includes(this.id) && !telas.some((x) => x.canvas === this)) {
        // Para a fase, a tela continua com 960x540; por baixo ela tem os pontos que o monitor pede.
        const w = this.width, h = this.height;
        telas.push({ canvas: this, ctx, w, h, k: 1, velho: true, largura, altura });
        Object.defineProperty(this, 'width', { configurable: true, get: () => w, set: () => {} });
        Object.defineProperty(this, 'height', { configurable: true, get: () => h, set: () => {} });
        for (const nome of ['fillText', 'strokeText']) {
          const original = ctx[nome];
          ctx[nome] = function (texto, ...r) { return original.call(this, dica(texto), ...r); };
        }
      }
      return ctx;
    };
  }
  const envelhecer = () => telas.forEach((x) => { x.velho = true; });
  global.addEventListener('resize', envelhecer);
  global.addEventListener('load', envelhecer);

  // ------------------------------------------------------------------ dicas conforme o que está em uso
  const entrada = () => (casca ? casca.entrada() : 'teclado');
  function dica(texto) {
    if (typeof texto !== 'string' || entrada() === 'teclado' || !/[EQ]|Shift|Espaço/.test(texto)) return texto;
    const n = casca.nomes();
    return texto
      .replace(/\bE\s?\/\s?Q\b/g, `${n.x}/${n.y}`)
      .replace(/^E$/, n.x).replace(/^Q$/, n.y)
      .replace(/AÇÃO \(E\)/g, n.x)
      .replace(/\(E\)/g, `(${n.x})`).replace(/\(Q\)/g, `(${n.y})`).replace(/\(Shift\)/g, `(${n.b})`)
      .replace(/\b([Uu]se|[Pp]ressione|[Aa]perte|[Cc]om)( o| a)? E\b/g, `$1$2 ${n.x}`)
      .replace(/\b([Uu]se|[Pp]ressione|[Aa]perte|[Cc]om)( o| a)? Q\b/g, `$1$2 ${n.y}`)
      .replace(/Espaço/g, n.a);
  }
  function trocarDica(no) {
    for (const t of Array.from(no.childNodes)) {
      if (t.nodeType === 3) { const novo = dica(t.data); if (novo !== t.data) t.data = novo; }
      else if (t.nodeType === 1) trocarDica(t);
    }
  }

  // ------------------------------------------------------------------ troca de tela sem encher o histórico
  function ir(endereco) {
    if (casca) casca.carregando();
    global.location.replace(endereco);
  }
  global.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button) return;
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.target === '_blank' || a.origin !== global.location.origin) return;
    e.preventDefault();
    if (a.getAttribute('href') !== '#') ir(a.href);
  });
  // Recomeçar do zero apaga tudo: pergunta antes.
  let confirmado = false;
  global.addEventListener('click', (e) => {
    const b = e.target && e.target.closest ? e.target.closest('#btnResetProgress') : null;
    if (!b || confirmado || !casca) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    casca.confirmar('Recomeçar a jornada?', 'Os animais resgatados e as estrelas desta partida serão apagados.', 'Recomeçar', () => {
      confirmado = true;
      b.click();
      confirmado = false;
    });
  }, true);

  // ------------------------------------------------------------------ vida, derrota e fase concluída
  const vibrar = (nome) => { try { if (casca) casca.vibrar(nome); else if (global.NoeCore) global.NoeCore.haptic(nome); } catch { /* sem vibração */ } };
  let ultimoDano = -1e9;
  let vida = null;
  function contarVida() {
    const hp = document.getElementById('hpText');
    if (hp) { const m = /(\d+)/.exec(hp.textContent); return m ? Number(m[1]) : null; }
    const caixa = document.getElementById('heartsContainer');
    const c = caixa ? Array.from(caixa.children).slice(0, 3) : [1, 2, 3].map((i) => document.getElementById('heart-' + i)).filter(Boolean);
    if (!c.length) return null;
    return c.filter((x) => !(x.style.opacity && Number(x.style.opacity) < 0.5) && !/text-dark-outline/.test(x.className)).length;
  }
  function conferirVida() {
    const agora = contarVida();
    if (agora === null) return;
    const antes = vida;
    vida = agora;
    if (antes === null || agora === antes) return;
    const recente = performance.now() - ultimoDano < 120;
    if (agora === 0 || (antes === 1 && agora === 3 && recente)) {
      vibrar('damage');
      if (casca) setTimeout(() => casca.derrota(), agora === 0 ? 750 : 350);
    } else if (agora < antes) vibrar('damage');
  }
  setInterval(() => { if (vida === 1 && !pausado && !document.hidden && !document.querySelector('dialog[open]')) vibrar('lowhp'); }, 2000);

  function codigoDaFase() {
    const h = document.querySelector('#stageTitle, #stageTitleText, #stageHeaderTitle, body > header h1');
    const m = h && document.getElementById('gameCanvas') ? /([1-5])\s*-\s*([1-5S])/.exec(h.textContent) : null;
    return m ? `${m[1]}-${m[2]}` : null;
  }
  function numero(...ids) {
    for (const id of ids) {
      const no = document.getElementById(id);
      const m = no && /(\d+)\s*\/\s*\d+/.exec(no.textContent);
      if (m) return Number(m[1]);
    }
    return 0;
  }
  const estrelas = (frag, folha) => (frag >= 3 && folha >= 1 ? 3 : frag >= 3 ? 2 : 1);
  let ultimaVitoria = 0;
  function faseConcluida() {
    if (Date.now() - ultimaVitoria < 600) return;
    ultimaVitoria = Date.now();
    const codigo = codigoDaFase();
    vibrar('victory');
    if (codigo && !codigo.endsWith('S')) {
      const frag = numero('scrollsCount', 'scrollCountText', 'sumScrolls');
      const folha = numero('leafCount', 'leafCountText', 'sumLeaf');
      const mostradas = ((document.getElementById('victoryStars') || {}).textContent || '').split('⭐').length - 1;
      const total = mostradas > 0 ? mostradas : estrelas(frag, folha);
      global.localStorage.setItem(CHAVE, JSON.stringify({ stageStats: { [codigo]: { stars: total, scrolls: frag, leaf: folha } } }));
      const texto = document.getElementById('victoryDesc');
      if (texto && !document.getElementById('victoryStars') && !/★/.test(texto.textContent)) texto.textContent += ` ${'★'.repeat(total)}${'☆'.repeat(3 - total)}`;
    }
    if (casca) casca.faseConcluida(codigo);
    // Quem joga com controle ou teclado já encontra o botão principal em foco.
    setTimeout(() => {
      const raiz = document.querySelector('#victoryModal, #winOverlay');
      const b = raiz && Array.from(raiz.querySelectorAll('#btnNextStageLink, #btnNextStageModal, #btnVictoryNext, #btnNextWorldLink, #btnGoBoss, [data-component-variant="primary"]'))
        .find((x) => !x.hidden && x.getClientRects().length);
      if (b) { b.focus({ preventScroll: true }); if (entrada() !== 'toque' && global.NoeCore) global.NoeCore.focar(b); }
    }, 60);
  }
  if (global.HTMLDialogElement) {
    const { showModal } = global.HTMLDialogElement.prototype;
    global.HTMLDialogElement.prototype.showModal = function () {
      if (this.open) return;
      showModal.call(this);
      // Encolhe até caber na moldura do celular e cresce em Full HD e 4K
      if (casca) {
        this.style.zoom = '';
        this.style.removeProperty('--z');
        const z = Math.min((global.innerHeight * 0.92) / this.scrollHeight, (global.innerWidth * 0.94) / this.offsetWidth, global.innerHeight / 540 > 1 ? global.innerHeight / 540 : 1);
        if (z > 0) { this.style.setProperty('--z', String(Math.max(0.66, z))); this.style.zoom = String(Math.max(0.66, z)); }
        this.scrollTop = 0;
      }
      if (this.id === 'victoryModal') faseConcluida();
    };
  }

  if (casca && document.head) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/gileade/ajuste-telas.css';
    document.head.append(css);
  }
  document.addEventListener('DOMContentLoaded', () => {
    vida = contarVida();
    const observar = (no, f, op) => { if (no) new MutationObserver(f).observe(no, op); };
    const tudo = { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] };
    observar(document.getElementById('heartsContainer') || document.getElementById('hpText') || (document.getElementById('heart-1') || {}).parentNode, conferirVida, tudo);
    for (const id of ['toastBanner', 'gameToast', 'mapToast', 'objectiveText']) {
      const no = document.getElementById(id);
      if (!no) continue;
      trocarDica(no);
      observar(no, () => trocarDica(no), { subtree: true, childList: true, characterData: true });
    }
    const v = document.getElementById('victoryModal');
    if (v && v.tagName !== 'DIALOG') observar(v, () => { if (!v.hidden) faseConcluida(); }, { attributes: true, attributeFilter: ['hidden'] });
    const w = document.getElementById('winOverlay');
    if (w) observar(w, () => { if (w.classList.contains('show')) faseConcluida(); }, { attributes: true, attributeFilter: ['class'] });
    const avisar = () => { const c = codigoDaFase(); if (c && casca) casca.faseAtual(c); };
    avisar();
    observar(document.querySelector('#stageTitle, #stageTitleText, #stageHeaderTitle, body > header h1'), avisar, { subtree: true, childList: true, characterData: true });
  });

  global.NoePadrao = {
    casca,
    juntar, dica, estrelas, ir,
    quadroNativo,
    pausado: () => pausado,
    pausar(sim) {
      pausado = !!sim;
      if (global.NoeCore) global.NoeCore.pausarSom(pausado);
    },
    mudouImagem: () => { reducao = 0; envelhecer(); },
    mudouEntrada: () => { for (const id of ['toastBanner', 'gameToast', 'mapToast', 'objectiveText']) { const n = document.getElementById(id); if (n) trocarDica(n); } },
    dano: () => { ultimoDano = performance.now(); },
    vitoriaHa: () => Date.now() - ultimaVitoria
  };
})(window);

/* Shared physics, stomp, hitstop, boss telegraph/FSM, secret progress,
 * multi-voice per-stage Web Audio soundtrack, rich SFX & haptics core
 * for Noé: A Grande Missão (all 25 main stages + 5 secret sub-stages + menus). */
(function (global) {
  'use strict';

  const PROGRESS_KEY = 'noe_progress';
  const MUTE_KEY = 'noe_audio_muted';
  const COYOTE_FRAMES = 7;   // ~116 ms at 60 fps
  const BUFFER_FRAMES = 8;   // ~133 ms at 60 fps

  let _audioCtx = null;
  let _musicGain = null;
  let _musicFilter = null;
  let _sfxGain = null;
  let _noiseBuf = null;
  let _hitstopFrames = 0;

  const Padrao = global.NoePadrao;
  const NativeAudio = global.AudioContext || global.webkitAudioContext;
  let _soundPaused = !!(Padrao && Padrao.pausado());
  // Volumes de Configurações (0 a 1), separados para música e efeitos
  let _volMusic = 1, _volSfx = 1;
  try { if (Padrao && Padrao.casca) { const v = Padrao.casca.volumes(); _volMusic = v.musica; _volSfx = v.efeitos; } } catch {}

  let _muted = false;
  try { _muted = localStorage.getItem(MUTE_KEY) === '1'; } catch {}

  let _activeTrackId = null;
  let _wantedTrackId = null;
  let _bgmTimer = null;
  let _bgmNextTime = 0;
  let _bgmStep = 0;
  let _coinCombo = 0;
  let _coinTimer = null;

  // ---------------------------------------------------------------------------
  // Musical note helpers & rich procedural soundtrack library (31 unique tracks)
  // ---------------------------------------------------------------------------
  const NOTE = {
    R: 0,
    A2: 110.00, Bb2: 116.54, B2: 123.47,
    C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Gs3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
    C6: 1046.50, D6: 1174.66, E6: 1318.51, Fs6: 1479.98, G6: 1567.98
  };

  function seq(names) {
    return names.split(/\s+/).filter(Boolean).map(n => NOTE[n] !== undefined ? NOTE[n] : 0);
  }

  function semi(freq, steps) {
    return freq ? freq * Math.pow(2, steps / 12) : 0;
  }

  function transpose(arr, steps) {
    return arr.map(f => semi(f, steps));
  }

  // Track definition factory (16 eighth-note steps per phrase, 32-step loops)
  function mkTrack(cfg) {
    return {
      bpm: cfg.bpm || 124,
      vol: cfg.vol !== undefined ? cfg.vol : 0.16,
      cutoff: cfg.cutoff || 2600,
      leadType: cfg.leadType || 'triangle',
      arpType: cfg.arpType || 'sine',
      bassType: cfg.bassType || 'triangle',
      drumStyle: cfg.drumStyle || 'soft', // 'soft' | 'jungle' | 'desert' | 'march' | 'snow' | 'ocean' | 'boss' | 'secret'
      leadLen: cfg.leadLen || 0.85,
      lead: typeof cfg.lead === 'string' ? seq(cfg.lead) : cfg.lead,
      arp: typeof cfg.arp === 'string' ? seq(cfg.arp) : cfg.arp,
      bass: typeof cfg.bass === 'string' ? seq(cfg.bass) : cfg.bass,
      sparkle: cfg.sparkle || false
    };
  }

  // Base motifs per biome; each stage gets a distinct variation, key, tempo & groove
  const FOREST_LEAD_1 = seq('C5 E5 G5 E5 A5 G5 E5 R D5 F5 A5 F5 G5 E5 D5 R C5 E5 G5 C6 B5 G5 E5 R F5 E5 D5 C5 D5 E5 C5 R');
  const FOREST_ARP_1  = seq('E4 G4 C5 G4 C4 F4 A4 F4 D4 F4 A4 F4 G4 B4 D5 B4 E4 G4 C5 G4 E4 G4 B4 G4 F4 A4 C5 A4 G4 B4 C5 R');
  const FOREST_BASS_1 = seq('C3 R G3 R F3 R C3 R D3 R A3 R G3 R B3 R C3 R G3 R E3 R B3 R F3 R A3 R G3 R C3 R');

  const DESERT_LEAD_1 = seq('E4 Gs4 A4 B4 C5 B4 A4 Gs4 E4 Gs4 A4 Gs4 F4 E4 R R A4 B4 C5 D5 C5 B4 A4 Gs4 F4 Gs4 A4 Gs4 E4 R R R');
  const DESERT_ARP_1  = seq('B3 E4 Gs4 E4 A3 E4 A4 E4 B3 E4 Gs4 E4 F3 C4 F4 C4 E4 A4 C5 A4 D4 F4 A4 F4 F3 A3 C4 E4 B3 E4 Gs4 E4');
  const DESERT_BASS_1 = seq('E3 R E3 B2 A3 R A3 E3 E3 R Gs3 E3 F3 R F3 E3 A3 R A3 E3 D3 R D3 A2 F3 R E3 R E3 R B2 R');

  const MTN_LEAD_1    = seq('D5 Fs5 A5 D6 Cs6 A5 Fs5 R B4 D5 G5 B5 A5 Fs5 E5 R D5 Fs5 A5 Fs5 G5 A5 B5 R A5 G5 Fs5 E5 D5 Fs5 D5 R');
  const MTN_ARP_1     = seq('Fs4 A4 D5 A4 E4 A4 Cs5 A4 D4 G4 B4 G4 Fs4 A4 D5 A4 Fs4 A4 D5 A4 G4 B4 D5 B4 E4 A4 Cs5 A4 Fs4 A4 D5 R');
  const MTN_BASS_1    = seq('D3 R A3 R Cs3 R A3 R G3 R D4 R D3 R A3 R D3 R A3 R G3 R D4 R A3 R E3 R D3 R A3 R');

  const SNOW_LEAD_1   = seq('F5 A5 C6 A5 G5 Bb5 D6 R C6 A5 F5 D5 E5 G5 C6 R F5 A5 C6 F6 E6 C6 A5 R D5 F5 A5 G5 F5 E5 F5 R');
  const SNOW_ARP_1    = seq('A4 C5 F5 C5 Bb4 D5 G5 D5 A4 C5 F5 C5 G4 C5 E5 C5 A4 C5 F5 C5 G4 C5 E5 C5 F4 A4 D5 A4 C5 E5 F5 R');
  const SNOW_BASS_1   = seq('F3 R C4 R G3 R D4 R F3 R C4 R C3 R G3 R F3 R C4 R A3 R E4 R D3 R Bb3 R C3 R F3 R');

  const OCEAN_LEAD_1  = seq('A4 Cs5 E5 R A5 Fs5 E5 R D5 E5 Fs5 E5 Cs5 B4 A4 R Cs5 E5 A5 R B5 A5 Fs5 R E5 D5 Cs5 B4 Cs5 E5 A4 R');
  const OCEAN_ARP_1   = seq('A3 Cs4 E4 A4 Cs4 E4 A4 E4 D4 Fs4 A4 Fs4 A3 E4 A4 E4 A3 Cs4 E4 A4 B3 D4 Fs4 D4 D4 E4 Gs4 E4 A3 Cs4 E4 R');
  const OCEAN_BASS_1  = seq('A2 R R E3 A2 R R E3 D3 R R A2 E3 R R E3 A2 R R E3 B2 R R Fs3 D3 R R E3 A2 R R R');

  const BOSS_LEAD_1   = seq('A4 A4 C5 A4 D5 C5 B4 G4 A4 A4 E5 D5 C5 B4 A4 R G4 G4 Bb4 G4 A4 C5 D5 R E5 D5 C5 B4 A4 Gs4 A4 R');
  const BOSS_ARP_1    = seq('A3 C4 E4 C4 A3 D4 F4 D4 A3 C4 E4 C4 G3 B3 D4 B3 G3 Bb3 D4 Bb3 A3 C4 E4 C4 E4 Gs4 B4 Gs4 A3 C4 E4 R');
  const BOSS_BASS_1   = seq('A2 A2 E3 A2 D3 D3 A2 D3 A2 A2 E3 A2 G2 G2 D3 G2 G2 G2 D3 G2 A2 A2 E3 A2 E3 E3 B2 E3 A2 A2 E3 R');

  const SECRET_LEAD_1 = seq('C5 E5 Fs5 G5 B5 G5 Fs5 E5 D5 Fs5 A5 B5 A5 Fs5 E5 R C5 E5 Fs5 B5 C6 B5 G5 Fs5 E5 G5 B5 A5 Fs5 G5 R R');
  const SECRET_ARP_1  = seq('G4 C5 Fs5 C5 G4 B4 D5 B4 Fs4 A4 D5 A4 E4 G4 B4 G4 G4 C5 Fs5 C5 G4 B4 E5 B4 C5 E5 G5 E5 Fs4 A4 D5 R');
  const SECRET_BASS_1 = seq('C3 R G3 R G3 R D4 R D3 R A3 R E3 R B3 R C3 R G3 R E3 R B3 R C3 R G3 R D3 R G3 R');

  const TRACKS = {
    // Hub / Arca / Mapas de Mundos
    menu: mkTrack({
      bpm: 104, vol: 0.14, cutoff: 2100, leadType: 'sine', arpType: 'triangle', bassType: 'sine', drumStyle: 'none', leadLen: 1.2,
      lead: 'G4 B4 D5 R E5 D5 B4 R C5 D5 E5 D5 B4 A4 G4 R G4 B4 D5 G5 Fs5 E5 D5 R C5 B4 A4 G4 A4 B4 G4 R',
      arp:  'G3 B3 D4 B3 G3 B3 D4 B3 C4 E4 G4 E4 G3 B3 D4 B3 G3 B3 D4 B3 D4 Fs4 A4 Fs4 C4 E4 G4 E4 G3 B3 D4 R',
      bass: 'G2 R R D3 E2 R R B2 C3 R R G2 G2 R R D3 G2 R R D3 D3 R R A2 C3 R R D3 G2 R R R',
      sparkle: true
    }),

    // WORLD 1 — Floresta
    '1-1': mkTrack({ bpm: 126, vol: 0.16, cutoff: 2700, leadType: 'triangle', drumStyle: 'jungle', lead: FOREST_LEAD_1, arp: FOREST_ARP_1, bass: FOREST_BASS_1 }),
    '1-2': mkTrack({ bpm: 136, vol: 0.16, cutoff: 2900, leadType: 'square', leadLen: 0.62, drumStyle: 'jungle',
      lead: seq('G4 B4 D5 R E5 D5 B4 G4 A4 C5 E5 C5 D5 B4 A4 R G4 B4 D5 G5 E5 C5 A4 R B4 D5 C5 A4 G4 B4 G4 R'),
      arp: transpose(FOREST_ARP_1, 7), bass: transpose(FOREST_BASS_1, 7) }),
    '1-3': mkTrack({ bpm: 132, vol: 0.15, cutoff: 2400, leadType: 'triangle', leadLen: 0.72, drumStyle: 'jungle',
      lead: seq('D5 F5 A5 F5 G5 F5 E5 D5 C5 E5 G5 E5 D5 R A4 R D5 F5 A5 Bb5 A5 G5 F5 E5 G5 F5 E5 D5 C5 D5 R'),
      arp: transpose(FOREST_ARP_1, 2), bass: transpose(FOREST_BASS_1, 2) }),
    '1-4': mkTrack({ bpm: 108, vol: 0.15, cutoff: 2200, leadType: 'sine', leadLen: 1.15, drumStyle: 'soft',
      lead: transpose(FOREST_LEAD_1, 5), arp: transpose(FOREST_ARP_1, 5), bass: transpose(FOREST_BASS_1, 5), sparkle: true }),
    '1-5': mkTrack({ bpm: 148, vol: 0.17, cutoff: 2600, leadType: 'square', bassType: 'sawtooth', leadLen: 0.7, drumStyle: 'boss',
      lead: BOSS_LEAD_1, arp: BOSS_ARP_1, bass: BOSS_BASS_1 }),
    '1-S': mkTrack({ bpm: 120, vol: 0.15, cutoff: 2600, leadType: 'sine', drumStyle: 'secret', leadLen: 1.0,
      lead: SECRET_LEAD_1, arp: SECRET_ARP_1, bass: SECRET_BASS_1, sparkle: true }),

    // WORLD 2 — Deserto
    '2-1': mkTrack({ bpm: 124, vol: 0.16, cutoff: 2500, leadType: 'triangle', leadLen: 0.78, drumStyle: 'desert', lead: DESERT_LEAD_1, arp: DESERT_ARP_1, bass: DESERT_BASS_1 }),
    '2-2': mkTrack({ bpm: 114, vol: 0.15, cutoff: 2000, leadType: 'sine', leadLen: 1.05, drumStyle: 'desert',
      lead: transpose(DESERT_LEAD_1, 5), arp: transpose(DESERT_ARP_1, 5), bass: transpose(DESERT_BASS_1, 5) }),
    '2-3': mkTrack({ bpm: 138, vol: 0.16, cutoff: 2700, leadType: 'square', leadLen: 0.58, drumStyle: 'desert',
      lead: transpose(DESERT_LEAD_1, -2), arp: transpose(DESERT_ARP_1, -2), bass: transpose(DESERT_BASS_1, -2) }),
    '2-4': mkTrack({ bpm: 130, vol: 0.15, cutoff: 2300, leadType: 'triangle', leadLen: 0.65, drumStyle: 'desert',
      lead: transpose(DESERT_LEAD_1, 3), arp: transpose(DESERT_ARP_1, 3), bass: transpose(DESERT_BASS_1, 3) }),
    '2-5': mkTrack({ bpm: 152, vol: 0.17, cutoff: 2500, leadType: 'sawtooth', bassType: 'sawtooth', leadLen: 0.68, drumStyle: 'boss',
      lead: transpose(DESERT_LEAD_1, 0), arp: transpose(BOSS_ARP_1, -5), bass: transpose(BOSS_BASS_1, -5) }),
    '2-S': mkTrack({ bpm: 114, vol: 0.15, cutoff: 2400, leadType: 'sine', drumStyle: 'secret', leadLen: 1.05,
      lead: transpose(SECRET_LEAD_1, 2), arp: transpose(SECRET_ARP_1, 2), bass: transpose(SECRET_BASS_1, 2), sparkle: true }),

    // WORLD 3 — Montanhas
    '3-1': mkTrack({ bpm: 128, vol: 0.16, cutoff: 2900, leadType: 'triangle', drumStyle: 'march', lead: MTN_LEAD_1, arp: MTN_ARP_1, bass: MTN_BASS_1 }),
    '3-2': mkTrack({ bpm: 134, vol: 0.16, cutoff: 2800, leadType: 'square', leadLen: 0.66, drumStyle: 'march',
      lead: transpose(MTN_LEAD_1, 2), arp: transpose(MTN_ARP_1, 2), bass: transpose(MTN_BASS_1, 2) }),
    '3-3': mkTrack({ bpm: 142, vol: 0.16, cutoff: 3000, leadType: 'triangle', leadLen: 0.72, drumStyle: 'march',
      lead: transpose(MTN_LEAD_1, -5), arp: transpose(MTN_ARP_1, -5), bass: transpose(MTN_BASS_1, -5) }),
    '3-4': mkTrack({ bpm: 122, vol: 0.15, cutoff: 2200, leadType: 'triangle', leadLen: 0.85, drumStyle: 'soft',
      lead: transpose(BOSS_LEAD_1, 3), arp: transpose(BOSS_ARP_1, 3), bass: transpose(BOSS_BASS_1, 3) }),
    '3-5': mkTrack({ bpm: 154, vol: 0.17, cutoff: 2800, leadType: 'square', bassType: 'sawtooth', leadLen: 0.68, drumStyle: 'boss',
      lead: transpose(BOSS_LEAD_1, 5), arp: transpose(BOSS_ARP_1, 5), bass: transpose(BOSS_BASS_1, 5) }),
    '3-S': mkTrack({ bpm: 116, vol: 0.15, cutoff: 2700, leadType: 'sine', drumStyle: 'secret', leadLen: 1.05,
      lead: transpose(SECRET_LEAD_1, 5), arp: transpose(SECRET_ARP_1, 5), bass: transpose(SECRET_BASS_1, 5), sparkle: true }),

    // WORLD 4 — Neve
    '4-1': mkTrack({ bpm: 116, vol: 0.15, cutoff: 3200, leadType: 'sine', leadLen: 1.15, drumStyle: 'snow', lead: SNOW_LEAD_1, arp: SNOW_ARP_1, bass: SNOW_BASS_1, sparkle: true }),
    '4-2': mkTrack({ bpm: 136, vol: 0.16, cutoff: 3200, leadType: 'triangle', leadLen: 0.72, drumStyle: 'snow',
      lead: transpose(SNOW_LEAD_1, -3), arp: transpose(SNOW_ARP_1, -3), bass: transpose(SNOW_BASS_1, -3), sparkle: true }),
    '4-3': mkTrack({ bpm: 110, vol: 0.14, cutoff: 2600, leadType: 'sine', leadLen: 1.2, drumStyle: 'snow',
      lead: transpose(SNOW_LEAD_1, -6), arp: transpose(SNOW_ARP_1, -6), bass: transpose(SNOW_BASS_1, -6), sparkle: true }),
    '4-4': mkTrack({ bpm: 124, vol: 0.15, cutoff: 3100, leadType: 'triangle', leadLen: 0.85, drumStyle: 'snow',
      lead: transpose(SNOW_LEAD_1, 2), arp: transpose(SNOW_ARP_1, 2), bass: transpose(SNOW_BASS_1, 2), sparkle: true }),
    '4-5': mkTrack({ bpm: 146, vol: 0.17, cutoff: 2600, leadType: 'square', bassType: 'sawtooth', leadLen: 0.72, drumStyle: 'boss',
      lead: transpose(BOSS_LEAD_1, -4), arp: transpose(BOSS_ARP_1, -4), bass: transpose(BOSS_BASS_1, -4) }),
    '4-S': mkTrack({ bpm: 118, vol: 0.15, cutoff: 3400, leadType: 'sine', drumStyle: 'secret', leadLen: 1.15,
      lead: transpose(SECRET_LEAD_1, 7), arp: transpose(SECRET_ARP_1, 7), bass: transpose(SECRET_BASS_1, 7), sparkle: true }),

    // WORLD 5 — Oceano
    '5-1': mkTrack({ bpm: 102, vol: 0.15, cutoff: 1850, leadType: 'sine', arpType: 'sine', bassType: 'sine', drumStyle: 'ocean', leadLen: 1.35, lead: OCEAN_LEAD_1, arp: OCEAN_ARP_1, bass: OCEAN_BASS_1 }),
    '5-2': mkTrack({ bpm: 124, vol: 0.15, cutoff: 2100, leadType: 'sine', arpType: 'triangle', bassType: 'sine', drumStyle: 'ocean', leadLen: 1.1,
      lead: transpose(OCEAN_LEAD_1, 3), arp: transpose(OCEAN_ARP_1, 3), bass: transpose(OCEAN_BASS_1, 3), sparkle: true }),
    '5-3': mkTrack({ bpm: 96, vol: 0.14, cutoff: 1750, leadType: 'sine', arpType: 'sine', bassType: 'sine', drumStyle: 'ocean', leadLen: 1.45,
      lead: transpose(OCEAN_LEAD_1, -4), arp: transpose(OCEAN_ARP_1, -4), bass: transpose(OCEAN_BASS_1, -4), sparkle: true }),
    '5-4': mkTrack({ bpm: 92, vol: 0.14, cutoff: 1550, leadType: 'triangle', arpType: 'sine', bassType: 'sine', drumStyle: 'ocean', leadLen: 1.3,
      lead: transpose(DESERT_LEAD_1, 0), arp: transpose(OCEAN_ARP_1, -5), bass: transpose(OCEAN_BASS_1, -5) }),
    '5-5': mkTrack({ bpm: 150, vol: 0.17, cutoff: 2200, leadType: 'sawtooth', bassType: 'sawtooth', leadLen: 0.7, drumStyle: 'boss',
      lead: transpose(BOSS_LEAD_1, -2), arp: transpose(BOSS_ARP_1, -2), bass: transpose(BOSS_BASS_1, -2) }),
    '5-S': mkTrack({ bpm: 102, vol: 0.15, cutoff: 2100, leadType: 'sine', drumStyle: 'ocean', leadLen: 1.25,
      lead: transpose(SECRET_LEAD_1, -5), arp: transpose(SECRET_ARP_1, -5), bass: transpose(SECRET_BASS_1, -5), sparkle: true })
  };

  function ensureAudio() {
    try {
      if (!_audioCtx) {
        if (!NativeAudio) return null;
        _audioCtx = new NativeAudio();

        _musicFilter = _audioCtx.createBiquadFilter();
        _musicFilter.type = 'lowpass';
        _musicFilter.frequency.value = 2600;
        _musicFilter.Q.value = 0.7;

        _musicGain = _audioCtx.createGain();
        _musicGain.gain.value = _muted ? 0 : 0.16 * _volMusic;

        _sfxGain = _audioCtx.createGain();
        _sfxGain.gain.value = _muted ? 0 : 0.85 * _volSfx;

        _musicFilter.connect(_musicGain);
        _musicGain.connect(_audioCtx.destination);
        _sfxGain.connect(_audioCtx.destination);

        // Short white-noise buffer for percussion, staff whoosh, splashes & snaps
        const len = Math.floor(_audioCtx.sampleRate * 0.4);
        _noiseBuf = _audioCtx.createBuffer(1, len, _audioCtx.sampleRate);
        const data = _noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      if (_audioCtx.state === 'suspended' && !_soundPaused) {
        _audioCtx.resume().catch(() => {});
      }
    } catch {}
    return _audioCtx;
  }

  function toneAt(ctx, dest, freq, startTime, dur, type, vol, endFreq) {
    if (!freq || freq < 20) return;
    try {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      if (endFreq && endFreq > 20) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), startTime + dur);
      }
      const peak = Math.max(0.001, vol || 0.06);
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(peak, startTime + Math.min(0.012, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
      osc.connect(g);
      g.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.02);
    } catch {}
  }

  function noiseBurst(ctx, dest, startTime, dur, freq, q, vol, type) {
    if (!_noiseBuf) return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = _noiseBuf;
      const filt = ctx.createBiquadFilter();
      filt.type = type || 'bandpass';
      filt.frequency.setValueAtTime(freq || 1400, startTime);
      filt.Q.value = q || 1.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(Math.max(0.001, vol || 0.05), startTime);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
      src.connect(filt);
      filt.connect(g);
      g.connect(dest);
      src.start(startTime);
      src.stop(startTime + dur + 0.02);
    } catch {}
  }

  function tone(freq, dur, type, vol, endFreq) {
    if (_muted) return;
    const ctx = ensureAudio();
    if (!ctx || !_sfxGain) return;
    toneAt(ctx, _sfxGain, freq, ctx.currentTime, dur, type, vol, endFreq);
  }

  function scheduleDrum(ctx, style, stepInBar, t) {
    if (style === 'none') return;
    const isDown = stepInBar % 4 === 0;
    const isBack = stepInBar === 4 || stepInBar === 12;
    const isOff = stepInBar % 2 === 1;

    if (style === 'boss') {
      if (isDown || stepInBar === 10) toneAt(ctx, _musicFilter, 120, t, 0.11, 'sine', 0.34, 42);
      if (isBack) noiseBurst(ctx, _musicFilter, t, 0.09, 1700, 1.0, 0.16, 'highpass');
      if (isOff) noiseBurst(ctx, _musicFilter, t, 0.03, 5200, 2.0, 0.06, 'highpass');
    } else if (style === 'march') {
      if (stepInBar === 0 || stepInBar === 8) toneAt(ctx, _musicFilter, 110, t, 0.10, 'sine', 0.24, 48);
      if (isBack) noiseBurst(ctx, _musicFilter, t, 0.07, 2400, 1.2, 0.10, 'highpass');
      if (stepInBar % 2 === 0 && !isDown) noiseBurst(ctx, _musicFilter, t, 0.03, 4500, 2.0, 0.04, 'highpass');
    } else if (style === 'desert') {
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 10) toneAt(ctx, _musicFilter, 145, t, 0.09, 'sine', 0.22, 68);
      if (stepInBar === 4 || stepInBar === 12 || stepInBar === 14) noiseBurst(ctx, _musicFilter, t, 0.055, 1900, 2.5, 0.09, 'bandpass');
    } else if (style === 'jungle') {
      if (stepInBar === 0 || stepInBar === 8) toneAt(ctx, _musicFilter, 108, t, 0.09, 'sine', 0.20, 52);
      if (stepInBar === 3 || stepInBar === 7 || stepInBar === 11 || stepInBar === 14) noiseBurst(ctx, _musicFilter, t, 0.03, 3600, 3.0, 0.05, 'bandpass');
      if (isBack) toneAt(ctx, _musicFilter, 520, t, 0.04, 'triangle', 0.07, 340);
    } else if (style === 'snow' || style === 'secret') {
      if (stepInBar % 4 === 2) noiseBurst(ctx, _musicFilter, t, 0.055, 6800, 3.5, 0.05, 'highpass');
      if (stepInBar === 0 || stepInBar === 8) toneAt(ctx, _musicFilter, 98, t, 0.10, 'sine', 0.12, 54);
    } else if (style === 'ocean') {
      if (stepInBar === 0 || stepInBar === 8) toneAt(ctx, _musicFilter, 720, t, 0.06, 'sine', 0.04, 1180);
    } else if (style === 'soft') {
      if (stepInBar === 0 || stepInBar === 8) toneAt(ctx, _musicFilter, 96, t, 0.09, 'sine', 0.14, 52);
      if (stepInBar % 4 === 2) noiseBurst(ctx, _musicFilter, t, 0.025, 4200, 2.5, 0.03, 'highpass');
    }
  }

  function scheduleBgmTick() {
    if (_muted || !_activeTrackId) return;
    const track = TRACKS[_activeTrackId] || TRACKS['1-1'];
    const ctx = _audioCtx;
    if (!ctx || ctx.state !== 'running' || !_musicFilter) return;

    const stepDur = 60 / track.bpm / 2; // eighth-note resolution
    const ahead = 0.16;
    if (_bgmNextTime < ctx.currentTime - 0.1) _bgmNextTime = ctx.currentTime + 0.04;

    while (_bgmNextTime < ctx.currentTime + ahead) {
      const i = _bgmStep;
      const t = _bgmNextTime;

      const lf = track.lead[i % track.lead.length];
      if (lf) {
        toneAt(ctx, _musicFilter, lf, t, stepDur * track.leadLen, track.leadType, 0.24);
        if (track.sparkle && i % 4 === 0) {
          toneAt(ctx, _musicFilter, lf * 2, t, stepDur * 0.65, 'sine', 0.07);
        }
      }

      const af = track.arp[i % track.arp.length];
      if (af) toneAt(ctx, _musicFilter, af, t, stepDur * 0.72, track.arpType, 0.10);

      const bf = track.bass[i % track.bass.length];
      if (bf) toneAt(ctx, _musicFilter, bf, t, stepDur * 0.92, track.bassType, 0.22);

      scheduleDrum(ctx, track.drumStyle, i % 16, t);

      _bgmNextTime += stepDur;
      _bgmStep = (i + 1) % 32;
    }
  }

  function stopMusic() {
    if (_bgmTimer) {
      clearInterval(_bgmTimer);
      _bgmTimer = null;
    }
    _activeTrackId = null;
  }

  function playMusic(trackId) {
    const key = TRACKS[trackId] ? trackId : 'menu';
    _wantedTrackId = key;
    if (_muted) { stopMusic(); return; }
    if (_activeTrackId === key && _bgmTimer) return;

    const ctx = ensureAudio();
    if (!ctx) return;

    const track = TRACKS[key];
    if (_musicFilter) _musicFilter.frequency.setTargetAtTime(track.cutoff, ctx.currentTime, 0.08);
    if (_musicGain) _musicGain.gain.setTargetAtTime(track.vol * _volMusic, ctx.currentTime, 0.12);

    _activeTrackId = key;
    _bgmStep = 0;
    _bgmNextTime = ctx.currentTime + 0.04;
    if (!_bgmTimer) _bgmTimer = setInterval(scheduleBgmTick, 45);
    if (ctx.state === 'running') scheduleBgmTick();
  }

  function setMuted(muted) {
    _muted = !!muted;
    try { localStorage.setItem(MUTE_KEY, _muted ? '1' : '0'); } catch {}
    if (_audioCtx && _musicGain && _sfxGain) {
      const track = _wantedTrackId ? (TRACKS[_wantedTrackId] || TRACKS.menu) : TRACKS.menu;
      _musicGain.gain.setTargetAtTime(_muted ? 0 : track.vol * _volMusic, _audioCtx.currentTime, 0.05);
      _sfxGain.gain.setTargetAtTime(_muted ? 0 : 0.85 * _volSfx, _audioCtx.currentTime, 0.03);
    }
    if (_muted) {
      stopMusic();
    } else if (_wantedTrackId) {
      playMusic(_wantedTrackId);
    }
    try {
      const icon = document.getElementById('soundIcon');
      if (icon) icon.textContent = _muted ? 'volume_off' : 'volume_up';
    } catch {}
  }

  function toggleMute() {
    setMuted(!_muted);
    return _muted;
  }

  function isMuted() { return _muted; }

  function setVolumes(music, effects) {
    _volMusic = Math.max(0, Math.min(1, Number(music)));
    _volSfx = Math.max(0, Math.min(1, Number(effects)));
    if (!_audioCtx || !_musicGain || !_sfxGain) return;
    const track = _wantedTrackId ? (TRACKS[_wantedTrackId] || TRACKS.menu) : TRACKS.menu;
    _musicGain.gain.setTargetAtTime(_muted ? 0 : track.vol * _volMusic, _audioCtx.currentTime, 0.05);
    _sfxGain.gain.setTargetAtTime(_muted ? 0 : 0.85 * _volSfx, _audioCtx.currentTime, 0.03);
  }

  // Pausa da casca: música e efeitos param juntos com a fase
  function pausarSom(sim) {
    _soundPaused = !!sim;
    if (!_audioCtx) return;
    if (_soundPaused) _audioCtx.suspend().catch(() => {});
    else if (!document.hidden) _audioCtx.resume().catch(() => {});
  }

  // As fases criam o próprio AudioContext para alguns toques. Aqui elas recebem o deste arquivo,
  // com saída no volume de efeitos: mudo, volume e pausa passam a valer para tudo.
  if (NativeAudio) {
    let facade = null;
    const Shared = function AudioContext() {
      const ctx = ensureAudio();
      if (!ctx) throw new Error('sem audio');
      if (!facade) {
        facade = new Proxy(ctx, {
          get(alvo, nome) {
            if (nome === 'destination') return _sfxGain;
            const v = alvo[nome];
            return typeof v === 'function' ? v.bind(alvo) : v;
          }
        });
      }
      return facade;
    };
    global.AudioContext = Shared;
    if (global.webkitAudioContext) global.webkitAudioContext = Shared;
  }

  function unlockAudio() {
    if (_muted) return;
    ensureAudio();
    if (_wantedTrackId && !_bgmTimer) playMusic(_wantedTrackId);
    else if (_audioCtx && _audioCtx.state === 'running') scheduleBgmTick();
  }

  // Detect stage/screen track ID automatically from current URL
  function getTrackForLocation(pathname, search) {
    const p = String(pathname || global.location.pathname || '').toLowerCase();
    const s = String(search || global.location.search || '');
    const subMatch = p.match(/sub-fase\/([1-5]-s)/i) || s.match(/([1-5]-S)/i);
    if (subMatch) return subMatch[1].toUpperCase();

    const map = [
      ['fase-1-floresta', '1-1'], ['fase-1-2', '1-2'], ['fase-1-3', '1-3'], ['fase-1-4', '1-4'], ['fase-1-5', '1-5'],
      ['fase-2-deserto', '2-1'],  ['fase-2-2', '2-2'], ['fase-2-3', '2-3'], ['fase-2-4', '2-4'], ['fase-2-5', '2-5'],
      ['fase-3-montanhas', '3-1'],['fase-3-2', '3-2'], ['fase-3-3', '3-3'], ['fase-3-4', '3-4'], ['fase-3-5', '3-5'],
      ['fase-4-neve', '4-1'],     ['fase-4-2', '4-2'], ['fase-4-3', '4-3'], ['fase-4-4', '4-4'], ['fase-4-5', '4-5'],
      ['fase-5-oceano', '5-1'],   ['fase-5-2', '5-2'], ['fase-5-3', '5-3'], ['fase-5-4', '5-4'], ['fase-5-5', '5-5'],
      ['fase_1_a_floresta', '1-1'], ['fase_1_2', '1-2'], ['fase_1_3', '1-3'], ['fase_1_4', '1-4'], ['fase_1_5', '1-5'],
      ['mundo_2_o_deserto', '2-1'], ['fase_2_2', '2-2'], ['fase_2_3', '2-3'], ['fase_2_4', '2-4'], ['fase_2_5', '2-5'],
      ['mundo_3_as_montanhas', '3-1'], ['fase_3_2', '3-2'], ['fase_3_3', '3-3'], ['fase_3_4', '3-4'], ['fase_3_5', '3-5'],
      ['mundo_4_a_neve', '4-1'],    ['fase_4_2', '4-2'], ['fase_4_3', '4-3'], ['fase_4_4', '4-4'], ['fase_4_5', '4-5'],
      ['fase_5_1', '5-1'],          ['fase_5_2', '5-2'], ['fase_5_3', '5-3'], ['fase_5_4', '5-4'], ['fase_5_5', '5-5']
    ];
    for (const [needle, id] of map) {
      if (p.includes(needle)) return id;
    }
    return 'menu';
  }

  // ---------------------------------------------------------------------------
  // Rich SFX Library
  // ---------------------------------------------------------------------------
  const SFX_HAPTIC = {
    coin: 'item', wheat: 'item', scroll: 'item', leaf: 'item', fruit: 'item', rescue: 'item', checkpoint: 'item', secret: 'item',
    stomp: 'hit', web: 'hit', bossHit: 'boss', hurt: 'damage', bossCalm: 'victory', victory: 'victory'
  };
  function sfx(kind) {
    if (kind === 'hurt' && Padrao) Padrao.dano();
    if (SFX_HAPTIC[kind]) haptic(SFX_HAPTIC[kind]);
    if (_muted || _volSfx === 0) return;
    const ctx = ensureAudio();
    if (!ctx || !_sfxGain) return;
    const now = ctx.currentTime;

    switch (kind) {
      case 'jump':
        toneAt(ctx, _sfxGain, 280, now, 0.11, 'triangle', 0.13, 560);
        toneAt(ctx, _sfxGain, 190, now, 0.06, 'sine', 0.08, 360);
        break;
      case 'bounce':
        toneAt(ctx, _sfxGain, 300, now, 0.14, 'triangle', 0.16, 780);
        toneAt(ctx, _sfxGain, 520, now + 0.05, 0.12, 'sine', 0.10, 980);
        break;
      case 'stomp':
        toneAt(ctx, _sfxGain, 220, now, 0.09, 'square', 0.09, 95);
        toneAt(ctx, _sfxGain, 440, now + 0.03, 0.09, 'triangle', 0.13, 740);
        noiseBurst(ctx, _sfxGain, now, 0.05, 1100, 1.5, 0.08, 'lowpass');
        break;
      case 'staff':
        noiseBurst(ctx, _sfxGain, now, 0.10, 1400, 1.4, 0.12, 'bandpass');
        toneAt(ctx, _sfxGain, 310, now, 0.08, 'triangle', 0.12, 160);
        break;
      case 'stone':
        toneAt(ctx, _sfxGain, 480, now, 0.07, 'triangle', 0.11, 210);
        noiseBurst(ctx, _sfxGain, now, 0.04, 2400, 2.0, 0.06, 'highpass');
        break;
      case 'dash':
        noiseBurst(ctx, _sfxGain, now, 0.12, 2200, 1.8, 0.11, 'bandpass');
        toneAt(ctx, _sfxGain, 420, now, 0.10, 'sine', 0.09, 760);
        break;
      case 'coin':
      case 'wheat': {
        const pitch = Math.pow(2, Math.min(_coinCombo, 7) / 12);
        toneAt(ctx, _sfxGain, 740 * pitch, now, 0.07, 'sine', 0.12, 988 * pitch);
        toneAt(ctx, _sfxGain, 988 * pitch, now + 0.045, 0.11, 'triangle', 0.10);
        _coinCombo = (_coinCombo + 1) % 8;
        clearTimeout(_coinTimer);
        _coinTimer = setTimeout(() => { _coinCombo = 0; }, 1400);
        break;
      }
      case 'scroll':
      case 'leaf':
        [523, 659, 784, 1046].forEach((f, i) => toneAt(ctx, _sfxGain, f, now + i * 0.055, 0.18, 'triangle', 0.11));
        break;
      case 'fruit':
        toneAt(ctx, _sfxGain, 440, now, 0.09, 'sine', 0.12, 660);
        toneAt(ctx, _sfxGain, 660, now + 0.07, 0.16, 'sine', 0.12, 880);
        break;
      case 'rescue':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          toneAt(ctx, _sfxGain, f, now + i * 0.08, 0.22, 'triangle', 0.14);
          toneAt(ctx, _sfxGain, f * 0.5, now + i * 0.08, 0.24, 'sine', 0.06);
        });
        break;
      case 'checkpoint':
        [392, 523.25, 659.25].forEach((f, i) => toneAt(ctx, _sfxGain, f, now + i * 0.07, 0.20, 'sine', 0.12));
        break;
      case 'web':
        noiseBurst(ctx, _sfxGain, now, 0.08, 2800, 1.5, 0.11, 'highpass');
        toneAt(ctx, _sfxGain, 540, now, 0.06, 'triangle', 0.09, 260);
        break;
      case 'splash':
        noiseBurst(ctx, _sfxGain, now, 0.24, 650, 0.9, 0.16, 'bandpass');
        toneAt(ctx, _sfxGain, 220, now, 0.18, 'sine', 0.09, 95);
        break;
      case 'hurt':
        toneAt(ctx, _sfxGain, 200, now, 0.14, 'sawtooth', 0.12, 95);
        toneAt(ctx, _sfxGain, 130, now + 0.06, 0.18, 'square', 0.09, 72);
        noiseBurst(ctx, _sfxGain, now, 0.10, 500, 1.2, 0.10, 'lowpass');
        break;
      case 'mech':
        toneAt(ctx, _sfxGain, 440, now, 0.11, 'triangle', 0.14, 660);
        toneAt(ctx, _sfxGain, 660, now + 0.07, 0.16, 'triangle', 0.13, 880);
        break;
      case 'telegraph':
        toneAt(ctx, _sfxGain, 240, now, 0.14, 'sawtooth', 0.09, 175);
        toneAt(ctx, _sfxGain, 480, now + 0.06, 0.10, 'triangle', 0.07, 320);
        break;
      case 'bossHit':
        toneAt(ctx, _sfxGain, 180, now, 0.12, 'sawtooth', 0.15, 70);
        noiseBurst(ctx, _sfxGain, now, 0.12, 900, 1.1, 0.15, 'lowpass');
        break;
      case 'bossCalm':
        stopMusic();
        [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          toneAt(ctx, _sfxGain, f, now + i * 0.10, 0.30, 'triangle', 0.15);
        });
        break;
      case 'secret':
        [523.25, 659.25, 739.99, 987.77, 1318.5].forEach((f, i) => {
          toneAt(ctx, _sfxGain, f, now + i * 0.075, 0.24, 'sine', 0.14);
        });
        break;
      case 'victory':
        stopMusic();
        [523.25, 659.25, 783.99, 659.25, 783.99, 1046.5].forEach((f, i) => {
          const d = i === 5 ? 0.45 : 0.16;
          toneAt(ctx, _sfxGain, f, now + i * 0.11, d, 'triangle', 0.16);
          toneAt(ctx, _sfxGain, f * 0.5, now + i * 0.11, d, 'sine', 0.09);
        });
        break;
      case 'click':
        toneAt(ctx, _sfxGain, 620, now, 0.045, 'triangle', 0.08, 780);
        break;
      case 'unlock':
        toneAt(ctx, _sfxGain, 523.25, now, 0.09, 'sine', 0.12, 784);
        toneAt(ctx, _sfxGain, 784, now + 0.07, 0.14, 'triangle', 0.12, 1046.5);
        break;
      default: break;
    }
  }

  function triggerHitstop(frames) {
    _hitstopFrames = Math.max(_hitstopFrames, frames || 3);
  }

  function consumeHitstop() {
    if (_hitstopFrames > 0) {
      _hitstopFrames--;
      return true;
    }
    return false;
  }

  // Smooth horizontal acceleration & deceleration (Mario-inspired momentum)
  function stepHorizontal(vx, moveDir, opts) {
    opts = opts || {};
    const onGround = !!opts.onGround;
    const isSnow = !!opts.isSnow;
    const running = !!opts.running;
    const maxSpeed = (opts.maxSpeed || 3.4) * (running ? 1.24 : 1.0);
    const accel = onGround
      ? (opts.accel || (isSnow ? 0.22 : 0.42))
      : (opts.airAccel || 0.28);
    const decel = onGround
      ? (opts.decel || (isSnow ? 0.075 : 0.30))
      : (opts.airDecel || 0.08);
    const turnBoost = onGround && moveDir !== 0 && vx !== 0 && Math.sign(moveDir) !== Math.sign(vx) ? 1.65 : 1.0;

    if (moveDir !== 0) {
      const target = moveDir * maxSpeed;
      const step = accel * turnBoost;
      if (vx < target) vx = Math.min(target, vx + step);
      else if (vx > target) vx = Math.max(target, vx - step);
    } else {
      if (Math.abs(vx) <= decel) vx = 0;
      else vx -= Math.sign(vx) * decel;
    }
    return vx;
  }

  // Smooth swimming movement for Ocean stages (World 5 & 5-S)
  function stepSwim(vx, vy, ax, ay, maxSpeed, boost) {
    const cap = (maxSpeed || 3.6) * (boost ? 1.4 : 1.0);
    const accel = boost ? 0.44 : 0.32;
    const drag = 0.89;
    vx = ax !== 0 ? Math.max(-cap, Math.min(cap, vx + ax * accel)) : vx * drag;
    vy = ay !== 0 ? Math.max(-cap, Math.min(cap, vy + ay * accel)) : vy * drag;
    if (Math.abs(vx) < 0.04) vx = 0;
    if (Math.abs(vy) < 0.04) vy = 0;
    return { vx, vy };
  }

  // Normal classic parabolic jump + forgiving coyote time + jump buffer
  function updateJumpState(state, onGround, jumpPressed, jumpJustPressed, gravity, jumpVel, opts) {
    opts = opts || {};
    state.coyote = state.coyote || 0;
    state.buffer = state.buffer || 0;
    if (onGround) state.coyote = COYOTE_FRAMES;
    else if (state.coyote > 0) state.coyote--;

    if (jumpJustPressed) state.buffer = BUFFER_FRAMES;
    else if (state.buffer > 0) state.buffer--;

    let jumped = false;
    if (state.buffer > 0 && state.coyote > 0) {
      state.vy = jumpVel;
      state.buffer = 0;
      state.coyote = 0;
      state.jumping = true;
      jumped = true;
      sfx('jump');
    }

    const holdMult = state.vy < 0 ? 1.0 : 1.08;
    const maxFall = opts.maxFall || 13.0;
    state.vy = Math.min(maxFall, state.vy + gravity * holdMult);
    if (onGround && state.vy >= 0) state.jumping = false;
    return jumped;
  }

  // Downward stomp detection (forgiving, arcade-accurate)
  function isStomp(p, e, pvy) {
    if (pvy <= 0.25) return false;
    const px1 = p.x + 2;
    const px2 = p.x + (p.w || 34) - 2;
    const ex1 = e.x - 4;
    const ex2 = e.x + (e.w || 40) + 4;
    if (px2 < ex1 || px1 > ex2) return false;
    const pBottom = p.y + (p.h || 56);
    const eTop = e.y - 6;
    const eMid = e.y + (e.h || 36) * 0.68;
    return pBottom >= eTop && pBottom <= eMid + Math.max(8, pvy * 1.1);
  }

  function bouncePlayer(p, holdJump) {
    p.vy = holdJump ? -10.2 : -8.2;
    p.onGround = false;
    if (p._jc) { p._jc.coyote = 0; p._jc.buffer = 0; }
    sfx('stomp');
    haptic('hit');
    triggerHitstop(3);
  }

  // Boss 5-state FSM: patrol -> telegraph -> charge -> stunned -> calmed
  function updateBossFSM(b, tick, arenaCfg) {
    if (!b || b.calmed) return;
    if (!b.fsm) {
      b.fsm = 'patrol';
      b.fsmTimer = 95;
      b.baseVx = Math.abs(b.vx || 2.2);
      b.dir = (b.vx || -1) < 0 ? -1 : 1;
      b.vulnerable = false;
    }
    if (b.stun > 0) {
      b.stun--;
      b.fsm = 'stunned';
      b.vulnerable = true;
      return;
    }
    b.fsmTimer--;
    if (b.fsm === 'stunned') {
      b.fsm = 'patrol';
      b.fsmTimer = 95;
      b.vulnerable = false;
    }
    if (b.fsm === 'patrol') {
      b.vx = b.dir * b.baseVx;
      b.x += b.vx;
      if (b.x <= b.minX) { b.x = b.minX; b.dir = 1; }
      if (b.x >= b.maxX) { b.x = b.maxX; b.dir = -1; }
      if (arenaCfg && arenaCfg.vertical) {
        b.y += (b.vy || 1.0);
        if (b.y < b.minY || b.y > b.maxY) b.vy = -(b.vy || 1.0);
      }
      if (b.fsmTimer <= 0) {
        b.fsm = 'telegraph';
        b.fsmTimer = 28;
        sfx('telegraph');
      }
    } else if (b.fsm === 'telegraph') {
      b.vx = 0;
      if (b.fsmTimer <= 0) {
        b.fsm = 'charge';
        b.fsmTimer = 44;
      }
    } else if (b.fsm === 'charge') {
      const spd = b.baseVx * 2.15;
      b.vx = b.dir * spd;
      b.x += b.vx;
      if (b.x <= b.minX) { b.x = b.minX; b.dir = 1; b.fsm = 'patrol'; b.fsmTimer = 105; }
      if (b.x >= b.maxX) { b.x = b.maxX; b.dir = -1; b.fsm = 'patrol'; b.fsmTimer = 105; }
      if (b.fsmTimer <= 0) {
        b.fsm = 'patrol';
        b.fsmTimer = 105;
      }
    }
  }

  function drawBossTelegraph(ctx, b, tick) {
    if (!b || b.calmed) return;
    const cx = b.x + (b.w || 96) / 2;
    const cy = b.y - 16;
    if (b.fsm === 'telegraph') {
      ctx.save();
      const pulse = 0.65 + Math.sin(tick * 0.55) * 0.35;
      ctx.strokeStyle = `rgba(252, 211, 77, ${pulse})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(b.x - 4, b.y - 4, (b.w || 96) + 8, (b.h || 84) + 8);
      ctx.setLineDash([]);
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', cx, cy + 1);
      ctx.restore();
    } else if (b.stun > 0) {
      ctx.save();
      ctx.fillStyle = '#FCD34D';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      const wob = Math.sin(tick * 0.3) * 4;
      ctx.fillText('✦ ✦', cx + wob, cy);
      ctx.restore();
    }
    const maxHp = b.maxHp || 3;
    const hp = Math.max(0, b.hp || 0);
    const totalW = maxHp * 16 + (maxHp - 1) * 4;
    const startX = cx - totalW / 2;
    for (let i = 0; i < maxHp; i++) {
      ctx.fillStyle = i < hp ? '#F59E0B' : 'rgba(15,23,42,0.75)';
      ctx.fillRect(startX + i * 20, b.y - 34, 16, 6);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1;
      ctx.strokeRect(startX + i * 20, b.y - 34, 16, 6);
    }
  }

  function drawArenaMech(ctx, m, tick) {
    if (!m) return;
    ctx.save();
    const glow = m.done ? 0 : (0.55 + Math.sin(tick * 0.14) * 0.35);
    const cx = m.x + m.w / 2;
    const cy = m.y + m.h / 2;
    if (!m.done) {
      ctx.fillStyle = `rgba(252, 211, 77, ${glow * 0.25})`;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(m.w, m.h) * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = m.done ? '#16A34A' : (m.color || '#D97706');
    ctx.strokeStyle = m.done ? '#86EFAC' : '#FEF08A';
    ctx.lineWidth = 2.5;
    if (m.shape === 'bell' || m.shape === 'sack') {
      ctx.beginPath();
      ctx.arc(cx, cy, m.w * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(m.x, m.y, m.w, m.h);
      ctx.strokeRect(m.x, m.y, m.w, m.h);
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(m.done ? '✓' : (m.icon || 'E/Q'), cx, cy);
    ctx.fillStyle = m.done ? '#86EFAC' : '#FEF08A';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillText(m.done ? 'ATIVO' : (m.label || 'MECANISMO'), cx, m.y - 9);
    ctx.restore();
  }

  function drawSecretPortal(ctx, portal, tick) {
    if (!portal) return;
    const cx = portal.x + portal.w / 2;
    const cy = portal.y + portal.h / 2;
    const r = Math.max(portal.w, portal.h) * 0.56;
    ctx.save();
    const pulse = 0.72 + Math.sin(tick * 0.14) * 0.28;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 1.45);
    grad.addColorStop(0, `rgba(254, 240, 138, ${0.95 * pulse})`);
    grad.addColorStop(0.55, `rgba(245, 158, 11, ${0.55 * pulse})`);
    grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.76, tick * 0.06, tick * 0.06 + Math.PI * 1.6);
    ctx.stroke();

    ctx.fillStyle = '#FEF08A';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', cx, cy + 1);

    ctx.fillStyle = '#FEF08A';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.lineWidth = 3;
    ctx.strokeText(portal.code || 'SEGREDO', cx, portal.y - 12);
    ctx.fillText(portal.code || 'SEGREDO', cx, portal.y - 12);
    ctx.restore();
  }

  function getProgress() {
    try {
      const raw = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
      return {
        ...raw,
        completed: Array.isArray(raw.completed) ? raw.completed : [],
        unlocked: Array.isArray(raw.unlocked) ? raw.unlocked : ['1-1'],
        rescued: Array.isArray(raw.rescued) ? raw.rescued : [],
        secretsDiscovered: Array.isArray(raw.secretsDiscovered) ? raw.secretsDiscovered : [],
        secretsCompleted: Array.isArray(raw.secretsCompleted) ? raw.secretsCompleted : []
      };
    } catch {
      return { completed: [], unlocked: ['1-1'], rescued: [], secretsDiscovered: [], secretsCompleted: [] };
    }
  }

  function saveProgress(p) {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch {}
  }

  function discoverSecret(subCode) {
    const p = getProgress();
    if (!p.secretsDiscovered.includes(subCode)) p.secretsDiscovered.push(subCode);
    saveProgress(p);
    sfx('secret');
    haptic('victory');
    return p;
  }

  function completeSecret(subCode, bossCode) {
    const p = getProgress();
    if (!p.secretsDiscovered.includes(subCode)) p.secretsDiscovered.push(subCode);
    if (!p.secretsCompleted.includes(subCode)) p.secretsCompleted.push(subCode);
    if (bossCode && !p.unlocked.includes(bossCode)) p.unlocked.push(bossCode);
    saveProgress(p);
    sfx('bossCalm');
    haptic('victory');
    return p;
  }

  function showSecretOverlay(subCode, subUrl, mapUrl) {
    if (document.getElementById('noeSecretBanner')) return;
    const div = document.createElement('div');
    div.id = 'noeSecretBanner';
    div.style.cssText = 'position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;background:rgba(4,14,18,0.78);font-family:system-ui,sans-serif;';
    div.innerHTML = `
      <div style="background:#101b16;border:3px solid #FCD34D;border-radius:12px;padding:18px 22px;max-width:340px;width:90%;text-align:center;color:#FEF9C3;box-shadow:0 16px 40px rgba(0,0,0,0.6);">
        <div style="font-size:26px;margin-bottom:4px;">★</div>
        <h3 style="margin:0 0 6px 0;font-size:18px;color:#FCD34D;">Sub-fase Secreta ${subCode}!</h3>
        <p style="margin:0 0 14px 0;font-size:13px;color:#E2E8F0;">Você revelou uma nova fase secreta completa no Mapa de Mundos.</p>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
          <a href="${subUrl}" style="padding:10px 16px;background:#107C10;border:2px solid #4ADE80;border-radius:8px;color:#fff;font-weight:700;font-size:13px;text-decoration:none;">Jogar ${subCode}</a>
          <a href="${mapUrl}" style="padding:10px 16px;background:#1F2937;border:2px solid #94A3B8;border-radius:8px;color:#fff;font-weight:700;font-size:13px;text-decoration:none;">Mapa</a>
        </div>
      </div>
    `;
    document.body.appendChild(div);
  }

  // ---------------------------------------------------------------------------
  // Auto-init soundtrack, gesture unlock, tab visibility pause & #btnSound sync
  // ---------------------------------------------------------------------------
  _wantedTrackId = getTrackForLocation();

  function syncMuteIconFromStorage() {
    try {
      const icon = document.getElementById('soundIcon');
      if (icon) icon.textContent = _muted ? 'volume_off' : 'volume_up';
    } catch {}
  }

  document.addEventListener('DOMContentLoaded', () => {
    syncMuteIconFromStorage();
    // Auto-start softly when already unlocked (e.g. after navigating between stages inside shell)
    if (!_muted && _wantedTrackId) {
      playMusic(_wantedTrackId);
    }
  });

  // Unlock Web Audio on first user interaction anywhere in the stage
  ['pointerdown', 'keydown', 'touchstart'].forEach(evt => {
    global.addEventListener(evt, () => {
      if (!_muted && _wantedTrackId) {
        ensureAudio();
        if (!_bgmTimer) playMusic(_wantedTrackId);
      }
    }, { passive: true });
  });

  // Sync automatically with every existing #btnSound toggle + subtle menu clicks
  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target.closest('#btnSound, button, a') : null;
    if (!t) return;
    if (t.id === 'btnSound') {
      // Wait 1 tick for page handler to toggle #soundIcon text, then mirror global mute
      setTimeout(() => {
        const icon = document.getElementById('soundIcon');
        if (icon) {
          const isOff = icon.textContent.trim() === 'volume_off';
          setMuted(isOff);
        } else {
          toggleMute();
        }
      }, 0);
      return;
    }
    if (!_muted && (t.tagName === 'A' || (t.tagName === 'BUTTON' && !t.id.startsWith('btn')))) {
      sfx('click');
    }
  }, true);

  // ---------------------------------------------------------------------------
  // Universal Gamepad API (all 30 playable stages + all menus/maps/modals)
  // ---------------------------------------------------------------------------
  const GP_KEY_MAP = {
    up:    { key: 'ArrowUp',    code: 'ArrowUp' },
    down:  { key: 'ArrowDown',  code: 'ArrowDown' },
    left:  { key: 'ArrowLeft',  code: 'ArrowLeft' },
    right: { key: 'ArrowRight', code: 'ArrowRight' },
    a:     { key: ' ',          code: 'Space' },
    b:     { key: 'Shift',      code: 'ShiftLeft' },
    x:     { key: 'e',          code: 'KeyE' },
    y:     { key: 'q',          code: 'KeyQ' },
    lb:    { key: '[',          code: 'BracketLeft' },
    rb:    { key: ']',          code: 'BracketRight' },
    lt:    { key: 'Shift',      code: 'ShiftLeft' },
    rt:    { key: 'q',          code: 'KeyQ' },
    view:  { key: 'm',          code: 'KeyM' },
    pause: { key: 'Escape',     code: 'Escape' }
  };
  const GP_BTN_INDEX = {
    0: 'a', 1: 'b', 2: 'x', 3: 'y',
    4: 'lb', 5: 'rb', 6: 'lt', 7: 'rt',
    8: 'view', 9: 'pause',
    12: 'up', 13: 'down', 14: 'left', 15: 'right'
  };
  const GP_RUMBLE = {
    tap:     { d: 35,  w: 0.18, s: 0.0 },
    item:    { d: 80,  w: 0.40, s: 0.0 },
    hit:     { d: 110, w: 0.50, s: 0.35 },
    damage:  { d: 210, w: 0.60, s: 0.85 },
    boss:    { d: 360, w: 1.00, s: 1.00 },
    victory: { d: 260, w: 0.50, s: 0.30 }
  };
  const _gpHeld = new Set();
  const _gpPrevBtn = {};
  const _gpPrevDir = { up: false, down: false, left: false, right: false };
  const _gpState = {
    connected: false,
    id: '',
    index: null,
    axes: { lx: 0, ly: 0, rx: 0, ry: 0 },
    dir: { up: false, down: false, left: false, right: false },
    buttons: {}
  };
  let _gpStyleInjected = false;
  let _gpFocusedEl = null;
  let _gpOwnedByShell = false;
  let _gpRaf = 0;

  function isInShell() {
    try { return !!(global.parent && global.parent !== global); } catch { return false; }
  }

  function ensureGpStyle() {
    if (_gpStyleInjected || !document.head) return;
    _gpStyleInjected = true;
    const st = document.createElement('style');
    st.id = 'noeGpFocusStyle';
    st.textContent = `
      .noe-gp-focus {
        outline: 3px solid #FCD34D !important;
        outline-offset: 2px !important;
        box-shadow: 0 0 0 5px rgba(252,211,77,0.32), 0 8px 20px rgba(0,0,0,0.45) !important;
        position: relative;
        z-index: 60 !important;
      }
    `;
    document.head.appendChild(st);
  }

  function getActiveOverlayRoot() {
    const sec = document.getElementById('noeSecretBanner');
    if (sec) return sec;
    const openDlg = document.querySelector('dialog[open]');
    if (openDlg) return openDlg;
    // Mundo 3 e sub-fases mostram a vitória em uma caixa comum, não em <dialog>
    const win = document.querySelector('div#victoryModal:not([hidden]), #winOverlay.show');
    if (win) return win;
    return null;
  }

  function isMenuScreen() {
    if (global.__noeHandlesGamepadNav) return false;
    return _wantedTrackId === 'menu' || !document.querySelector('canvas#gameCanvas, canvas#game, main canvas');
  }

  function getNavigableElements(root) {
    const scope = root || document;
    const nodes = Array.from(scope.querySelectorAll('a[href], button:not([disabled]), [role="button"]:not([aria-disabled="true"]), [data-node], [data-stage]'));
    return nodes.filter((el) => {
      if (el.id === 'btnCloseToast') return false;
      const cs = global.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0' || cs.pointerEvents === 'none') return false;
      const r = el.getBoundingClientRect();
      return r.width > 6 && r.height > 6 && r.bottom > 0 && r.right > 0 && r.top < global.innerHeight && r.left < global.innerWidth;
    });
  }

  function clearGpFocus() {
    if (_gpFocusedEl) {
      _gpFocusedEl.classList.remove('noe-gp-focus');
      _gpFocusedEl = null;
    }
  }

  function setGpFocus(el) {
    ensureGpStyle();
    if (_gpFocusedEl && _gpFocusedEl !== el) _gpFocusedEl.classList.remove('noe-gp-focus');
    _gpFocusedEl = el || null;
    if (_gpFocusedEl) {
      _gpFocusedEl.classList.add('noe-gp-focus');
      try { _gpFocusedEl.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); } catch {}
    }
  }

  function moveSpatialFocus(dir, root) {
    const items = getNavigableElements(root);
    if (!items.length) return;
    if (!_gpFocusedEl || !items.includes(_gpFocusedEl)) {
      setGpFocus(items[0]);
      sfx('click');
      return;
    }
    const cur = _gpFocusedEl.getBoundingClientRect();
    const cx = cur.left + cur.width / 2;
    const cy = cur.top + cur.height / 2;
    let best = null;
    let bestScore = Infinity;
    for (const el of items) {
      if (el === _gpFocusedEl) continue;
      const r = el.getBoundingClientRect();
      const ex = r.left + r.width / 2;
      const ey = r.top + r.height / 2;
      const dx = ex - cx;
      const dy = ey - cy;
      let primary = 0, perp = 0;
      if (dir === 'right') { if (dx <= 6) continue; primary = dx; perp = Math.abs(dy); }
      else if (dir === 'left') { if (dx >= -6) continue; primary = -dx; perp = Math.abs(dy); }
      else if (dir === 'down') { if (dy <= 6) continue; primary = dy; perp = Math.abs(dx); }
      else if (dir === 'up') { if (dy >= -6) continue; primary = -dy; perp = Math.abs(dx); }
      const score = primary + perp * 2.1;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    if (!best) {
      const idx = items.indexOf(_gpFocusedEl);
      const delta = (dir === 'right' || dir === 'down') ? 1 : -1;
      best = items[(idx + delta + items.length) % items.length];
    }
    setGpFocus(best);
    sfx('click');
  }

  function irPara(url) {
    if (Padrao) Padrao.ir(url);
    else global.location.href = url;
  }

  // Mapa de Mundos pelo controle: View troca entre trilha e mapa geral; Y abre a Arca
  function handleMapAction(action) {
    if (!document.getElementById('mapCanvas') || getActiveOverlayRoot()) return false;
    const id = action === 'view' ? 'btnToggleOverview' : action === 'y' ? 'btnOpenArk' : null;
    const b = id && document.getElementById(id);
    if (!b) return false;
    b.click();
    return true;
  }

  function handleMenuAction(action) {
    const overlay = getActiveOverlayRoot();
    const inMenu = !!overlay || isMenuScreen();
    if (!inMenu) return false;

    if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
      moveSpatialFocus(action, overlay);
      return true;
    }
    if (action === 'lb' || action === 'rb') {
      const items = getNavigableElements(overlay);
      if (items.length) {
        const idx = Math.max(0, items.indexOf(_gpFocusedEl));
        const next = items[(idx + (action === 'rb' ? 1 : -1) + items.length) % items.length];
        setGpFocus(next);
        sfx('click');
      }
      return true;
    }
    if (action === 'a') {
      // Quem estava apertando A na hora da vitória não pula a tela sem querer
      if (overlay && Padrao && Padrao.vitoriaHa() < 500) return true;
      if (_gpFocusedEl && document.contains(_gpFocusedEl)) {
        _gpFocusedEl.click();
      } else {
        const items = getNavigableElements(overlay);
        if (items.length) { setGpFocus(items[0]); items[0].click(); }
      }
      return true;
    }
    if (action === 'b') {
      if (overlay) {
        if (overlay.id === 'noeSecretBanner') { overlay.remove(); clearGpFocus(); return true; }
        const closeBtn = overlay.querySelector('#btnCloseVictory, [aria-label*="Fechar"], button');
        if (closeBtn) { closeBtn.click(); clearGpFocus(); return true; }
        if (typeof overlay.close === 'function') { overlay.close(); clearGpFocus(); return true; }
      } else if (global.location.pathname.includes('mundo-') || global.location.pathname.includes('arca-hub')) {
        irPara('/mapa-mundos/MapaDeMundos.html');
        return true;
      }
      return true;
    }
    return false;
  }

  function dispatchSyntheticKey(type, action) {
    const spec = GP_KEY_MAP[action];
    if (!spec) return;
    try {
      const evt = new KeyboardEvent(type, { key: spec.key, code: spec.code, bubbles: true, cancelable: true });
      global.dispatchEvent(evt);
    } catch {}
  }

  function rumbleDirect(event) {
    const cfg = GP_RUMBLE[event || 'hit'];
    if (!cfg || !navigator.getGamepads) return;
    try {
      const pads = navigator.getGamepads();
      const gp = _gpState.index != null ? pads[_gpState.index] : Array.from(pads).find(Boolean);
      if (gp && gp.vibrationActuator && typeof gp.vibrationActuator.playEffect === 'function') {
        gp.vibrationActuator.playEffect('dual-rumble', {
          duration: cfg.d, startDelay: 0, weakMagnitude: cfg.w, strongMagnitude: cfg.s
        }).catch(() => {});
      }
    } catch {}
  }

  // Unified haptic: routes to shell when inside iframe, or directly to controller when standalone
  function haptic(event) {
    try {
      if (isInShell()) {
        global.parent.postMessage({ type: 'gileade-haptic', event: event || 'hit' }, '*');
      } else {
        rumbleDirect(event);
      }
    } catch {}
  }

  function handleGamepadAction(action, down, fromShell) {
    if (down) unlockAudio();
    if (fromShell) _gpOwnedByShell = true;

    if (down && handleMapAction(action)) return;
    const overlay = getActiveOverlayRoot();
    if (overlay || isMenuScreen()) {
      if (down) handleMenuAction(action);
      return;
    }
    clearGpFocus();

    // Only emit synthetic keys if polling standalone (shell.html already sends keys during gameplay/map trail!)
    if (!fromShell) {
      if (action === 'view' && down) {
        irPara('/mapa-mundos/MapaDeMundos.html');
        return;
      }
      if (down && !_gpHeld.has(action)) {
        _gpHeld.add(action);
        dispatchSyntheticKey('keydown', action);
      } else if (!down && _gpHeld.has(action)) {
        _gpHeld.delete(action);
        dispatchSyntheticKey('keyup', action);
      }
    }
  }

  function getBestGamepad() {
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      if (_gpState.index != null && pads[_gpState.index]) return pads[_gpState.index];
      for (const p of pads) if (p) return p;
    } catch {}
    return null;
  }

  function pollStandaloneGamepad() {
    const pad = getBestGamepad();
    if (pad) {
      _gpState.connected = true;
      _gpState.id = pad.id || 'Gamepad';
      _gpState.index = pad.index;
      const dz = 0.18;
      const lx = Math.abs(pad.axes[0] || 0) > dz ? (pad.axes[0] || 0) : 0;
      const ly = Math.abs(pad.axes[1] || 0) > dz ? (pad.axes[1] || 0) : 0;
      const rx = Math.abs(pad.axes[2] || 0) > dz ? (pad.axes[2] || 0) : 0;
      const ry = Math.abs(pad.axes[3] || 0) > dz ? (pad.axes[3] || 0) : 0;
      _gpState.axes = { lx, ly, rx, ry };

      const curDir = {
        up:    !!(pad.buttons[12]?.pressed) || ly < -0.35,
        down:  !!(pad.buttons[13]?.pressed) || ly > 0.35,
        left:  !!(pad.buttons[14]?.pressed) || lx < -0.35,
        right: !!(pad.buttons[15]?.pressed) || lx > 0.35
      };
      _gpState.dir = curDir;

      // Always record button snapshot so any game can read live state
      Object.entries(GP_BTN_INDEX).forEach(([idx, act]) => {
        const b = pad.buttons[idx];
        const pressed = !!b && (b.pressed || (typeof b.value === 'number' && b.value > 0.35));
        _gpState.buttons[act] = pressed;
      });

      // Only dispatch actions when NOT owned by parent Xbox shell (prevents double-firing)
      if (!_gpOwnedByShell && !isInShell()) {
        for (const d of ['up', 'down', 'left', 'right']) {
          if (curDir[d] && !_gpPrevDir[d]) handleGamepadAction(d, true, false);
          else if (!curDir[d] && _gpPrevDir[d]) handleGamepadAction(d, false, false);
          _gpPrevDir[d] = curDir[d];
        }
        Object.entries(GP_BTN_INDEX).forEach(([idx, act]) => {
          if (act === 'up' || act === 'down' || act === 'left' || act === 'right') return;
          const down = !!_gpState.buttons[act];
          const was = !!_gpPrevBtn[idx];
          if (down && !was) handleGamepadAction(act, true, false);
          else if (!down && was) handleGamepadAction(act, false, false);
          _gpPrevBtn[idx] = down;
        });
      }
    } else if (_gpState.connected) {
      _gpState.connected = false;
      _gpState.index = null;
      _gpState.id = '';
      for (const a of Array.from(_gpHeld)) { _gpHeld.delete(a); dispatchSyntheticKey('keyup', a); }
    }
    _gpRaf = (Padrao ? Padrao.quadroNativo : requestAnimationFrame)(pollStandaloneGamepad);
  }

  function getGamepadState() {
    return { ..._gpState, axes: { ..._gpState.axes }, dir: { ..._gpState.dir }, buttons: { ..._gpState.buttons } };
  }

  global.addEventListener('gamepadconnected', (e) => {
    _gpState.connected = true;
    _gpState.id = e.gamepad?.id || 'Gamepad';
    _gpState.index = e.gamepad?.index ?? null;
    unlockAudio();
  });
  global.addEventListener('gamepaddisconnected', (e) => {
    if (_gpState.index === e.gamepad?.index) {
      _gpState.connected = false;
      _gpState.index = null;
    }
  });

  // Receive unlock / mute / gamepad action signals from parent Xbox shell
  global.addEventListener('message', (e) => {
    if (!e || !e.data) return;
    if (e.data.type === 'noe-audio-unlock') {
      unlockAudio();
    } else if (e.data.type === 'noe-audio-mute') {
      setMuted(!!e.data.muted);
    } else if (e.data.type === 'noe-gp-action' && e.data.action) {
      handleGamepadAction(e.data.action, !!e.data.down, true);
    }
  });

  if (!_gpRaf) _gpRaf = (Padrao ? Padrao.quadroNativo : requestAnimationFrame)(pollStandaloneGamepad);

  // Pause scheduling cleanly when tab is hidden
  document.addEventListener('visibilitychange', () => {
    if (!_audioCtx || !_musicGain) return;
    if (_soundPaused) return;
    if (document.hidden) {
      _musicGain.gain.setTargetAtTime(0, _audioCtx.currentTime, 0.05);
    } else if (!_muted && _wantedTrackId) {
      const tr = TRACKS[_wantedTrackId] || TRACKS.menu;
      _musicGain.gain.setTargetAtTime(tr.vol * _volMusic, _audioCtx.currentTime, 0.08);
    }
  });

  global.NoeCore = {
    COYOTE_FRAMES,
    BUFFER_FRAMES,
    sfx,
    haptic,
    rumble: rumbleDirect,
    playMusic,
    stopMusic,
    setMuted,
    toggleMute,
    isMuted,
    setVolumes,
    pausarSom,
    focar: setGpFocus,
    unlockAudio,
    getTrackForLocation,
    getGamepadState,
    handleGamepadAction,
    triggerHitstop,
    consumeHitstop,
    stepHorizontal,
    stepSwim,
    updateJumpState,
    isStomp,
    bouncePlayer,
    updateBossFSM,
    drawBossTelegraph,
    drawArenaMech,
    drawSecretPortal,
    getProgress,
    saveProgress,
    discoverSecret,
    completeSecret,
    showSecretOverlay
  };
})(window);
