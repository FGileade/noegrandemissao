# 🪵 Skill 3 — UI, HUD & Design System (*Noé: A Grande Missão*)

**Quando usar:** Ao criar ou editar qualquer tela de menu, mapa, hub (`TelaDaArca`), encerramento ou HUD de jogo.

---

## 1. Contrato Visual (`DESIGN.md` + `tailwind.config.js`)
- **Shell:** `<html lang="pt-BR" class="dark">` com `bg-dark-surface text-dark-on-surface min-h-screen`.
- **Placas de Madeira (`.wood-plaque`):** Gradiente `#8F4D26` → `#6A3210` com sombra interna dourada suave e borda `border-dark-surface-container-lowest`.
- **Tipografia:**
  - Títulos principais: `font-headline text-headline-md text-gold` (`Boogaloo`).
  - Corpo / Botões / Labels: `font-body` (`Capriola`).
  - Contadores numéricos: `Sometype Mono` com `tabular-nums`.
  - Ícones: `Material Symbols Outlined`.

---

## 2. Regras Obrigatórias de Código
1. **Sem valores arbitrários:** Nunca usar cores hex ou pixels soltos em classes Tailwind (`bg-[#...]`, `text-[13px]`); usar sempre os tokens de `tailwind.config.js`.
2. **Pills de Status:** Nunca usar `bg-light-primary` em badges/pills não-interativos; usar `bg-dark-surface-container-high` com `text-gold` ou `text-dark-on-surface`.
3. **Navegação entre telas:** Usar `<a href="../pasta/Tela.html">` declarativo em vez de `window.location.href` dentro de `<script>`.
4. **Idioma:** 100% em Português (`pt-BR`), sem placeholders em inglês.

---

## 3. Validação Obrigatória
Antes de entregar qualquer tela HTML nova ou editada:
1. Executar `design-checker --screens <pasta> --config /workspace/tailwind.config.js --output /tmp/checker/results.json --viewport mobile,laptop`.
2. Exigir `VERDICT: CLEAN` (`0` erros de renderização, `0` erros de código, `0` warnings).
3. Inspecionar o screenshot `*-laptop.png` gerado para confirmar legibilidade, alinhamento e ausência de sobreposição.
