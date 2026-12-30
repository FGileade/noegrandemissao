// Contas puras da casca, separadas para poderem ser testadas sem navegador.

/** Direções (até duas, para as diagonais) de um analógico ou do direcional deslizante. */
export function direcoesDoAnalogico(x, y, zona) {
  const m = Math.hypot(x, y);
  if (m <= zona) return [];
  const d = [];
  if (Math.abs(x) / m > 0.383) d.push(x > 0 ? 'right' : 'left');
  if (Math.abs(y) / m > 0.383) d.push(y > 0 ? 'down' : 'up');
  return d;
}

/** Troca o botão de uma ação. Se outra ação já usava o botão, as duas trocam de lugar. */
export function trocarBotao(botoes, acao, indice) {
  const r = { ...botoes };
  const outra = Object.keys(r).find((k) => k !== acao && r[k] === indice);
  if (outra) r[outra] = r[acao];
  r[acao] = indice;
  return r;
}

/** Item mais próximo na direção pedida; sem nenhum, dá a volta na lista. */
export function vizinho(caixas, i, dir) {
  const c = (r) => [r.left + r.width / 2, r.top + r.height / 2];
  const [x, y] = c(caixas[i]);
  let melhor = -1;
  let nota = Infinity;
  caixas.forEach((r, j) => {
    if (j === i) return;
    const [ox, oy] = c(r);
    const dx = ox - x, dy = oy - y;
    const frente = dir === 'right' ? dx : dir === 'left' ? -dx : dir === 'down' ? dy : -dy;
    const lado = Math.abs(dir === 'right' || dir === 'left' ? dy : dx);
    if (frente <= 4) return;
    // Para os lados só vale quem está na mesma linha
    if ((dir === 'right' || dir === 'left') && lado > Math.max(r.height, caixas[i].height) * 0.6) return;
    const n = frente + lado * (dir === 'right' || dir === 'left' ? 2 : 0.6);
    if (n < nota) { nota = n; melhor = j; }
  });
  if (melhor >= 0) return melhor;
  if (dir === 'left' || dir === 'right') return i;
  return dir === 'down' ? 0 : caixas.length - 1;
}
