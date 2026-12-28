# 🎨 Skill 1 — Pipeline de Sprites Pixel Art HD & Atlas RGBA

**Quando usar:** Sempre que receber novas folhas de sprites (`uploads/*.png`), gerar sprites inéditos (como o Mundo 5) ou integrar animações em uma fase jogável.

---

## 1. Padrão Visual
- **Estilo:** Pixel Art HD com contorno escuro limpo, sombreamento definido e paleta vibrante coerente com cada mundo.
- **Renderização no Canvas:**
  - CSS: `image-rendering: pixelated; image-rendering: crisp-edges;`
  - JS (`2D Context`): `ctx.imageSmoothingEnabled = false;`

---

## 2. Processamento de Folhas (`uploads/` → `images/sprites/`)
1. **Remoção de fundo branco:** Converter pixels de fundo (`#FFFFFF` / tolerância controlada nas bordas) para canal alfa transparente (`RGBA`), preservando brancos internos de olhos, neve e nuvens via flood-fill a partir das bordas.
2. **Recorte por Bounding Box / Grade:** Detectar componentes conectados ou células de grade para extrair cada sprite individualmente sem cortar contornos.
3. **Padronização de Atlas:**
   - **Noé (`noah_atlas.png` + `noah_atlas.json`):** Frames padronizados em `72×72` RGBA, ancorados pela base central (pés alinhados ao chão).
   - **Mundos (`mundo<N>_atlas.png` + `mundo<N>_atlas.json`):** Salvar em `images/sprites/` com chaves semânticas (`animal_<nome>`, `enemy_<nome>`, `boss_<nome>`, `tile_<tipo>`, `prop_<tipo>`).

---

## 3. Checklist de Pendências Atuais
- [ ] Limpar e gerar atlas RGBA das folhas já enviadas em `uploads/`: **Mundo 2 (Deserto)**, **Mundo 3 (Montanhas)** e **Mundo 4 (Neve)**.
- [ ] Gerar folha completa do **Mundo 5 (Oceano)** (5 animais, 4 oponentes, Tubarão Gigante e tiles submarinos).
- [ ] Completar **Mundo 1** (Preguiça, Tamanduá, Aranha, Teia, Lagarta, Cobra, Morcego, Abelhas, Javali Alfa).
- [ ] Adicionar frames de **Noé** para Cajado, Pedra, Esquiva e Mergulho (8 direções).
