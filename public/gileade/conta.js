// Conta do jogador e os 3 slots.
// O login real depende do portal Gileade Games (cadastro deste jogo no SSO) e das regras do Firestore
// em jogadores/{uid}/jogos/noe-a-grande-missao/slots/{main|2|3}. Enquanto isso não existe, o botão Login avisa
// que ainda não está ligado. Fora da produção há uma conta de teste, só nesta aba, para conferir os slots.
const IDS = ['main', '2', '3'];
const CHAVE = 'noe_conta_teste';
let teste = null;

const guardar = () => sessionStorage.setItem(CHAVE, JSON.stringify(teste));

export const conta = {
  nome: '',
  async listar() { return IDS.map((id, i) => ({ id, numero: i + 1, resumo: teste?.[id]?.resumo ?? null, quando: teste?.[id]?.quando ?? null })); },
  async ler(id) { if (!teste?.[id]) throw new Error('slot vazio'); return teste[id].dados; },
  async gravar(id, { dados, resumo }) {
    if (!teste || !IDS.includes(id)) throw new Error('sem conta');
    teste[id] = { dados, resumo, quando: Date.now() };
    guardar();
  },
  sair() { teste = null; this.nome = ''; }
};

export async function abrirConta(versao) {
  if (!['preview', 'local'].includes(versao.ambiente)) {
    return { ok: false, motivo: 'O login da conta Gileade Games ainda não está ligado neste jogo. Por enquanto, jogue como convidado.' };
  }
  try { teste = JSON.parse(sessionStorage.getItem(CHAVE) || '{}'); } catch { teste = {}; }
  conta.nome = 'Conta de teste (só nesta prévia)';
  return { ok: true };
}
