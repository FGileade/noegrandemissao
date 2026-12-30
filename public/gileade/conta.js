// Conta do jogador e os 3 slots.
// No endereço oficial é a conta Gileade Games, com o save no Firestore. O portal só aceita o login desse endereço,
// então em qualquer outro (prévia, computador) há uma conta de teste, só nesta aba, para conferir os slots.
import { criarSlots } from './slots.js';
import { irAoPortal, JOGO_SLUG, PASSO, receberVolta } from './sso.js';

export const OFICIAL = 'noeagrandemissao.vercel.app';
export const contaReal = () => location.hostname === OFICIAL;
const TESTE = 'noe_conta_teste';

// Configuração web pública do projeto gileadegameshub (não é segredo; a proteção está nas regras do banco).
const PROJETO = {
  apiKey: 'AIzaSyC6SMspgxrR9dgH0JjctdH0NDLzb0Ig-Ig',
  authDomain: 'gileadegameshub.firebaseapp.com',
  projectId: 'gileadegameshub',
  appId: '1:1046949586668:web:a448c78d2cfaaadaa9a7c9'
};

let firebase = null; // { fb, auth }, aberto só quando a conta é usada
async function abrirFirebase() {
  if (firebase) return firebase;
  const fb = await import('./vendor/firebase-13.5.1.js');
  const app = fb.initializeApp(PROJETO);
  const auth = fb.initializeAuth(app, { persistence: [fb.indexedDBLocalPersistence, fb.browserLocalPersistence, fb.inMemoryPersistence] });
  const db = fb.getFirestore(app);
  const lugar = (uid, id) => fb.doc(db, 'jogadores', uid, 'jogos', JOGO_SLUG, 'slots', id);
  await auth.authStateReady();
  firebase = {
    fb, auth,
    async lerDoc(uid, id) { const s = await fb.getDoc(lugar(uid, id)); return s.exists() ? s.data() : null; },
    gravarDoc: (uid, id, data) => fb.setDoc(lugar(uid, id), { version: 1, savedAt: fb.serverTimestamp(), savedAtMs: Date.now(), data })
  };
  return firebase;
}

const lerTeste = () => { try { return JSON.parse(sessionStorage.getItem(TESTE) || '{}') || {}; } catch { return {}; } };
let testeAberto = false;

let slots = null;
export const conta = {
  nome: '',
  listar: () => slots.listar(),
  ler: (id) => slots.ler(id),
  gravar: (id, dados) => slots.gravar(id, dados),
  async sair() {
    slots?.fechar();
    this.nome = '';
    testeAberto = false;
    if (firebase) await firebase.fb.signOut(firebase.auth);
  }
};

function usarTeste(resumo) {
  testeAberto = true;
  slots = criarSlots({
    uid: () => (testeAberto ? 'teste' : null),
    lerDoc: async (_u, id) => lerTeste()[id] ?? null,
    gravarDoc: async (_u, id, data) => sessionStorage.setItem(TESTE, JSON.stringify({ ...lerTeste(), [id]: { data, savedAtMs: Date.now() } })),
    resumo
  });
  slots.abrir();
  conta.nome = 'Conta de teste (só nesta prévia)';
}
function usarReal(resumo) {
  const { auth, lerDoc, gravarDoc } = firebase;
  slots = criarSlots({ uid: () => auth.currentUser?.uid ?? null, lerDoc, gravarDoc, resumo });
  slots.abrir();
  conta.nome = auth.currentUser.displayName || auth.currentUser.email || 'Gileade Games';
}

/**
 * Ao abrir a página: trata a ida e a volta do login e reconhece quem já tinha entrado.
 * Resolve 'conta', 'fora' (ninguém entrou), 'falhou' (a volta do login não deu certo) ou 'saindo' (indo ao portal).
 */
export async function iniciarConta(resumo) {
  if (!contaReal()) return 'fora';
  if (PASSO === 'retorno') {
    try { await receberVolta(async (token) => { const f = await abrirFirebase(); await f.fb.signInWithCustomToken(f.auth, token); }); } catch { return 'falhou'; }
  }
  await abrirFirebase();
  if (PASSO === 'iniciar' && !firebase.auth.currentUser) { await irAoPortal(); return 'saindo'; }
  if (!firebase.auth.currentUser) return 'fora';
  usarReal(resumo);
  return 'conta';
}

/** Botão Login. Resolve true se já dá para entrar, ou false se a página está indo ao portal. Rejeita sem internet. */
export async function abrirConta(resumo) {
  if (!contaReal()) { usarTeste(resumo); return true; }
  if (navigator.onLine === false) throw new Error('sem internet');
  await abrirFirebase();
  if (firebase.auth.currentUser) { usarReal(resumo); return true; }
  await irAoPortal();
  return false;
}
