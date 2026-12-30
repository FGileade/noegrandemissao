import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { criarSlots } from '../public/gileade/slots.js';

function banco(inicial = {}) {
  const docs = new Map(Object.entries(inicial));
  const b = { uid: 'a', docs, espera: null };
  b.slots = criarSlots({
    uid: () => b.uid,
    lerDoc: async (u, id) => docs.get(`${u}/${id}`) ?? null,
    gravarDoc: async (u, id, data) => { await b.espera; docs.set(`${u}/${id}`, { data, savedAtMs: 5 }); },
    resumo: (p) => `fase ${p.ultimaFase}`
  });
  return b;
}

test('3 slots: grava, lista e lê', async () => {
  const b = banco();
  b.slots.abrir();
  await b.slots.gravar('2', '{"ultimaFase":"1-2"}');
  assert.deepEqual(await b.slots.listar(), [
    { id: 'main', numero: 1, resumo: null, quando: null },
    { id: '2', numero: 2, resumo: 'fase 1-2', quando: 5 },
    { id: '3', numero: 3, resumo: null, quando: null }
  ]);
  assert.equal(await b.slots.ler('2'), '{"ultimaFase":"1-2"}');
  await assert.rejects(b.slots.ler('3'));
  await assert.rejects(b.slots.gravar('4', '{}'));
  await assert.rejects(b.slots.gravar('main', 'quebrado'));
});

test('save que esta versão não entende ocupa o slot', async () => {
  const b = banco({ 'a/main': { data: '???', savedAtMs: 1 } });
  b.slots.abrir();
  assert.equal((await b.slots.listar())[0].resumo, 'Partida de outra versão');
  await assert.rejects(b.slots.ler('main'));
});

test('progresso de uma conta nunca vai para outra', async () => {
  const b = banco();
  b.slots.abrir();
  let soltar;
  b.espera = new Promise((r) => { soltar = r; });
  const primeira = b.slots.gravar('main', '{"n":1}');
  const segunda = b.slots.gravar('main', '{"n":2}');
  await new Promise((r) => setTimeout(r, 5));
  b.uid = 'b';
  b.slots.abrir();
  soltar();
  await primeira;
  await assert.rejects(segunda);
  assert.deepEqual([...b.docs.keys()], ['a/main']);
  b.slots.fechar();
  await assert.rejects(b.slots.gravar('main', '{}'));
});

test('login: ida com PKCE, código fora da barra e volta conferida', async () => {
  const guardado = new Map();
  const g = globalThis;
  const define = (k, value) => Object.defineProperty(g, k, { value, configurable: true, writable: true });
  let destino = null, barra = null, pedido = null;
  const abrir = async (pathname, search, n) => {
    define('location', { origin: 'https://jogo.test', pathname, search, replace: (u) => { destino = new URL(u); } });
    return import(`../public/gileade/sso.js?${n}`);
  };
  define('sessionStorage', { getItem: (k) => guardado.get(k) ?? null, setItem: (k, v) => guardado.set(k, v), removeItem: (k) => guardado.delete(k) });
  define('history', { replaceState: (_a, _b, u) => { barra = u; } });
  define('fetch', async (_u, o) => { pedido = JSON.parse(o.body); return new Response(JSON.stringify({ customToken: 'ficha' })); });

  await (await abrir('/', '', 1)).irAoPortal();
  const q = destino.searchParams;
  assert.equal(q.get('game'), 'noe-a-grande-missao');
  assert.equal(q.get('redirect_uri'), 'https://jogo.test/sso/retorno');
  assert.equal(barra, null);

  let ficha = null;
  const volta = await abrir('/sso/retorno', `?code=abc&state=${q.get('state')}`, 2);
  assert.equal(barra, '/');
  await volta.receberVolta(async (t) => { ficha = t; });
  assert.equal(ficha, 'ficha');
  assert.equal(createHash('sha256').update(pedido.code_verifier).digest('base64url'), q.get('code_challenge'));
  await assert.rejects(volta.receberVolta(async () => {}), 'a mesma volta não vale duas vezes');

  await (await abrir('/', '', 3)).irAoPortal();
  const falsa = await abrir('/sso/retorno', '?code=abc&state=outro', 4);
  await assert.rejects(falsa.receberVolta(async () => assert.fail('não pode entrar')));
});
