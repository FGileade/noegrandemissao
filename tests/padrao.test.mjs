import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { direcoesDoAnalogico, trocarBotao, vizinho } from '../public/gileade/regras.js';
import { TABELA } from '../public/gileade/vibracao.js';

/** Roda o começo de game_core.js (Padrão Gileade) com um navegador mínimo. */
function abrir({ casca = null } = {}) {
  let nativo = null;
  class Storage { constructor() { this.m = new Map(); } getItem(k) { return this.m.get(k) ?? null; } setItem(k, v) { this.m.set(k, String(v)); } removeItem(k) { this.m.delete(k); } }
  const w = { Storage, localStorage: new Storage(), requestAnimationFrame: (f) => { nativo = f; return 1; }, addEventListener() {}, console, performance, devicePixelRatio: 1 };
  w.window = w;
  w.parent = casca ? { NoeCasca: casca } : w;
  w.document = { addEventListener() {}, getElementById: () => null, querySelector: () => null, head: null };
  w.setInterval = () => 0;
  const codigo = fs.readFileSync(new URL('../public/game_core.js', import.meta.url), 'utf8');
  const fim = codigo.indexOf('/* Shared physics');
  vm.runInNewContext(codigo.slice(0, fim), w);
  return { w, quadro: (t) => { const f = nativo; nativo = null; f(t); } };
}
const cascaFalsa = (mais = {}) => {
  const c = { t: '{}', lerProgresso: () => c.t, gravarProgresso: (x) => { c.t = x; }, pausado: () => false, qualidade: () => 'auto', deToque: () => false, entrada: () => 'xbox', nomes: () => ({ a: 'A', b: 'B', x: 'X', y: 'Y' }), ...mais };
  return c;
};

test('convidado não deixa progresso no aparelho', () => {
  const casca = cascaFalsa();
  const { w } = abrir({ casca });
  w.localStorage.setItem('noe_progress', JSON.stringify({ completed: ['1-1'] }));
  assert.equal(w.localStorage.m.size, 0);
  assert.deepEqual(JSON.parse(casca.t).completed, ['1-1']);
  w.localStorage.setItem('outra', '1');
  assert.equal(w.localStorage.m.size, 1);
});

test('fase que regrava só uma parte não apaga o que já foi conquistado', () => {
  const casca = cascaFalsa();
  const { w } = abrir({ casca });
  const g = (o) => w.localStorage.setItem('noe_progress', JSON.stringify(o));
  g({ completed: ['1-1'], secretsDiscovered: ['1-S'], stageStats: { '1-1': { stars: 3, scrolls: 3, leaf: 1 } } });
  g({ completed: ['1-2'], stageStats: { '1-1': { stars: 1, scrolls: 0, leaf: 0 } } });
  const p = JSON.parse(w.localStorage.getItem('noe_progress'));
  assert.deepEqual(p.completed, ['1-1', '1-2']);
  assert.deepEqual(p.secretsDiscovered, ['1-S']);
  assert.equal(p.stageStats['1-1'].stars, 3);
  w.localStorage.removeItem('noe_progress');
  assert.equal(casca.t, '{}');
});

for (const hz of [60, 75, 120, 144]) {
  test(`a fase anda a 60 quadros por segundo em tela de ${hz} Hz`, () => {
    const { w, quadro } = abrir();
    let n = 0;
    const laco = () => { n++; w.requestAnimationFrame(laco); };
    w.requestAnimationFrame(laco);
    for (let i = 0; i < hz * 5; i++) quadro((i * 1000) / hz);
    assert.ok(Math.abs(n / 5 - 60) <= 1.5, `${n / 5} por segundo`);
  });
}

test('a pausa para a fase e a volta continua do mesmo ponto', () => {
  const { w, quadro } = abrir();
  let n = 0;
  const laco = () => { n++; w.requestAnimationFrame(laco); };
  w.requestAnimationFrame(laco);
  for (let i = 0; i < 10; i++) quadro(i * 16.67);
  const antes = n;
  w.NoePadrao.pausar(true);
  for (let i = 10; i < 200; i++) quadro(i * 16.67);
  assert.equal(n, antes);
  w.NoePadrao.pausar(false);
  for (let i = 200; i < 210; i++) quadro(i * 16.67);
  assert.ok(n > antes && n <= antes + 12);
});

test('as dicas falam do botão em uso e não mexem no resto do texto', () => {
  const { w } = abrir({ casca: cascaFalsa() });
  const d = w.NoePadrao.dica;
  assert.equal(d('Pressione AÇÃO (E) para resgatar o Tucano!'), 'Pressione X para resgatar o Tucano!');
  assert.equal(d('Cuidado! Use Cajado (E), Pedra (Q) ou Esquiva (Shift).'), 'Cuidado! Use Cajado (X), Pedra (Y) ou Esquiva (B).');
  assert.equal(d('Nade em 8 direções e use E para resgatar!'), 'Nade em 8 direções e use X para resgatar!');
  assert.equal(d('E/Q'), 'X/Y');
  assert.equal(d('E agora? Escorpião Gigante'), 'E agora? Escorpião Gigante');
  const t = abrir({ casca: cascaFalsa({ entrada: () => 'teclado' }) }).w.NoePadrao.dica;
  assert.equal(t('Use Cajado (E)'), 'Use Cajado (E)');
});

test('estrelas: animal, 3 fragmentos, folha', () => {
  const { w } = abrir();
  assert.deepEqual([[0, 0], [2, 1], [3, 0], [3, 1]].map((x) => w.NoePadrao.estrelas(...x)), [1, 1, 2, 3]);
});

test('analógico: zona morta e diagonais', () => {
  assert.deepEqual(direcoesDoAnalogico(0.1, 0.05, 0.15), []);
  assert.deepEqual(direcoesDoAnalogico(1, 0.1, 0.15), ['right']);
  assert.deepEqual(direcoesDoAnalogico(-0.7, 0.7, 0.15), ['left', 'down']);
});

test('trocar botão não deixa duas ações no mesmo botão', () => {
  const b = trocarBotao({ a: 0, b: 1, x: 2, y: 3 }, 'a', 2);
  assert.deepEqual(b, { a: 2, b: 1, x: 0, y: 3 });
  assert.equal(new Set(Object.values(trocarBotao(b, 'y', 5))).size, 4);
});

test('menu: foco anda na grade', () => {
  const c = (left, top) => ({ left, top, width: 100, height: 40 });
  const g = [c(0, 0), c(120, 0), c(0, 60), c(120, 60)];
  assert.equal(vizinho(g, 0, 'right'), 1);
  assert.equal(vizinho(g, 0, 'down'), 2);
  assert.equal(vizinho(g, 3, 'up'), 1);
  assert.equal(vizinho(g, 1, 'right'), 1);
  assert.equal(vizinho(g, 2, 'down'), 0);
});

test('vibração segue a tabela do padrão', () => {
  const r = Object.fromEntries(Object.entries(TABELA).map(([k, v]) => [k, [v.ms, v.leve, v.forte, v.aparelho]]));
  assert.deepEqual(r, {
    tap: [undefined, undefined, undefined, 10], item: [80, 0.4, 0, 20], hit: [120, 0.5, 0.4, 40], damage: [220, 0.6, 0.9, 80],
    boss: [400, 1, 1, [60, 40, 120]], victory: [300, 0.5, 0.3, [40, 60, 40]], lowhp: [100, 0, 0.4, 30]
  });
});

test('contraste dos menus e da carcaça', () => {
  const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const razao = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const textos = [['#ffffff', '#8f4d26'], ['#ffffff', '#15803d'], ['#ffffff', '#10212b'], ['#ffffff', '#1b2c36'], ['#dbeafe', '#10212b'], ['#fcd34d', '#04151f'], ['#1c1400', '#fcd34d'], ['#b9cad5', '#1b2c36'], ['#93c5fd', '#04151f'], ['#f3f6f3', '#262c26'], ['#ffffff', '#c02626'], ['#ffffff', '#1d5fc4'], ['#1c1400', '#eab308'], ['#06210c', '#4ade80'], ['#ffedd5', '#8f4d26']];
  const linhas = [['#d9a566', '#6a3210'], ['#8fb3c9', '#10212b'], ['#8fb3c9', '#1b2c36'], ['#7a929f', '#1b2c36'], ['#6b8a6b', '#171b17'], ['#93a893', '#0b0d0b'], ['#fcd34d', '#04151f'], ['#86efac', '#15803d']];
  for (const [a, b] of textos) assert.ok(razao(a, b) >= 4.5, `${a} em ${b}: ${razao(a, b).toFixed(2)}`);
  for (const [a, b] of linhas) assert.ok(razao(a, b) >= 3, `${a} em ${b}: ${razao(a, b).toFixed(2)}`);
  // #107C10 é a cor pedida pelo padrão para a borda da carcaça
  assert.ok(razao('#107c10', '#101210') >= 3, `borda: ${razao('#107c10', '#101210').toFixed(2)}`);
});
