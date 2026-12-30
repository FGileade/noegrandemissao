// Os 3 slots da conta, separados do Firebase para poderem ser testados sem navegador.
// Caminho: jogadores/{uid}/jogos/noe-a-grande-missao/slots/{main|2|3}, com a partida em texto JSON.
export const IDS = ['main', '2', '3'];

/** Uma partida guardada precisa ser um objeto JSON. */
export function partidaValida(texto) {
  try { const p = JSON.parse(texto); return !!p && typeof p === 'object' && !Array.isArray(p); } catch { return false; }
}

/**
 * uid(): conta aberta agora (ou null). lerDoc(uid, id): { data, savedAtMs } ou null. gravarDoc(uid, id, dados).
 * Uma gravação por vez, na ordem, e nunca na conta de outra pessoa.
 */
export function criarSlots({ uid, lerDoc, gravarDoc, resumo }) {
  let dono = null;
  let fila = Promise.resolve();
  const conferir = () => {
    const u = uid();
    if (!u || u !== dono) throw new Error('sem conta');
    return u;
  };
  const naFila = (tarefa) => { const t = fila.then(tarefa); fila = t.catch(() => undefined); return t; };
  return {
    abrir() { dono = uid(); if (!dono) throw new Error('sem conta'); },
    fechar() { dono = null; },
    listar: () => naFila(async () => {
      const u = conferir();
      const lidos = await Promise.all(IDS.map((id) => lerDoc(u, id)));
      conferir();
      return lidos.map((d, i) => ({
        id: IDS[i],
        numero: i + 1,
        // Um save que esta versão não entende continua ocupando o slot: nunca é tratado como vazio
        resumo: !d ? null : partidaValida(d.data) ? resumo(JSON.parse(d.data)) : 'Partida de outra versão',
        quando: d?.savedAtMs || null
      }));
    }),
    ler: (id) => naFila(async () => {
      const d = await lerDoc(conferir(), id);
      if (!d) throw new Error('slot vazio');
      if (!partidaValida(d.data)) throw new Error('partida de outra versão');
      return d.data;
    }),
    gravar(id, dados) {
      const pedido = dono; // se a conta mudar enquanto espera na fila, esta partida não vai para a outra
      return naFila(async () => {
        if (!IDS.includes(id) || !partidaValida(dados)) throw new Error('nada para salvar');
        if (!pedido || conferir() !== pedido) throw new Error('sem conta');
        await gravarDoc(pedido, id, dados);
      });
    }
  };
}
