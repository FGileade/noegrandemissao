# Padrão GDD Gileade Games — Noé: A Grande Missão

Versão 1, 27/12/2026 (preenchido para **Noé: A Grande Missão** em 28/12/2026).

> **Resumo do padrão:** visual retrô em alta resolução, feito para rodar bem no PC e no celular, com carcaça Xbox, controle físico e vibração em todos os jogos.

---

## Parte A. Regras fixas de todo jogo

Aplicam-se integralmente a **Noé: A Grande Missão**:

- **A1. Identidade:** Pixel Art HD / 2.5D HD; PC, celular (em pé e deitado) e tablet (PWA); português do Brasil; família, sem violência gráfica e **100% não-letal**; arte e código próprios; citação bíblica (**Gênesis 6–9**) com aviso de licença do jogo na abertura; custo zero inicialmente.
- **A2. Alta resolução com visual retrô:** proporção **16:9** (referência `1920x1080`, suporte a `2560x1440` / `3840x2160` e versão leve a partir de `1280x720`), `60 FPS` (mín. `30 FPS`), `devicePixelRatio` limitado a `2` no celular, escala inteira sem suavizar pixels (`image-rendering: pixelated; crisp-edges;`), textos/UI na resolução real da tela, qualidade em Configurações (**Automática / Alta / Leve**), laterais escuras em telas ultralargas.
- **A3. Carcaça Xbox:** `#101210` preto fosco, bordas `#107C10` verde-escuro, moldura preta fina, logomarca discreta **Gileade Games** (sem marcas de console). Visível no celular (em pé: jogo em cima, controles embaixo; deitado: jogo no centro, controles nas laterais) e tablet; desligada por padrão no PC (opcional em Configurações); ocultada automaticamente quando um controle físico conecta; pausa e retorna ao desconectar em aparelhos de toque. Multitoque completo com toque mínimo de `48 px` (`56 px` em `A`, `B`, `X` e `Y`).
- **A4. Controle físico (Gamepad API):** mapeamento `standard`, leitura por quadro via `navigator.getGamepads()`, `gamepadconnected` / `gamepaddisconnected`, zona morta padrão `0,15` (ajustável), navegação completa em menus/abas/save/pausa, foco visível, dicas dinâmicas (`Xbox` / `Teclado` / `Toque`) e remapeamento persistido.
- **A5. Vibração:** `vibrationActuator.playEffect("dual-rumble")` + `trigger-rumble` (quando suportado) no controle, e `navigator.vibrate()` na carcaça. Modos **Desligada / Suave / Forte**. Para automaticamente ao pausar, trocar de tela ou sair. Nunca depende só da vibração.
- **A6. Interface de videogame:** sem cara de site, textos curtos e legíveis, contraste mínimo `4,5:1` em textos e `3:1` em bordas/foco, nada cortado em `1920x1080`, `1280x720`, `844x390` e `390x844`, respeita `prefers-reduced-motion`.
- **A7. Entrada, login e save:** escolha inicial **Login** ou **Jogar como convidado** (sem salvar, com aviso); **3 slots** com data e ponto do jogo, confirmação antes de sobrepor; opções **Salvar e continuar**, **Salvar e retornar à Gileade Games** e **Salvar e sair**.
- **A8. Padrão da plataforma:** abertura de 4 s sem som, tela cheia no primeiro toque/tecla, botão voltar tratado (“Toque novamente para sair”), “Procurar atualizações” com versão/data/hora, PWA instalável, assinatura **“Developed by Gileade HUB”** e Ajuda e suporte.

---

## Parte B. Ficha do jogo — Noé: A Grande Missão

### B1. Visão geral

| Campo | Resposta |
|---|---|
| Nome | **Noé: A Grande Missão** |
| Frase curta (até 80 car.) | Guie Noé por 5 mundos e resgate os 25 animais para a Arca sem violência. |
| Gênero | Plataforma de aventura 2D/2.5D não-letal |
| Estilo de arte | Pixel Art HD / 2.5D HD (inspiração visual Nintendo DS) |
| Câmera | Lateral (side-scroller com paralaxe multicamada) |
| Referências | *New Super Mario Bros.* (DS) — clareza de leitura, mapa de mundos e progressão de 3 estrelas por fase |
| Duração | 2,5 a 4 horas (campanha principal + 100% de colecionáveis) |
| Jogadores | 1 jogador |
| Texto bíblico | **Gênesis 6–9** (Arca e Aliança); temas por mundo: *Salmos 121:1* (Montanhas), *Isaías 41:10* (Neve), *Salmos 150:6* (Oceano) |

### B2. História

- **Premissa:** Chamado por Deus antes do grande dilúvio, Noé parte em uma jornada pelos cinco biomas da terra para encontrar e conduzir em segurança os animais até a Arca. Pelo caminho, precisa afastar ameaças naturais sem ferir nenhuma criatura e ativar altares de checkpoint para manter sua equipe firme.
- **Começo, meio e fim:**
  - *Começo (Mundo 1 — Floresta Encantada):* Noé aprende a caminhar, pular, usar o cajado, arremessar pedras para distrair e acionar mecanismos ambientais até resgatar o primeiro grupo de animais.
  - *Meio (Mundos 2, 3 e 4 — Deserto, Montanhas e Neve):* Os desafios combinam escuridão em cavernas, ventos fortes, abismos, blocos de gelo empurráveis e guardiões territoriais que exigem estratégia em vez de combate letal.
  - *Fim (Mundo 5 — Profundezas do Oceano e Retorno à Arca):* Com equipamento de mergulho, Noé atravessa correntes marinhas, corais e cavernas profundas até resgatar o 25º animal e fechar a porta da Arca sob o arco-íris da aliança.
- **Final:** Todos os 25 animais aparecem seguros no convés da Arca com Noé, sob o arco-íris e as primeiras gotas de chuva, despertando sensação de missão cumprida, cuidado com a criação e esperança.
- **Licença do jogo:** Os puzzles de plataformas, alavancas, balsas, túneis, cavernas escuras, oponentes territoriais (chefes `x-5`) e os colecionáveis opcionais (grãos de trigo, fragmentos bíblicos e Folhas da Criação) são adaptações criativas para o gameplay.

### B3. Personagens

| Nome | Papel | Aparência fixa | O que faz |
|---|---|---|---|
| **Noé** | Herói jogável | Barba e cabelo brancos, manto azul-petróleo sobre túnica bege, cinto de fivela dourada e cajado curvo de madeira | Caminha, pula, escala, empurra blocos, usa o cajado (`E`/`X`), arremessa pedras (`Q`/`Y`), esquiva (`Shift`/`B`) e mergulha no Mundo 5 |
| **Animais do Mundo 1 (5)** | Aliados a resgatar | Tucano, Macaco, Onça-pintada, Preguiça e Arara (e Tamanduá em desafio extra/atlas) | Nunca são inimigos; aguardam Noé e embarcam na Arca ao serem alcançados/libertados |
| **Animais do Mundo 2 (5)** | Aliados a resgatar | Camelo, Escorpião, Lagarto, Suricato e Raposa-do-deserto | Resgatados entre dunas, cavernas escuras e túneis |
| **Animais do Mundo 3 (5)** | Aliados a resgatar | Águia, Cabra-montês, Carneiro, Puma e Condor | Resgatados entre abismos, rajadas de vento e cavernas rochosas |
| **Animais do Mundo 4 (5)** | Aliados a resgatar | Urso-polar, Raposa-do-ártico, Lobo, Foca e Pinguim | Resgatados sobre gelo escorregadio, nevascas e mar congelado |
| **Animais do Mundo 5 (5)** | Aliados a resgatar | Tartaruga-marinha, Golfinho, Cavalo-marinho, Polvo e Baleia | Resgatados em nado livre 8 direções com equipamento de mergulho |
| **Javali Alfa (1-5)** | Chefe (não-letal) | Javali gigante cinza-escuro de presas curvas | Investidas na floresta; é acalmado/contornado sem ser ferido |
| **Escorpião Gigante (2-5)** | Chefe (não-letal) | Escorpião blindado gigante do deserto | Guardião do desfiladeiro; superado por ritmo e esquiva |
| **Águia Gigante (3-5)** | Chefe (não-letal) | Águia colossal dos picos | Rasantes e rajadas de vento no topo da montanha |
| **Urso Territorial (4-5)** | Chefe (não-letal) | Urso ártico protetor | Guarda a travessia final da geleira |
| **Tubarão Gigante (5-5)** | Chefe (não-letal) | Tubarão oceânico imenso | Patrulha as águas profundas; superado por desvio e mecanismos |

### B4. Jogabilidade

- **Loop principal:** Explorar a fase lateral → coletar grãos, 3 Fragmentos Bíblicos e 1 Folha da Criação → acionar altares de checkpoint e mecanismos ambientais → afastar/distrair oponentes sem violência → resgatar o animal da fase e avançar até a Arca.
- **Regras principais:**
  1. **Não-letal:** animais de resgate nunca causam dano; oponentes comuns são apenas atordoados ou distraídos temporariamente.
  2. **Checkpoints justos:** altares com lamparina acendem ao passar; ao perder os 3 corações, Noé volta ao altar mantendo fragmentos e folhas já coletados.
  3. **3 Estrelas por fase:** 1 estrela ao resgatar o animal, 2ª pelos fragmentos, 3ª pela Folha da Criação/desempenho.
  4. **Progresso claro:** resgatar os 25 animais conclui a campanha independente dos colecionáveis opcionais.
  5. **Controles acessíveis:** mesmo layout no PC, carcaça Xbox (touch) e controle físico.
- **Vida e derrota:** 3 corações. Cair em abismo ou sofrer 3 impactos retorna ao último altar (ou início da fase).
- **Progressão:** 25 animais (25 fases), 75 Fragmentos Bíblicos (3/fase), 25 Folhas da Criação (1/fase) e 75 Estrelas (3/fase), acompanhados no **Livro da Jornada** e na **Tela da Arca**.
- **Dificuldade:** sobe gradualmente do Mundo 1 ao 5 introduzindo balsas, escuridão em cavernas, ventos laterais, inércia no gelo e nado 8 direções.

### B5. Controles deste jogo

| Ação | Xbox e carcaça | Teclado | Vibração (A5) |
|---|---|---|---|
| Mover / Nadar / Navegar | Analógico esquerdo ou Direcional | `WASD` ou Setas | Tocar num botão (10 ms no celular) |
| Confirmar / Pular / Nadar rápido | `A` (verde, 56 px) | `Space` / `Enter` | Tocar num botão (10 ms no celular) |
| Voltar / Esquivar | `B` (vermelho, 56 px) | `Shift` / `Esc` | Receber dano (220 ms) quando atingido |
| Cajado / Acionar mecanismo | `X` (azul, 56 px) | `E` | Acertar/afastar (120 ms, 0,5 / 0,4) |
| Arremessar pedra / Distrair | `Y` (amarelo, 56 px) | `Q` | Especial / chefe (400 ms, 1,0 / 1,0) |
| Trocar aba / Atalho | `LB` / `RB` | `[` / `]` ou clique | Tocar num botão |
| Subaba / Ação extra | `LT` / `RT` | `Shift` / `Q` | Conforme ação |
| Mapa de Mundos / Dica | `View` | `M` | Tocar num botão |
| Pausar | `Menu` | `Esc` / `P` | Para toda vibração |

*Eventos extras de vibração:* Pegar grão/fragmento/folha (**80 ms, 0,4 / 0**; celular 20 ms), Fase concluída (**300 ms, 0,5 / 0,3**; celular 40-60-40 ms) e Pouca vida (**100 ms, 0 / 0,4 a cada 2 s**; celular 30 ms).

### B6. Fases (5 Mundos × 5 Fases = 25 Fases)

| Fase | Animal | Cenário & desafio principal | Novidade / Chefe |
|---|---|---|---|
| **1-1** | Tucano | Floresta iluminada, lagarta, aranha, teias e tronco | Cajado (`E`), Pedra (`Q`), Esquiva (`Shift`) e altar checkpoint |
| **1-2** | Macaco | Margens do rio largo com cipós e balsa de tronco | Travessia sobre plataformas móveis e água |
| **1-3** | Onça-pintada | Mata fechada e clareira com cobras e pedras | Uso estratégico de plataformas e distração |
| **1-4** | Preguiça | Copa das árvores com abelhas e pontes elevadas | Plataformas altas e desvio de enxame |
| **1-5** | Arara | Clareira antiga da floresta | **Chefe: Javali Alfa** (superado/acalmado) |
| **2-1** | Camelo | Dunas escaldantes do deserto | Calor, saltos amplos e dunas |
| **2-2** | Escorpião | Caverna escura no deserto | Baixa visibilidade (`darkness`) |
| **2-3** | Lagarto | Dunas móveis e ruínas | Agilidade entre plataformas de arenito |
| **2-4** | Suricato | Túneis subterrâneos | Rotas baixas e interruptores |
| **2-5** | Raposa-do-deserto | Desfiladeiro de areia ao pôr do sol | **Chefe: Escorpião Gigante** |
| **3-1** | Águia | Encostas das montanhas do céu | Desníveis verticais e ar limpo |
| **3-2** | Cabra-montês | Abismos rochosos | Precisão de salto em plataformas estreitas |
| **3-3** | Carneiro | Picos com rajadas de vento | Vento lateral empurrando Noé |
| **3-4** | Puma | Cavernas de pedra em altitude | Salto e desvio em ambiente fechado |
| **3-5** | Condor | Cume ensolarado acima das nuvens | **Chefe: Águia Gigante** |
| **4-1** | Urso-polar | Planície congelada com lago | Bloco de gelo empurrável (`E`) e piso escorregadio |
| **4-2** | Raposa-do-ártico | Nevasca intensa | Vento frio e baixa visibilidade |
| **4-3** | Lobo | Cavernas geladas | Plataformas de gelo e atalhos |
| **4-4** | Foca | Mar congelado e blocos flutuantes | Travessia sobre geleiras |
| **4-5** | Pinguim | Cidadela glacial | **Chefe: Urso Territorial** |
| **5-1** | Tartaruga-marinha | Águas rasas e recife de sol | Nado livre em 8 direções |
| **5-2** | Golfinho | Correntes marinhas fortes | Correntes horizontais e verticais |
| **5-3** | Cavalo-marinho | Jardim de corais coloridos | Desvio entre corais e águas-vivas |
| **5-4** | Polvo | Cavernas profundas escuras | Escuridão submarina (`darkCave`) e lanternas |
| **5-5** | Baleia | Abismo oceânico e retorno à Arca | **Chefe: Tubarão Gigante** + Final 25/25 |

### B7. Arte

- **Paleta:** Superfícies HUD `#04151F` e `#10212B`, placas de madeira `#8F4D26` → `#6A3210`, destaque dourado `#FCD34D`, carcaça Xbox `#101210` e bordas `#107C10`. Biomas vibrantes (verde esmeralda na Floresta, âmbar/ocre no Deserto, azul-ardósia nas Montanhas, ciano/branco na Neve, azul-profundo no Oceano).
- **Luz:** Luz dourada superior esquerda nos mundos abertos; halo radial âmbar nas lanternas de checkpoint; escurecimento atmosférico nas cavernas (`2-2`, `5-4`).
- **Personagens:** `noah_atlas_576x216.png` (`72×72` px por quadro, grade `8×3`, alinhado na base central, 24 quadros: walk, idle, crouch, jump, apex, fall, land, climb, push); atlas de ações extras e mergulho (`1024×1024`); 5 atlas transparentes de oponentes (`1024×1024`).
- **Cenários:** 5 fundos em paralaxe HD `16:9` com rolagem espelhada contínua (`bg_mundo1_floresta` a `bg_mundo5_oceano`), `overworld_map_atlas.png` (`1075×730`, 22 sprites RGBA: 5 ilhas, 4 nós, doca, pontes, trilhas, placa, lanterna, nuvens, onda, cachoeira, arco-íris e Arca da aliança).
- **Objetos:** Grãos de trigo, Fragmentos Bíblicos, Folha da Criação, fruta de cura, altar apagado/aceso, alavancas, blocos empurráveis, balsas, lanterna e Arca.
- **Fontes:** `Boogaloo` (títulos/display), `Capriola` (corpo/labels), `Sometype Mono` (contadores `tabular-nums`) e `Material Symbols Outlined` (ícones).

### B8. Som

- **Músicas:** Tema principal da Arca, ambientes sintetizados por bioma (Web Audio API: brisa da floresta, vento das montanhas, etc.), tema de chefe e fanfarra de encerramento.
- **Efeitos:** Salto, golpe de cajado, arremesso de pedra, coleta de grão/fragmento/folha, ativação de checkpoint, resgate de animal, dano e vitória (todos gerados via Web Audio API no momento — custo zero e 100% livres de direitos autorais).
- **Volumes:** Controles separados de **Música** e **Efeitos** com opção de **Mudo** e liberação de áudio no primeiro toque/tecla.

### B9. Técnica

- **Motor e linguagem:** HTML5 Canvas 2D + JavaScript/CSS/Tailwind + Node.js/Express (`server.js`) servindo a casca unificada **Gileade Games** (`/public/shell.html`) em volta das 32 telas jogáveis (`stitch_no_a_grande/`).
- **Slug do jogo:** `noe-a-grande-missao`
- **O que vai no save:** `completed` (códigos das fases concluídas), `stageStats` (estrelas, grãos, fragmentos, folhas por fase), último mundo/fase visitado e data/hora do slot (3 slots quando logado; nada persistido em modo convidado).
- **Repositório e endereço:** `https://github.com/FGileade/noegrandemissao`
- **Casca:** `public/gileade/` (menus, carcaça, vibração, regras e a biblioteca comum dos jogos) e o início de `public/game_core.js` (pausa, quadros, nitidez, dicas e progresso das fases). Teste automático: `bun run test`. Bancada de tamanhos e controle simulado: `/bancada`, que não existe em produção.
- **Login e save:** conta única da Gileade Games (PKCE S256, `public/gileade/sso.js`), ligada só no endereço oficial `noeagrandemissao.vercel.app`; em qualquer outro endereço há uma conta de teste, só na aba. Save em `jogadores/{uid}/jogos/noe-a-grande-missao/slots/{main|2|3}` (texto JSON, até 20 mil caracteres), enviado 1,5 s depois de cada mudança, na pausa, ao esconder a página e quando a internet volta. Convidado não grava nada. O progresso antigo do aparelho (`noe_progress`) vai para um slot vazio no primeiro login.
- **Para o login funcionar no ar, nesta ordem:** regra do save publicada no gileadegameshub, jogo cadastrado no portal, documento `jogos/noe-a-grande-missao` no Firestore e, por último, o jogo publicado.
- **Biblioteca do Firebase:** `public/gileade/vendor/firebase-13.5.1.js`, baixada só quando a conta é usada. Refazer: `npx esbuild scripts/firebase-entrada.js --bundle --minify --format=esm --target=es2020 --legal-comments=eof --outfile=public/gileade/vendor/firebase-<versão>.js`, com o pacote `firebase` instalado.
- **Volta de versão:** commit `9af1b69`.
- **Custos previstos:** R$ 0,00 (artes próprias + áudio Web Audio API + hospedagem gratuita/local).

### B10. Etapas

1. **Etapa 1 (pronta na prévia, 30/12/2026):** casca no padrão (entrada, menus de jogo, 3 slots, pausa que para a fase, Configurações em 4 abas, carcaça completa ou compacta), Gamepad API, vibração no controle e no celular, 60 quadros por segundo em qualquer tela, imagem nítida em Full HD e 4K, PWA e as 25 fases. O login real está escrito e testado em simulação.
2. **Etapa 2:** Aprovação da sensação de jogo (controles, física e vibração em PC e celular real).
3. **Etapa 3:** Arte definitiva da primeira fase (`1-1`) em resolução `3840x2160` exportada para `1920x1080` e `1280x720`, e aprovação do estilo.
4. **Etapa 4:** Revisão e polimento das fases restantes, uma por vez.
5. **Etapa 5:** Trilha sonora autoral/licenciada, login integrado à conta Gileade Games e ícones oficiais da plataforma.
6. **Etapa 6:** Testes finais da Parte C, aprovação do Gileade e publicação.

---

## Parte C. Conferência antes de publicar

Conferido em 30/12/2026 na prévia, com Chrome de computador. Tamanhos de celular e tablet foram simulados; controle e vibração também. Itens em aberto precisam de aparelho real, de conta real ou da aprovação do Gileade.

### Imagem
- [x] Proporção 16:9 com laterais escuras e pixels sem borrão
- [x] Desenho e letras na resolução da tela, até 4K (qualidade Automática, Alta ou Leve)
- [x] Ritmo do jogo igual em telas de 60, 75, 120 e 144 Hz (teste automático)
- [ ] 60 quadros por segundo medidos em PC e celular reais
- [x] Nada cortado em 2560x1440, 1920x1080, 1280x720, 844x390, 390x844 e 1180x820 (simulado)

### Carcaça e controle
- [x] Carcaça (`#101210` / `#107C10`) em pé, deitado e tablet, com multitoque, analógicos, LT, LB, RB e RT; botões de 48 px e A, B, X, Y de 56 px
- [x] No PC, o jogo abre sem a carcaça (opcional em Configurações)
- [x] Controle `standard`, zona morta ajustável, troca de botões, menus e vitória pelo controle (controle simulado)
- [x] Conectar esconde a carcaça; desconectar pausa e traz de volta (simulado)
- [ ] Teste com controle físico, do título aos créditos
- [ ] Jogo completo só com teclado, fase a fase

### Vibração
- [x] `dual-rumble`, `trigger-rumble` e `navigator.vibrate()`, com Desligada, Suave e Forte (chamadas conferidas, sem aparelho)
- [x] Para na pausa; sem erro onde não há suporte
- [ ] Controle físico no PC
- [ ] Celular Android na carcaça
- [ ] iPhone (sem vibração, jogo normal)

### Plataforma
- [x] Abertura de 4 s sem som, Login ou convidado, 3 slots com aviso antes de sobrepor, pausa, Configurações em 4 abas, voltar, Procurar atualizações com versão e data, instalação
- [x] Login da conta Gileade Games e os 3 slots escritos; testados em simulação, com o Firestore em emulador e a regra proposta
- [ ] Regra publicada, jogo cadastrado no portal e login com conta real no endereço oficial
- [ ] Entrada do jogo no portal: capa 600x800, banner 1600x900, imagem de compartilhar 1200x630 e telas
- [x] Contraste das cores dos menus e da carcaça medido (teste automático: 4,5:1 em textos e 3:1 em bordas)
- [ ] Créditos e licenças finais de arte e som
- [ ] Aprovação do Gileade para publicar

### Conteúdo a decidir (Etapa 4)
- Fases 1-2 a 1-5: os oponentes não tiram corações e faltam os 3 fragmentos e a folha.
- Mundos 3 a 5: as teclas 1 a 5 pulam de fase; chão ainda com cor lisa em algumas fases.
