# ⚙️ Skill 2 — Motor de Fase 2D & Combate Não-Letal

**Quando usar:** Ao transformar qualquer mapa (`1-2` a `5-5`) em uma fase jogável HTML5 a partir da arquitetura de `screens/fase-1-floresta/Fase1AFloresta.html`.

---

## 1. Estrutura Base do Loop & Física
- **Viewport:** `<canvas width="960" height="540">` responsivo em container `aspect-video`.
- **Controles Padrão:**
  - Mover: `A/D` ou `←/→` (e `W/S` ou `↑/↓` para escalar cipós/paredes e nadar no Mundo 5).
  - Salto: `Espaço` / `W` / `↑`.
  - Agachar: `S` / `↓`.
  - **Cajado (`E`):** Varredura em arco para afastar/atordoar oponentes, remover teias e acionar alavancas/mecanismos.
  - **Pedra (`Q`):** Projétil parabólico para distrair criaturas ou atingir alvos/alavancas à distância.
  - **Esquiva (`Shift`):** Deslocamento rápido com breve invulnerabilidade.
- **Variações por Mundo:**
  - **Mundo 2 (Deserto):** Dunas que reduzem velocidade, areia movediça, rajadas de vento e recipiente de água.
  - **Mundo 3 (Montanhas):** Escalada em rocha, correntes de vento laterais/ascendentes, pontes suspensas e plataformas que desmoronam.
  - **Mundo 4 (Neve):** Atrito reduzido no gelo, gelo quebradiço, nevasca (visibilidade) e blocos flutuantes.
  - **Mundo 5 (Oceano):** Natação em 8 direções com empuxo e correntes marítimas.

---

## 2. Regra Não-Letal & Chefes (`x-5`)
- **Animais de resgate:** Nunca causam dano e nunca são atacados. Ao alcançá-los (ou cumprir a condição, como entregar água ao Camelo em `2-1`), inicia o resgate e libera a saída.
- **Oponentes:** Nunca morrem; ficam atordoados temporariamente ou recuam.
- **Chefes (`1-5` a `5-5`):** Confronto em **3 etapas** (desvio/sobrevivência + ativação de mecanismos ambientais para abrir passagem segura sem ferir o animal).

---

## 3. Checkpoints, Colecionáveis & Save (`noe_progress`)
- **Altar com Lamparina:** Ao encostar, acende a lamparina e salva o ponto de retorno.
- **Respawn:** Ao perder 3 corações, Noé volta ao último altar; **Fragmentos Bíblicos (3/fase)** e **Folha da Criação (1/fase)** já coletados permanecem salvos.
- **Avaliação:** 1 a 3 estrelas ao concluir, gravando em `localStorage.getItem('noe_progress')` no formato compatível com `TelaDaArca.html`.
