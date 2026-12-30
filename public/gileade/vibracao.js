// Vibração do padrão: controle conectado vibra o controle; jogando na carcaça vibra o celular.
// duração em ms, força leve e forte (0 a 1), gatilhos quando o controle aceita; aparelho em ms.
export const TABELA = {
  tap: { aparelho: 10 },
  item: { ms: 80, leve: 0.4, forte: 0, aparelho: 20 },
  hit: { ms: 120, leve: 0.5, forte: 0.4, aparelho: 40 },
  damage: { ms: 220, leve: 0.6, forte: 0.9, gatilhos: 0.5, aparelho: 80 },
  boss: { ms: 400, leve: 1, forte: 1, gatilhos: 0.8, aparelho: [60, 40, 120] },
  victory: { ms: 300, leve: 0.5, forte: 0.3, aparelho: [40, 60, 40] },
  lowhp: { ms: 100, leve: 0, forte: 0.4, aparelho: 30 }
};
const FORCA = { off: 0, soft: 0.6, strong: 1 };
let op = { modo: () => 'off', toque: () => false, controle: () => null };
let ultima = { nome: '', quando: 0 };

export function iniciarVibracao(novas) { op = novas; }
export const temVibracao = (toque) => !!op.controle()?.vibrationActuator?.playEffect || (toque && !!navigator.vibrate);

export function vibrar(nome) {
  const v = TABELA[nome];
  const forca = FORCA[op.modo()] ?? 0;
  if (!v || !forca || document.hidden) return;
  const agora = performance.now();
  if (nome !== 'tap' && ultima.nome === nome && agora - ultima.quando < 90) return; // som e fase avisam o mesmo momento
  ultima = { nome, quando: agora };
  const motor = op.controle()?.vibrationActuator;
  if (motor?.playEffect) {
    if (!v.ms) return;
    const base = { startDelay: 0, duration: v.ms, weakMagnitude: v.leve * forca, strongMagnitude: v.forte * forca };
    const gatilho = v.gatilhos && motor.effects?.includes?.('trigger-rumble');
    const g = (v.gatilhos || 0) * forca;
    Promise.resolve(gatilho ? motor.playEffect('trigger-rumble', { ...base, leftTrigger: g, rightTrigger: g }) : motor.playEffect('dual-rumble', base)).catch(() => undefined);
    return;
  }
  if (op.toque() && navigator.vibrate) {
    const ajuste = (ms) => Math.max(1, Math.round(ms * forca));
    try { navigator.vibrate(Array.isArray(v.aparelho) ? v.aparelho.map((ms, i) => (i % 2 ? ms : ajuste(ms))) : ajuste(v.aparelho)); } catch { /* bloqueado pelo aparelho */ }
  }
}
export function pararVibracao() {
  try { navigator.vibrate?.(0); } catch { /* sem suporte */ }
  op.controle()?.vibrationActuator?.reset?.().catch(() => undefined);
}
