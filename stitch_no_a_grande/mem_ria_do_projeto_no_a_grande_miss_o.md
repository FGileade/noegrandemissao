# 🧠 Memória do Projeto — Noé: A Grande Missão

**Última atualização:** 2026-12-28  
**Idioma oficial:** Português (pt-BR)  
**Autor / Direção Criativa:** Filipe  
**Identidade Visual:** Pixel Art HD / 2.5D HD inspirada em *New Super Mario Bros.* (Nintendo DS)

---

## 1. Pilares e Regras Inegociáveis

1. **Regra de Ouro (Não-Letal):** Os animais que Noé precisa resgatar **nunca são inimigos**. Noé **não mata** criaturas: ele usa o **Cajado (`E`)** para afastar/atordoar temporariamente e remover teias, **Pedras (`Q`)** para distrair ou atingir alvos/mecanismos, **Esquiva (`Shift`)** e **Salto/Escalada** para desviar. Chefes também não são feridos — são superados ou isolados por mecanismos ambientais.
2. **Estrutura da Campanha:** **5 Mundos × 5 Fases = 25 Fases**, com **1 animal resgatado por fase (25 animais)** e **1 chefe ao final de cada mundo (`x-5`)**.
3. **Checkpoints & Colecionáveis:**
   - **Checkpoints:** Altares de pedra com lamparina (`lamparina`). Ao morrer (perder 3 corações), Noé retorna ao último checkpoint; **fragmentos e folhas já coletados permanecem salvos**, enquanto inimigos comuns retornam às posições iniciais.
   - **Colecionáveis por fase:** Grãos de trigo (progressivo por fase), **3 Fragmentos Bíblicos** (75 no total), **1 Folha da Criação** (25 no total) e **1 a 3 Estrelas** (75 no total).
   - **Desbloqueio do final:** Concluído ao resgatar os **25 animais**, independente dos colecionáveis opcionais.

---

## 2. Mapa Completo dos 5 Mundos (25 Fases)

| Mundo | Fases | Animais Resgatados (1 por fase) | Chefe (`x-5`) | Tema & Versículo |
|---|---|---|---|---|
| **1. Floresta Encantada** | 1-1 a 1-5 | Tucano, Preguiça, Macaco, Tamanduá, Onça-pintada | Javali Alfa | Confiança na missão |
| **2. Deserto das Areias Escaldantes** | 2-1 a 2-5 | Camelo, Escorpião, Lagarto, Suricato, Raposa-do-deserto | Escorpião Gigante | Perseverança e provisão |
| **3. As Montanhas do Céu** | 3-1 a 3-5 | Águia, Cabra-montês, Carneiro, Puma, Condor | Águia Gigante | Fé e perseverança (*Salmos 121:1*) |
| **4. O Reino das Neves** | 4-1 a 4-5 | Urso-polar, Raposa-do-ártico, Lobo, Foca, Pinguim | Urso Territorial | Coragem e confiança (*Isaías 41:10*) |
| **5. As Profundezas do Oceano** | 5-1 a 5-5 | Tartaruga-marinha, Golfinho, Cavalo-marinho, Polvo, Baleia | Tubarão Gigante | Grandeza da criação (*Salmos 150:6*) |

**Encerramento:** O Retorno à Arca (25 animais seguros, porta da Arca fechando, primeiras gotas de chuva, Arca navegando sobre as águas).

---

## 3. Design System & Arquitetura Web

- **Arquivos Base:** `DESIGN.md`, `tailwind.config.js` e `components/{badge,button,modal,typography}.html`.
- **Paleta & Superfícies:** Dark-mode HUD (`bg-dark-surface` `#04151F`, `bg-dark-surface-container` `#10212B`), placas de madeira esculpida (`.wood-plaque`: `#8F4D26` → `#6A3210`) e acentos dourados (`gold` `#FCD34D`).
- **Tipografia:** `Boogaloo` (títulos/display), `Capriola` (corpo/labels) e `Sometype Mono` (contadores `tabular-nums`), ícones `Material Symbols Outlined`.
- **Regras de Código:** Usar apenas tokens nomeados de `tailwind.config.js` (sem hex/px arbitrários); evitar `bg-light-primary` em pills não-interativos (usar `bg-dark-surface-container-high`); navegação entre telas via `<a href="...">` declarativo.
- **Persistência:** `localStorage` sob a chave `noe_progress`, sincronizada entre as fases jogáveis e `TelaDaArca.html`.

---

## 4. Telas e Protótipos Já Construídos

- **Protótipo Jogável:** `screens/fase-1-floresta/Fase1AFloresta.html` (Fase 1-1: O Tucano Perdido — movimento, Cajado `E`, Pedra `Q`, Esquiva `Shift`, 3 corações, altar checkpoint, 50 grãos, 3 fragmentos, 1 folha, áudio de floresta, avaliação 1–3 estrelas).
- **Hubs e Seleção:**
  - `screens/mapa-mundos/MapaDeMundos.html` (Mapa estilo Nintendo DS com os 5 mundos e 25 fases).
  - `screens/arca-hub/TelaDaArca.html` (Centro da Jornada + modal **Livro da Jornada** com contadores globais).
- **Mapas Interativos das 25 Fases:**
  - `screens/mundo-1-mapas/MapasMundo1.html` (1-1 a 1-5)
  - `screens/mundo-2-mapas/MapasMundo2.html` (2-1 a 2-5)
  - `screens/mundo-3-mapas/MapasMundo3.html` (3-1 a 3-5)
  - `screens/mundo-4-mapas/MapasMundo4.html` (4-1 a 4-5)
  - `screens/mundo-5-mapas/MapasMundo5.html` (5-1 a 5-5)

---

## 5. Inventário de Sprites & Pendências

### Prontos e Recortados (RGBA)
- `images/sprites/noah_atlas.png` + `noah_atlas.json`: 24 frames `72×72` de Noé (`walk`, `idle`, `crouch`, `jump`, `apex`, `fall`, `land`, `climb`, `push`).
- `images/sprites/fase1_sprites.png`: Tucano, Macaco, Onça-pintada, tiles de terreno, pedra, água, galho, placa e portão da Arca.

### Enviados em `uploads/` (Aguardando remoção de fundo e atlas)
- **Mundo 2 (Deserto):** `copilot_image_1798416825823-d02843.png` (Camelo, Escorpião, Lagarto, Suricato, Raposa-do-deserto, oponentes, Escorpião Gigante e tiles).
- **Mundo 3 (Montanhas):** `copilot_image_1798417280147-e2aea6.png` (Águia, Cabra-montês, Carneiro, Puma, Condor, oponentes, Águia Gigante e tiles).
- **Mundo 4 (Neve):** `copilot_image_1798417385191-a21df2.png` (Urso-polar, Raposa-do-ártico, Lobo, Foca, Pinguim, oponentes, Urso Territorial e tiles).

### Pendências de Sprites
1. **Mundo 5 (Oceano):** Folha completa (Tartaruga-marinha, Golfinho, Cavalo-marinho, Polvo, Baleia, Água-viva, Ouriço, Moreia, Caranguejo, Tubarão Gigante e tiles submarinos).
2. **Mundo 1 (Complementos):** Preguiça (1-2), Tamanduá (1-4), Aranha, Teia, Lagarta espinhosa, Cobra, Morcego, Abelhas e Javali Alfa.
3. **Noé (Ações extras):** Golpe com Cajado, arremesso de Pedra, Esquiva e Noé com equipamento de mergulho (8 direções).
4. **Colecionáveis, Checkpoints e Final:** Grãos de trigo, Fragmentos bíblicos, Folha da Criação, Fruta de cura, Altar apagado/aceso e Arca navegando.
