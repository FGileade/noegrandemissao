// Casca de Noé: A Grande Missão no Padrão Gileade Games.
// Cuida da entrada, menus, save, pausa, carcaça, controle, vibração, voltar e atualização.
// As fases rodam dentro da moldura (iframe) e conversam com a casca por window.NoeCasca.
import { cabecalho, el, abrirTela, iniciarNucleo, controleOcupado } from './nucleo.js';
import {
  abrirCarregar, abrirInstalador, abrirSalvar, abrirSuporte, controles, emTelaCheia, entrarTelaCheia, iniciarTela, iniciarVoltar,
  irParaPlataforma, jogoInstalado, mostrarAviso, observarControle, pausaMudou, telaAberta, temTelaCheia, voltarTela
} from './index.js';
import { abrirConta, conta, contaReal, iniciarConta } from './conta.js';
import { PASSO } from './sso.js';
import { iniciarVibracao, pararVibracao, temVibracao, vibrar } from './vibracao.js';
import { direcoesDoAnalogico, trocarBotao, vizinho } from './regras.js';

const JOGO = 'Noé: A Grande Missão';
const MAPA = '/mapa-mundos/MapaDeMundos.html';
const ARCA = '/arca-hub/TelaDaArca.html';
const LOGO = '/brand/logo-oficial-azul-transparente-v1.png';

const $ = (s) => document.querySelector(s);
const carcaca = $('#carcaca');
const quadro = $('#jogo');
const espera = $('#carregando');
const camada = $('#menus');

// ------------------------------------------------------------------ preferências (só isto fica no aparelho)
const PREFS = 'gg_shell_settings_v1';
const PADRAO_BOTOES = { a: 0, b: 1, x: 2, y: 3 };
const prefs = { pcShell: false, carcaca: 'completa', haptics: 'soft', deadzone: 0.15, qualidade: 'auto', musica: 0.7, efeitos: 1, botoes: { ...PADRAO_BOTOES } };
try {
  const lidas = JSON.parse(localStorage.getItem(PREFS) || '{}');
  Object.assign(prefs, lidas, { botoes: { ...PADRAO_BOTOES, ...(lidas.botoes || {}) } });
} catch { /* sem armazenamento: usa o padrão */ }
function guardarPrefs() {
  try { localStorage.setItem(PREFS, JSON.stringify(prefs)); } catch { /* navegador sem armazenamento */ }
}

// ------------------------------------------------------------------ estado
let emJogo = false;     // há uma partida (mapa, arca ou fase) aberta na moldura
let pausado = true;
let entrada = controles().length ? 'xbox' : matchMedia('(pointer: coarse)').matches ? 'toque' : 'teclado';
let toqueVisto = false;
let progresso = '{}';
let slot = null;        // slot em uso na conta
let sessao = null;      // 'conta' | 'convidado'
let faseAberta = null;
let gravacao = 0;
let partida = 0;        // muda a cada partida aberta, para um envio antigo não mexer na nova
let versao = { versao: 'local', data: null, ambiente: 'local' };

const noJogo = () => { try { return quadro.contentWindow; } catch { return null; } };
const padrao = () => { try { return noJogo()?.NoePadrao; } catch { return null; } };
const lido = () => { try { return JSON.parse(progresso) || {}; } catch { return {}; } };
const animais = (p) => new Set((p.completed || []).filter((c) => /^[1-5]-[1-5]$/.test(c))).size;
const temPartida = () => { const p = lido(); return animais(p) > 0 || !!p.ultimaFase; };
export const resumo = (p) => `${p.ultimaFase ? `Fase ${p.ultimaFase} · ` : animais(p) ? '' : 'Começo · '}${animais(p)} de 25 animais`;
const coarse = () => matchMedia('(pointer: coarse)').matches;
const deToque = () => coarse() || toqueVisto;
const comControle = () => controles().length > 0;

// ------------------------------------------------------------------ save
let mudancas = 0; // conta as mudanças, para saber se algo mudou durante um envio
let enviadas = 0;
const pendente = () => sessao === 'conta' && !!slot && mudancas !== enviadas;
async function gravarConta(id) {
  const n = mudancas, dona = partida;
  await conta.gravar(id, progresso);
  if (dona !== partida) return; // trocou de partida ou saiu da conta enquanto gravava
  slot = id;
  enviadas = n;
  if (pendente()) agendar(1500); // o jogo andou durante o envio
}
function agendar(ms) {
  clearTimeout(gravacao);
  gravacao = setTimeout(() => {
    gravarConta(slot).catch(() => {
      if (!pendente()) return;
      mostrarAviso('save', 'Não deu para salvar agora. Vou tentar de novo.', 3000);
      agendar(20000);
    });
  }, ms);
}
function agendarGravacao() {
  mudancas++;
  if (pendente()) agendar(1500);
}
function gravarJa() {
  if (!pendente()) return Promise.resolve();
  clearTimeout(gravacao);
  return gravarConta(slot);
}
const enviarQuieto = () => { gravarJa().catch(() => { if (pendente()) agendar(20000); }); };
const ate = (ms, tarefa) => Promise.race([tarefa, new Promise((_, falhar) => setTimeout(() => falhar(new Error('tempo')), ms))]);
/** Troca a partida em uso. O que falta enviar da anterior já saiu por enviarQuieto(). */
function usarPartida(dados, id) {
  clearTimeout(gravacao);
  partida++;
  progresso = dados;
  slot = id;
  enviadas = mudancas;
}
addEventListener('online', enviarQuieto);

// ------------------------------------------------------------------ moldura do jogo
let tempoEspera = 0;
function carregando() {
  espera.hidden = false;
  clearTimeout(tempoEspera);
  tempoEspera = setTimeout(() => { espera.hidden = true; }, 12000);
}
function abrirNaMoldura(endereco) {
  carregando();
  noJogo().location.replace(endereco);
}
quadro.addEventListener('load', () => {
  const w = noJogo();
  try { if (!w || w.location.href === 'about:blank') return; } catch { return; }
  clearTimeout(tempoEspera);
  tempoEspera = setTimeout(() => { espera.hidden = true; }, 220);
  for (const tipo of ['pointerdown', 'keydown']) w.addEventListener(tipo, (e) => { if (e.isTrusted) usou(e); }, { capture: true, passive: true });
  for (const tipo of ['click', 'touchend', 'keydown']) {
    w.addEventListener(tipo, (e) => {
      if (!e.isTrusted || pausado || (tipo === 'keydown' && ['Escape', 'F11'].includes(e.key))) return;
      if (temTelaCheia() && !emTelaCheia()) void entrarTelaCheia();
    }, { capture: true, passive: true });
  }
  w.addEventListener('keydown', (e) => {
    if (e.isTrusted && !e.repeat && (e.key === 'Escape' || e.code === 'KeyP')) { e.preventDefault(); e.stopImmediatePropagation(); teclaDeVoltar(); }
    else if (e.isTrusted && !e.repeat && e.code === 'KeyM') descer('view');
  }, true);
  w.addEventListener('contextmenu', (e) => e.preventDefault());
  // No mapa e na Arca o canto de baixo é da barra da tela: o botão de pausa sobe
  $('#pausaPc').classList.toggle('alto', !naFase());
  if (!pausado) focarJogo();
});
function focarJogo() { try { quadro.focus({ preventScroll: true }); noJogo().focus(); } catch { /* ainda carregando */ } }

function pausar(sim) {
  if (pausado === sim) return;
  pausado = sim;
  pararVibracao();
  soltarTudo();
  padrao()?.pausar(sim);
  pausaMudou();
  if (sim) enviarQuieto(); else focarJogo();
}

// ------------------------------------------------------------------ telas de menu
const pilha = []; // { no, voltar, montar, foco }
const topo = () => pilha[pilha.length - 1];
function itens(no = topo()?.no) {
  return Array.from(no?.querySelectorAll('button:not(:disabled), a[href]') ?? []).filter((x) => x.getClientRects().length);
}
let focado = null; // o navegador solta o foco quando a janela perde a vez; o controle continua de onde estava
function focar(x) {
  if (!x) return;
  focado = x;
  itens().forEach((o) => o.classList.toggle('foco', o === x && entrada !== 'toque'));
  x.focus({ preventScroll: true });
  x.scrollIntoView({ block: 'nearest' });
}
function pintar(manter) {
  const t = topo();
  if (!t) return;
  const antes = manter && document.activeElement?.dataset?.id;
  const novo = t.montar();
  t.no.replaceWith(novo);
  t.no = novo;
  const alvo = (antes && novo.querySelector(`[data-id="${antes}"]`)) || novo.querySelector('[data-foco]') || itens(novo)[0];
  focar(alvo);
}
function abrir(montar, voltar) {
  if (topo()) topo().no.hidden = true;
  const t = { montar, voltar: voltar || fechar, no: document.createElement('div') };
  camada.append(t.no);
  pilha.push(t);
  pintar();
}
function fechar() {
  pilha.pop()?.no.remove();
  if (topo()) { topo().no.hidden = false; pintar(); }
}
function limpar() { while (pilha.length) pilha.pop().no.remove(); }

const op = (texto, acao, mais = {}) => el('button', { type: 'button', class: `op ${mais.classe || ''}`, 'data-id': mais.id || texto, 'data-foco': !!mais.foco, disabled: !!mais.desligado, 'aria-pressed': mais.marcado === undefined ? undefined : String(mais.marcado), click: acao }, texto, mais.nota ? el('small', {}, mais.nota) : null);
const P = (texto, classe = '') => el('p', { class: `texto ${classe}` }, texto);
const lista = (classe, ...f) => el('div', { class: `lista ${classe}` }, ...f);

function dicas(voltar = true) {
  if (entrada === 'toque') return null;
  const t = (n, c = '') => el('span', { class: `tecla ${c}` }, n);
  return entrada === 'xbox'
    ? el('span', { class: 'dicas' }, el('span', {}, t('A', 'a'), 'Confirmar'), voltar ? el('span', {}, t('B', 'b'), 'Voltar') : null)
    : el('span', { class: 'dicas' }, el('span', {}, t('Enter'), 'Confirmar'), voltar ? el('span', {}, t('Esc'), 'Voltar') : null);
}
function tela(classe, titulo, miolo, rodape, opc = {}) {
  return el('section', { class: `tela-menu ${classe}`, 'aria-label': titulo || JOGO },
    el('header', { class: 'cabeca' }, el('img', { class: 'marca', src: LOGO, alt: 'Gileade Games' }), titulo ? el('h1', {}, titulo) : null,
      opc.voltar !== false && titulo ? el('button', { type: 'button', class: 'voltar', 'data-id': 'voltar', click: teclaDeVoltar }, 'Voltar') : null),
    el('div', { class: 'miolo' }, ...[].concat(miolo)),
    el('footer', { class: 'pe' }, rodape || null, dicas(opc.voltar !== false)));
}
const assinatura = () => el('span', {}, 'Developed by ', el('a', { href: 'https://gileadehub.com.br/', target: '_blank', rel: 'noopener noreferrer' }, 'Gileade HUB'));

function confirmar(titulo, texto, sim, acao) {
  const t = abrirTela(titulo);
  const sair = () => { t.fechar(); if (!pausado) focarJogo(); };
  t.trocar(cabecalho(titulo, sair), el('p', {}, texto),
    el('div', { class: 'lista' },
      el('button', { type: 'button', class: 'principal', 'data-foco': true, click: sair }, 'Voltar'),
      el('button', { type: 'button', click: () => { sair(); acao(); } }, sim)));
}

// ---- título
function telaTitulo() {
  const convite = entrada === 'toque' ? 'Toque para começar' : entrada === 'xbox' ? 'Aperte A para começar' : 'Aperte Enter para começar';
  return tela('arte titulo-tela', '', [
    el('div', { class: 'arca', role: 'img', 'aria-label': 'Arca de Noé' }),
    el('div', { class: 'titulo' }, el('b', {}, 'NOÉ'), el('span', {}, 'A Grande Missão')),
    op(convite, passarTitulo, { classe: 'principal comecar', id: 'comecar', foco: true })
  ], el('span', {}, 'Inspirado em Gênesis 6 a 9'), { voltar: false });
}
let contaPronta = Promise.resolve();
async function passarTitulo() {
  if (!sessao) {
    // Quem já entrou antes volta direto para a conta; sem resposta em 5 s, a escolha aparece
    const aviso = setTimeout(() => mostrarAviso('conta', 'Abrindo a sua conta…', 5000), 400);
    await ate(5000, contaPronta).catch(() => undefined);
    clearTimeout(aviso);
    if (topo()?.montar !== telaTitulo) return;
  }
  abrir(sessao ? telaMenu : telaEntrada);
}

// ---- entrada
let recado = '';
function telaEntrada() {
  return tela('', 'Como você quer jogar?', [
    lista('', op('Login', entrarComConta, { classe: 'principal', foco: true }), op('Jogar como convidado', () => entrar('convidado'))),
    P('Login salva o progresso na sua conta Gileade Games. Convidado joga sem salvar.'),
    recado ? P(recado, 'fraco') : null
  ]);
}
const EM_CURSO = 'Abrindo a sua conta…';
async function entrarComConta() {
  if (recado === EM_CURSO) return;
  recado = EM_CURSO;
  pintar(true);
  try {
    if (!await ate(12000, abrirConta(resumo))) return; // a página está indo ao portal
    await ate(12000, entrarNaConta());
  } catch {
    recado = navigator.onLine === false ? 'Você está sem internet. Entre quando ela voltar, ou jogue como convidado.' : 'Não deu para entrar agora. Tente de novo, ou jogue como convidado.';
    if (topo()?.montar === telaEntrada) pintar(true);
  }
}
/** Lê os slots e deixa a partida mais recente pronta para continuar. */
async function entrarNaConta() {
  const antes = sessao;
  let lidos = await conta.listar();
  let trazido = null;
  if (contaReal()) trazido = await trazerDoAparelho(lidos);
  if (trazido) lidos = await conta.listar();
  const recente = lidos.filter((x) => x.resumo !== null).sort((a, b) => (b.quando || 0) - (a.quando || 0))[0];
  const dados = recente ? await conta.ler(recente.id).catch(() => null) : null;
  if (sessao !== antes) return; // demorou, e a pessoa já escolheu jogar como convidado
  entrar('conta', dados ? { dados, id: recente.id } : null);
  if (trazido) mostrarAviso('save', `O progresso deste aparelho foi para o slot ${trazido}.`, 5000);
}
/** O jogo antigo salvava no aparelho. No primeiro login isso vai para um slot vazio, e só sai daqui depois de gravado. */
async function trazerDoAparelho(lidos) {
  let antigo = null;
  try { antigo = localStorage.getItem('noe_progress'); } catch { return null; }
  if (!antigo) return null;
  let p = null;
  try { p = JSON.parse(antigo); } catch { return null; }
  const vazio = lidos.find((x) => x.resumo === null);
  if (!p || !Array.isArray(p.completed) || !p.completed.length || !vazio) return null;
  try { await conta.gravar(vazio.id, antigo); } catch { return null; }
  try { localStorage.removeItem('noe_progress'); } catch { /* fica no aparelho */ }
  return vazio.numero;
}
function entrar(como, salva = null) {
  sessao = como;
  recado = '';
  try { sessionStorage.setItem('gge_entrada', como === 'convidado' ? 'convidado' : 'conta'); } catch { /* só nesta aba */ }
  usarPartida(salva?.dados ?? '{}', salva?.id ?? null);
  limpar();
  abrir(telaTitulo);
  abrir(telaMenu);
}

// ---- menu principal
function telaMenu() {
  const convidado = sessao !== 'conta';
  return tela('', JOGO, [
    lista('duas',
      temPartida() ? op('Continuar', () => jogar(MAPA), { classe: 'principal toda', foco: true, nota: resumo(lido()) }) : null,
      op('Novo jogo', novoJogo, { classe: temPartida() ? '' : 'principal toda', foco: !temPartida() }),
      convidado ? null : op('Carregar partida', carregarPartida),
      op('Configurações', () => abrir(telaConfig)),
      op('Créditos', () => abrir(telaCreditos)),
      jogoInstalado() ? null : op('Instalar o jogo', () => abrirInstalador({ nome: JOGO, icone: '/pwa-192x192.png' })),
      op(convidado ? 'Entrar com a conta' : 'Sair da conta', convidado ? trocarParaConta : sairDaConta),
      op('Ir para a Gileade Games', () => { ate(4000, gravarJa()).catch(() => undefined).then(irParaPlataforma); }, { classe: 'simples toda' })),
    P(convidado ? 'Convidado: o progresso não é salvo.' : `Conta: ${conta.nome} · progresso salvo na conta`, 'fraco')
  ], assinatura());
}
function trocarParaConta() {
  const ir = () => { sessao = null; abrir(telaEntrada); };
  if (temPartida()) confirmar('Entrar com a conta?', 'A partida de convidado recomeça quando você entra.', 'Entrar', ir);
  else ir();
}
async function sairDaConta() {
  const sair = () => { sessao = null; usarPartida('{}', null); void conta.sair().catch(() => undefined); limpar(); abrir(telaTitulo); };
  try { await ate(4000, gravarJa()); } catch { confirmar('Sair sem salvar?', 'A sua conta não confirmou a última gravação. O que falta salvar será perdido.', 'Sair', sair); return; }
  sair();
}

function novoJogo() {
  const comecar = () => { enviarQuieto(); usarPartida('{}', null); abrir(telaHistoria); };
  if (sessao !== 'conta' && temPartida()) confirmar('Começar de novo?', 'A partida de convidado atual será perdida.', 'Novo jogo', comecar);
  else comecar();
}
async function escolherSlotVazio() {
  if (sessao !== 'conta') return;
  try {
    const vazio = (await conta.listar()).find((s) => s.resumo === null);
    if (vazio) { await gravarConta(vazio.id); mostrarAviso('save', `Salvando no slot ${vazio.numero}`, 2500); }
    else mostrarAviso('save', 'Os 3 slots estão ocupados. Escolha um em Pausa, Salvar.', 4000);
  } catch { mostrarAviso('save', 'Não deu para abrir os slots da conta.', 3000); }
}
function carregarPartida() {
  let escolhido = null;
  abrirCarregar({
    listar: conta.listar,
    carregar: async (id) => { await gravarJa(); const d = await conta.ler(id); escolhido = { id, d }; },
    aoCarregar: () => { usarPartida(escolhido.d, escolhido.id); jogar(MAPA); }
  });
}

// ---- história e licença do jogo
function telaHistoria() {
  return tela('', 'A missão de Noé', [
    el('div', { class: 'cartao' },
      P('Antes do dilúvio, Noé atravessa cinco mundos para levar os animais em segurança até a Arca. Ninguém é ferido: o cajado afasta e as pedras distraem.'),
      P('Baseado em Gênesis 6 a 9. As fases, os guardiões, os mecanismos e os itens escondidos são criação do jogo.', 'fraco')),
    lista('', op('Começar a missão', () => { void escolherSlotVazio(); jogar(MAPA); }, { classe: 'principal', foco: true }))
  ]);
}

function jogar(endereco) {
  limpar();
  emJogo = true;
  if (endereco) abrirNaMoldura(endereco);
  pausar(false);
  desenhar();
}

// ---- pausa
function abrirPausa() {
  if (!emJogo || pausado || telaAberta()) return;
  pausar(true);
  abrir(telaPausa, continuar);
}
function continuar() { limpar(); pausar(false); }
function naFase() { try { return !!noJogo().document.getElementById('gameCanvas'); } catch { return false; } }
function clicarNaFase(id) { continuar(); try { noJogo().document.getElementById(id)?.click(); } catch { /* tela sem esse botão */ } }
function telaPausa() {
  return tela('leve', 'Pausa', [lista('duas',
    op('Continuar', continuar, { classe: 'principal toda', foco: true }),
    op('Salvar', salvar),
    op('Como jogar', () => abrir(telaComoJogar)),
    op('Mapa de mundos', () => jogar(MAPA)),
    op('Arca', () => jogar(ARCA)),
    naFase() ? op('Reiniciar a fase', () => clicarNaFase('btnRestart')) : null,
    op('Configurações', () => abrir(telaConfig)),
    op('Sair para o início', sairParaInicio, { classe: 'simples' }))
  ], faseAberta && naFase() ? el('span', {}, `Fase ${faseAberta}`) : null);
}
function sairParaInicio() { emJogo = false; limpar(); abrir(telaTitulo); abrir(telaMenu); desenhar(); }
function salvar() {
  abrirSalvar({
    conta: sessao === 'conta',
    listar: conta.listar,
    slotEmUso: () => slot,
    gravar: gravarConta,
    aoContinuar: continuar,
    aoSair: sairParaInicio,
    nota: 'A fase em andamento recomeça do início.',
    aoEntrar: () => { voltarTela(); emJogo = false; sessao = null; usarPartida('{}', null); limpar(); abrir(telaTitulo); abrir(telaEntrada); desenhar(); }
  });
}

function telaComoJogar() {
  const n = nomes();
  const teclado = entrada === 'teclado';
  const linha = (t, k) => el('div', { class: 'linha' }, el('strong', {}, t), el('div', {}, k));
  return tela('leve', 'Como jogar', el('div', { class: 'linhas' },
    linha('Andar e nadar', teclado ? 'WASD ou setas' : 'Direcional ou analógico esquerdo'),
    linha('Pular', teclado ? 'Espaço' : n.a),
    linha('Cajado e resgate', teclado ? 'E' : n.x),
    linha('Pedra', teclado ? 'Q' : n.y),
    linha('Esquiva', teclado ? 'Shift' : n.b),
    linha('Mapa e pausa', teclado ? 'M e Esc' : 'View e Menu')));
}

// ---- configurações
const ABAS = ['Som', 'Imagem', 'Controles', 'Jogo'];
let aba = 0;
let trocando = null; // ação à espera do botão novo do controle
const escolha = (rotulo, valor, opcoes, mudar, nota) => el('div', { class: 'linha' }, el('strong', {}, rotulo), el('div', {},
  ...opcoes.map(([v, t]) => op(t, () => { mudar(v); guardarPrefs(); pintar(true); }, { id: `${rotulo}-${v}`, marcado: v === valor })),
  nota ? el('p', { class: 'nota' }, nota) : null));
function aplicarSom() { try { noJogo()?.NoeCore?.setVolumes(prefs.musica, prefs.efeitos); } catch { /* sem fase aberta */ } }
function telaConfig() {
  const volumes = [[0, 'Mudo'], [0.4, 'Baixo'], [0.7, 'Médio'], [1, 'Alto']];
  const linhas = [
    () => [
      escolha('Música', prefs.musica, volumes, (v) => { prefs.musica = v; aplicarSom(); }),
      escolha('Efeitos', prefs.efeitos, volumes, (v) => { prefs.efeitos = v; aplicarSom(); })
    ],
    () => [
      escolha('Qualidade', prefs.qualidade, [['auto', 'Automática'], ['alta', 'Alta'], ['leve', 'Leve']], (v) => { prefs.qualidade = v; padrao()?.mudouImagem(); }, 'Automática acompanha a tela e fica mais leve se o aparelho não der conta.'),
      deToque()
        ? escolha('Carcaça', prefs.carcaca, [['completa', 'Completa'], ['compacta', 'Compacta']], (v) => { prefs.carcaca = v; desenhar(); }, 'Compacta tira os analógicos e os gatilhos, e o jogo fica maior.')
        : escolha('Carcaça', prefs.pcShell, [[false, 'Desligada'], [true, 'Ligada']], (v) => { prefs.pcShell = v; desenhar(); }),
      temTelaCheia() ? el('div', { class: 'linha' }, el('strong', {}, 'Tela cheia'), el('div', {}, op(emTelaCheia() ? 'Sair da tela cheia' : 'Entrar em tela cheia', alternarTelaCheia, { id: 'cheia' }))) : null
    ],
    () => [
      temVibracao(deToque())
        ? escolha('Vibração', prefs.haptics, [['off', 'Desligada'], ['soft', 'Suave'], ['strong', 'Forte']], (v) => { prefs.haptics = v; pararVibracao(); vibrar('hit'); })
        : el('div', { class: 'linha' }, el('strong', {}, 'Vibração'), el('div', {}, op('Desligada', () => {}, { desligado: true }), el('p', { class: 'nota' }, 'Este navegador ou controle não oferece vibração.'))),
      escolha('Zona morta', prefs.deadzone, [[0.1, '0,10'], [0.15, '0,15'], [0.25, '0,25'], [0.35, '0,35']], (v) => { prefs.deadzone = v; }, 'Aumente se Noé andar sozinho com o analógico solto.'),
      el('div', { class: 'linha' }, el('strong', {}, 'Botões do controle'), el('div', {},
        ...[['a', 'Pular'], ['b', 'Esquiva'], ['x', 'Cajado'], ['y', 'Pedra']].map(([k, t]) => op(trocando === k ? 'Aperte o botão' : `${t}: ${NOME_FISICO[prefs.botoes[k]]}`, () => {
          if (!comControle()) { mostrarAviso('controle', 'Conecte um controle para trocar os botões', 2500); return; }
          trocando = trocando === k ? null : k; armado = false; pintar(true);
        }, { id: `troca-${k}` })),
        op('Restaurar', () => { prefs.botoes = { ...PADRAO_BOTOES }; trocando = null; guardarPrefs(); pintar(true); }, { id: 'restaurar' })))
    ],
    () => [
      el('div', { class: 'linha' }, el('strong', {}, 'Versão'), el('div', {}, op('Procurar atualizações', procurarAtualizacoes, { id: 'atualizar' }), el('p', { class: 'nota', id: 'versao' }, textoVersao()))),
      el('div', { class: 'linha' }, el('strong', {}, 'Aplicativo'), el('div', {},
        op(jogoInstalado() ? 'Já instalado' : 'Instalar o jogo', () => abrirInstalador({ nome: JOGO, icone: '/pwa-192x192.png' }), { id: 'instalar', desligado: jogoInstalado() }))),
      el('div', { class: 'linha' }, el('strong', {}, 'Ajuda'), el('div', {}, op('Ajuda e suporte', () => abrirSuporte(JOGO), { id: 'suporte' }), op('Créditos', () => abrir(telaCreditos), { id: 'creditos' })))
    ]
  ][aba]();
  const no = tela(`config ${emJogo ? 'leve' : ''}`, 'Configurações', [
    el('div', { class: 'abas', role: 'tablist' }, ...ABAS.map((t, i) => el('button', { type: 'button', role: 'tab', class: 'aba', 'data-id': `aba-${i}`, 'data-foco': i === aba, 'aria-selected': String(i === aba), click: () => mudarAba(i) }, t))),
    el('div', { class: 'linhas' }, ...linhas)
  ], assinatura());
  return no;
}
function mudarAba(i) { aba = (i + ABAS.length) % ABAS.length; trocando = null; pintar(); }
async function alternarTelaCheia() {
  if (emTelaCheia()) { try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { /* o navegador recusou */ } }
  else await entrarTelaCheia();
  if (topo()?.montar === telaConfig) pintar(true);
}

const quando = (iso) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', ' às');
const textoVersao = () => `Versão ${versao.versao}${versao.data ? ` · publicada em ${quando(versao.data)} (Brasília)` : ''}`;
const buscarVersao = async () => {
  const r = await fetch('/versao.json', { cache: 'no-store' });
  if (!r.ok) throw new Error('versao');
  return r.json();
};
async function procurarAtualizacoes() {
  mostrarAviso('atualizar', 'Procurando atualizações…', 0);
  try {
    const nova = await buscarVersao();
    const reg = await navigator.serviceWorker?.getRegistration();
    await reg?.update().catch(() => undefined);
    if (nova.versao === versao.versao && nova.data === versao.data) { mostrarAviso('atualizar', 'O jogo já está na versão mais recente', 2500); return; }
    mostrarAviso('atualizar', 'Atualizando…', 0);
    enviarQuieto();
    for (const c of await caches.keys()) if (c.startsWith('noe-missao')) await caches.delete(c);
    location.reload();
  } catch { mostrarAviso('atualizar', 'Sem internet para procurar atualizações', 3000); }
}

// ---- créditos, derrota e final
function telaCreditos() {
  return tela(emJogo ? 'leve' : '', 'Créditos', [el('div', { class: 'cartao' },
    P('Criação e direção: Gileade.'),
    P('História: baseada em Gênesis 6 a 9, com fases e desafios criados para o jogo.'),
    P('Arte: gerada e montada para este jogo. Músicas e efeitos: criados por código, sem gravações de terceiros.'),
    P('Letras: Boogaloo, Capriola e Sometype Mono (SIL Open Font License). Ícones: Material Symbols (Apache 2.0).')),
  ], assinatura());
}
function telaDerrota() {
  return tela('leve', '', [
    el('div', { class: 'titulo' }, el('span', {}, 'Noé precisa recuperar o fôlego')),
    P('Você volta ao último altar aceso. Se não acendeu nenhum, a fase recomeça.'),
    lista('', op('Tentar de novo', continuar, { classe: 'principal', foco: true }), op('Mapa de mundos', () => jogar(MAPA)))
  ]);
}
function telaFinal() {
  const p = lido();
  const total = Object.values(p.stageStats || {}).reduce((n, s) => n + (s.stars || 0), 0);
  return tela('fim', '', [
    el('div', { class: 'arca', role: 'img', 'aria-label': 'Arca de Noé' }),
    el('div', { class: 'titulo' }, el('span', {}, 'A Arca está completa!')),
    P('Os 25 animais estão seguros. A chuva começa, a porta se fecha e, depois das águas, o arco-íris lembra a aliança de Deus com a terra (Gênesis 9).'),
    el('div', { class: 'estrelas' }, `★ ${total} de 75`),
    lista('duas', op('Ver créditos', () => abrir(telaCreditos), { classe: 'principal', foco: true }), op('Visitar a Arca', () => jogar(ARCA)))
  ]);
}

// ------------------------------------------------------------------ conversa com as fases
window.NoeCasca = {
  lerProgresso: () => progresso,
  gravarProgresso(t) { if (t === progresso) return; progresso = t; agendarGravacao(); },
  pausado: () => pausado,
  qualidade: () => prefs.qualidade,
  volumes: () => ({ musica: prefs.musica, efeitos: prefs.efeitos }),
  deToque,
  entrada: () => entrada,
  nomes: () => nomes(),
  carregando,
  confirmar,
  vibrar,
  derrota() { if (!emJogo || pausado) return; pausar(true); abrir(telaDerrota, continuar); },
  faseAtual(c) {
    faseAberta = c;
    const p = lido();
    if (p.ultimaFase !== c) { progresso = JSON.stringify({ ...p, ultimaFase: c }); agendarGravacao(); }
  },
  faseConcluida() {
    const p = lido();
    if (animais(p) < 25 || p.finalVisto) return;
    progresso = JSON.stringify({ ...p, finalVisto: true });
    agendarGravacao();
    setTimeout(() => { if (!emJogo) return; pausar(true); abrir(telaFinal, () => jogar(ARCA)); }, 3500);
  }
};
addEventListener('message', (e) => {
  if (e.source === noJogo() && e.data?.type === 'gileade-haptic' && e.data.event) vibrar(e.data.event);
});

// ------------------------------------------------------------------ carcaça
function desenhar() {
  const controle = comControle();
  const mostra = emJogo && !controle && (deToque() || prefs.pcShell);
  carcaca.classList.toggle('so-jogo', !mostra);
  carcaca.classList.toggle('deitado', mostra && innerWidth >= innerHeight);
  carcaca.classList.toggle('em-pe', mostra && innerWidth < innerHeight);
  carcaca.classList.toggle('compacta', prefs.carcaca === 'compacta');
  carcaca.dataset.entrada = entrada;
  carcaca.hidden = !emJogo;
}
function usou(e) {
  const novo = e.type === 'keydown' ? 'teclado' : e.pointerType === 'mouse' ? (entrada === 'xbox' ? 'teclado' : entrada === 'toque' && !coarse() ? 'teclado' : entrada) : 'toque';
  if (e.type === 'pointerdown' && e.pointerType === 'touch') toqueVisto = true;
  else if (e.type === 'keydown' && !coarse()) toqueVisto = false;
  mudarEntrada(novo);
}
function mudarEntrada(nova) {
  if (nova === entrada) return;
  entrada = nova;
  document.documentElement.dataset.entrada = nova;
  desenhar();
  padrao()?.mudouEntrada();
  const t = topo();
  if (t) { const r = t.no.querySelector('.pe .dicas'); const d = dicas(t.montar !== telaTitulo); if (r) r.replaceWith(d || ''); else if (d) t.no.querySelector('.pe').append(d); if (t.montar === telaTitulo) { const b = t.no.querySelector('.comecar'); b.replaceChildren(nova === 'toque' ? 'Toque para começar' : nova === 'xbox' ? 'Aperte A para começar' : 'Aperte Enter para começar'); } }
}
for (const tipo of ['pointerdown', 'keydown']) addEventListener(tipo, (e) => { if (e.isTrusted) usou(e); }, { capture: true, passive: true });

// ------------------------------------------------------------------ ações: botões da carcaça e do controle
const TECLAS = {
  up: ['ArrowUp', 'ArrowUp'], down: ['ArrowDown', 'ArrowDown'], left: ['ArrowLeft', 'ArrowLeft'], right: ['ArrowRight', 'ArrowRight'],
  a: [' ', 'Space'], b: ['Shift', 'ShiftLeft'], x: ['e', 'KeyE'], y: ['q', 'KeyQ'], lb: ['[', 'BracketLeft'], rb: [']', 'BracketRight'], lt: ['Shift', 'ShiftLeft'], rt: ['q', 'KeyQ']
};
const NOME_FISICO = { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT' };
function nomes() {
  if (entrada !== 'xbox') return { a: 'A', b: 'B', x: 'X', y: 'Y' };
  return Object.fromEntries(Object.entries(prefs.botoes).map(([k, i]) => [k, NOME_FISICO[i]]));
}
const seguras = new Set();
function tecla(tipo, acao) {
  const w = noJogo();
  if (!w || !TECLAS[acao]) return;
  const [key, code] = TECLAS[acao];
  try { w.dispatchEvent(new w.KeyboardEvent(tipo, { key, code, bubbles: true, cancelable: true })); } catch { /* tela trocando */ }
}
function soltarTudo() {
  for (const a of seguras) { tecla('keyup', a); mandar(a, false); }
  seguras.clear();
}
const mandar = (action, down) => { try { noJogo()?.postMessage({ type: 'noe-gp-action', action, down }, location.origin); } catch { /* tela trocando */ } };

function descer(acao) {
  if (telaAberta()) return;
  if (pilha.length) { navegar(acao); return; }
  if (!emJogo || pausado) return;
  if (acao === 'pause') { abrirPausa(); return; }
  if (acao === 'view') {
    let noMapa = false;
    try { noMapa = !!noJogo().document.getElementById('mapCanvas'); } catch { /* tela trocando */ }
    if (noMapa) mandar('view', true); else abrirNaMoldura(MAPA);
    return;
  }
  if (seguras.has(acao)) return;
  seguras.add(acao);
  tecla('keydown', acao);
  mandar(acao, true);
}
function subir(acao) {
  if (!seguras.delete(acao)) return;
  tecla('keyup', acao);
  mandar(acao, false);
}
function navegar(acao) {
  const t = topo();
  if (['up', 'down', 'left', 'right'].includes(acao)) {
    const l = itens();
    const agora = [document.activeElement, focado].find((x) => l.includes(x));
    if (!agora) { focar(l[0]); return; }
    const i = vizinho(l.map((x) => x.getBoundingClientRect()), l.indexOf(agora), acao);
    focar(l[i]);
  } else if (acao === 'a') { const l = itens(); const x = [document.activeElement, focado].find((y) => l.includes(y)); if (x) x.click(); else focar(l[0]); }
  else if (acao === 'b') { if (pilha.length > 1 || emJogo) t.voltar(); }
  else if (acao === 'pause') { if (emJogo) t.montar === telaPausa ? continuar() : t.voltar(); else if (t.montar === telaTitulo) passarTitulo(); }
  else if ((acao === 'lb' || acao === 'rb') && t.montar === telaConfig) mudarAba(aba + (acao === 'rb' ? 1 : -1));
}
function teclaDeVoltar() { if (pilha.length) navegar('b'); else abrirPausa(); }

addEventListener('keydown', (e) => {
  if (telaAberta() || e.ctrlKey || e.altKey || e.metaKey) return;
  const dir = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' }[e.code];
  if (e.key === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if (!e.repeat) teclaDeVoltar(); return; }
  if (!pilha.length) { // o foco escapou da moldura: devolve ao jogo
    if (emJogo && !pausado) focarJogo();
    return;
  }
  if (dir) { e.preventDefault(); navegar(dir); return; }
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) navegar('a'); }
  if (e.code === 'BracketLeft' && !e.repeat) navegar('lb');
  if (e.code === 'BracketRight' && !e.repeat) navegar('rb');
});

// Botões da carcaça, com multitoque
const dedos = new Map(); // dedo -> { no, acoes }
function mudarDedo(id, no, acoes) {
  const antes = dedos.get(id)?.acoes ?? [];
  if (acoes) dedos.set(id, { no, acoes }); else dedos.delete(id);
  const agora = acoes ?? [];
  const outros = new Set([...dedos.entries()].filter(([k]) => k !== id).flatMap(([, d]) => d.acoes));
  for (const a of antes) if (!agora.includes(a) && !outros.has(a)) subir(a);
  let novo = false;
  for (const a of agora) if (!antes.includes(a)) { novo = true; descer(a); }
  if (novo) vibrar('tap');
  const ligadas = new Set([...dedos.values()].flatMap((d) => d.acoes));
  document.querySelectorAll('.bt[data-acao]').forEach((b) => b.classList.toggle('apertado', ligadas.has(b.dataset.acao)));
}
function ligar(no, acoesDe, soltar) {
  no.addEventListener('pointerdown', (e) => { e.preventDefault(); try { no.setPointerCapture(e.pointerId); } catch { /* dedo já saiu */ } mudarDedo(e.pointerId, no, acoesDe(e)); });
  no.addEventListener('pointermove', (e) => { if (dedos.get(e.pointerId)?.no === no) mudarDedo(e.pointerId, no, acoesDe(e)); });
  const fim = (e) => { if (dedos.get(e.pointerId)?.no === no) { mudarDedo(e.pointerId, no, null); soltar?.(); } };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) no.addEventListener(t, fim);
  no.addEventListener('contextmenu', (e) => e.preventDefault());
}
document.querySelectorAll('.bt[data-acao]').forEach((b) => { if (!b.closest('.cruz')) ligar(b, () => [b.dataset.acao]); });
const vetor = (no, e) => { const r = no.getBoundingClientRect(); return [(e.clientX - r.left - r.width / 2) / (r.width / 2), (e.clientY - r.top - r.height / 2) / (r.height / 2)]; };
// O dedo pode deslizar de uma direção para outra sem soltar
ligar($('.cruz'), (e) => direcoesDoAnalogico(...vetor($('.cruz'), e), 0.22));
document.querySelectorAll('.analogico').forEach((a) => {
  const bola = a.firstElementChild;
  ligar(a, (e) => {
    const [x, y] = vetor(a, e);
    const m = Math.max(1, Math.hypot(x, y));
    bola.style.transform = `translate(${(x / m) * 45}%, ${(y / m) * 45}%)`;
    a.classList.add('apertado');
    return a.dataset.lado === 'esquerdo' ? direcoesDoAnalogico(x, y, Math.max(0.3, prefs.deadzone)) : [];
  }, () => { bola.style.transform = ''; a.classList.remove('apertado'); });
});
$('#pausaPc').addEventListener('click', abrirPausa);

// Controle físico, lido a cada quadro
const FIXOS = { lb: 4, rb: 5, lt: 6, rt: 7, view: 8, pause: 9 };
let antesPad = {};
let repetir = 0;
let armado = false; // trocar botão: espera soltar o A que abriu a troca
function lerPad(agora) {
  requestAnimationFrame(lerPad);
  if (window.NoeAbertura || controleOcupado()) { antesPad = {}; return; }
  const pad = controles()[0];
  if (!pad) { if (Object.values(antesPad).some(Boolean)) { antesPad = {}; soltarTudo(); } return; }
  const ap = (i) => { const b = pad.buttons[i]; return !!b && (b.pressed || b.value > 0.35); };
  const alguem = pad.buttons.some((b) => b.pressed) || Math.hypot(pad.axes[0] || 0, pad.axes[1] || 0) > 0.5;
  if (alguem) mudarEntrada('xbox');
  if (trocando) {
    const i = [0, 1, 2, 3, 4, 5, 6, 7].find(ap);
    if (i === undefined) armado = true;
    else if (armado) { prefs.botoes = trocarBotao(prefs.botoes, trocando, i); trocando = null; armado = false; guardarPrefs(); pintar(true); antesPad = null; }
    if (trocando) return;
  }
  // Nos menus A confirma e B volta sempre; os botões trocados valem na partida
  const mapa = { ...FIXOS, ...(pilha.length ? PADRAO_BOTOES : {}) };
  const est = {};
  for (const [k, i] of Object.entries(mapa)) est[k] = ap(i);
  if (!pilha.length) {
    for (const i of Object.values(prefs.botoes)) for (const k of ['lb', 'rb', 'lt', 'rt']) if (FIXOS[k] === i) est[k] = false;
    for (const [k, i] of Object.entries(prefs.botoes)) est[k] = ap(i);
  }
  const d = direcoesDoAnalogico(pad.axes[0] || 0, pad.axes[1] || 0, Math.max(prefs.deadzone, 0.05));
  est.up = ap(12) || d.includes('up'); est.down = ap(13) || d.includes('down'); est.left = ap(14) || d.includes('left'); est.right = ap(15) || d.includes('right');
  if (antesPad === null) { antesPad = est; return; }
  const emMenu = pilha.length;
  for (const k of Object.keys(est)) {
    if (est[k] && !antesPad[k]) { descer(k); repetir = agora + 380; }
    else if (!est[k] && antesPad[k]) subir(k);
    else if (est[k] && emMenu && pilha.length && agora >= repetir && ['up', 'down', 'left', 'right'].includes(k)) { descer(k); repetir = agora + 150; }
  }
  antesPad = est;
}

// ------------------------------------------------------------------ início
document.documentElement.dataset.entrada = entrada;
iniciarNucleo();
iniciarVibracao({ modo: () => prefs.haptics, toque: () => deToque() && !comControle(), controle: () => controles()[0] });
iniciarTela({ pausar: abrirPausa, pausado: () => emJogo && pausado });
observarControle(() => { if (comControle()) mudarEntrada('xbox'); else if (coarse()) mudarEntrada('toque'); desenhar(); if (topo()?.montar === telaConfig) pintar(true); });
document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) navigator.keyboard?.lock?.(['Escape']).catch(() => undefined); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pararVibracao(); soltarTudo(); enviarQuieto(); abrirPausa(); } });
addEventListener('pagehide', enviarQuieto);
addEventListener('blur', () => { if (!document.hasFocus()) soltarTudo(); });
for (const t of ['resize', 'orientationchange']) addEventListener(t, desenhar);
addEventListener('contextmenu', (e) => e.preventDefault());
iniciarVoltar(() => {
  if (pilha.length) { if (pilha.length === 1 && !emJogo) return false; navegar('b'); return true; }
  if (emJogo) { abrirPausa(); return true; }
  return false;
});
const semRede = () => { $('#semRede').hidden = navigator.onLine !== false; };
for (const t of ['online', 'offline']) addEventListener(t, semRede);
semRede();
buscarVersao().then((v) => { versao = v; if (topo()?.montar === telaConfig) pintar(true); }).catch(() => undefined);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => undefined);

abrir(telaTitulo);
try { if (sessionStorage.getItem('gge_entrada') === 'convidado' && !PASSO) sessao = 'convidado'; } catch { /* só nesta aba */ }
if (!sessao) {
  contaPronta = iniciarConta(resumo).then(async (r) => {
    if (r === 'conta' && !sessao) await entrarNaConta();
    else if (r === 'falhou') { recado = 'O login não deu certo. Tente de novo, ou jogue como convidado.'; if (topo()?.montar === telaTitulo) abrir(telaEntrada); }
  }).catch(() => undefined);
}
desenhar();
requestAnimationFrame(lerPad);
