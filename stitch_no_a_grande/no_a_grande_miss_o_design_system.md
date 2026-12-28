---
name: "Noé: A Grande Missão — Design System"
description: "Sistema visual em Pixel Art HD e madeira entalhada para o jogo de plataforma 2D bíblico Noé: A Grande Missão."
---

## Overview

**Noé: A Grande Missão** é uma aventura de plataforma 2D em **Pixel Art HD** voltada para o público infantil, juvenil e familiar. A direção visual combina cenários exuberantes de natureza (florestas, rios, montanhas e a Arca) com uma interface tátil inspirada em **placas de madeira entalhada**, detalhes em folhas verdes e acentos dourados de missão cumprida.

O sistema prioriza legibilidade imediata em telas 16:9 (Desktop e Smart TV) e dispositivos móveis com controles na tela, mantendo alto contraste entre o HUD e o cenário vivo do jogo.

## Colors

A paleta parte da madeira quente da Arca (`primary`), do verde vibrante da Floresta (`secondary`) e do azul das águas (`tertiary`), apoiados por neutros profundos de ardósia para painéis de HUD e diálogos.

- **Primary (Madeira da Arca):** Usado em placas de título, molduras do HUD e botões principais.
- **Secondary (Verde Floresta):** Indica progresso de resgate, natureza e confirmações positivas.
- **Tertiary (Azul das Águas):** Usado em ações secundárias, controles de toque e referências aquáticas.
- **Gold Accent:** Destaca conquistas, estrelas de resgate e a entrada da Arca.

```yaml
colors:
  accent: "#D97706"
  gold: "#FCD34D"
  light:
    primary: "#5F2803"
    on-primary: "#FFFFFF"
    primary-container: "#7C3E18"
    on-primary-container: "#FFAE83"
    secondary: "#1B6D24"
    on-secondary: "#FFFFFF"
    secondary-container: "#A0F399"
    on-secondary-container: "#217128"
    tertiary: "#003A67"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#00518D"
    on-tertiary-container: "#96C4FF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F5FAFF"
    on-background: "#0C1D27"
    surface: "#F5FAFF"
    surface-dim: "#CBDCEA"
    surface-bright: "#F5FAFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EAF5FF"
    surface-container: "#DEF0FE"
    surface-container-high: "#D9EBF9"
    surface-container-highest: "#D3E5F3"
    on-surface: "#0C1D27"
    surface-variant: "#F6DED3"
    on-surface-variant: "#53433C"
    outline: "#86736A"
    outline-variant: "#D9C2B7"
    inverse-surface: "#22323D"
    inverse-on-surface: "#E4F3FF"
    inverse-primary: "#FFB68F"
  dark:
    primary: "#FFB68F"
    on-primary: "#542100"
    primary-container: "#7C3E18"
    on-primary-container: "#FFAE83"
    secondary: "#88D982"
    on-secondary: "#003909"
    secondary-container: "#005B14"
    on-secondary-container: "#81D27C"
    tertiary: "#A0C9FF"
    on-tertiary: "#00325A"
    tertiary-container: "#00518D"
    on-tertiary-container: "#96C4FF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#04151F"
    on-background: "#D3E5F3"
    surface: "#04151F"
    surface-dim: "#04151F"
    surface-bright: "#2B3B46"
    surface-container-lowest: "#011019"
    surface-container-low: "#0C1D27"
    surface-container: "#10212B"
    surface-container-high: "#1B2C36"
    surface-container-highest: "#263741"
    on-surface: "#D3E5F3"
    surface-variant: "#53433C"
    on-surface-variant: "#D9C2B7"
    outline: "#A18D83"
    outline-variant: "#53433C"
    inverse-surface: "#D3E5F3"
    inverse-on-surface: "#22323D"
    inverse-primary: "#8F4D26"
```

## Typography

A tipografia equilibra expressividade lúdica nos títulos de fase com leitura limpa e amigável nas instruções de jogo e versículos bíblicos.

- **Headline (`Boogaloo`):** Títulos de fase, placas da Arca e chamadas de vitória.
- **Body (`Capriola`):** Descrições de missão, diálogos, botões e dicas de controle.
- **Mono (`Sometype Mono`):** Contadores numéricos (`0/3`), cronômetro e atalhos de teclado.

```yaml
typography:
  display-lg:
    fontFamily: "Boogaloo"
    fontSize: 44px
    fontWeight: 400
    lineHeight: 48px
    letterSpacing: 0.5px
  display-lg-mobile:
    fontFamily: "Boogaloo"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: 0.25px
  headline-lg:
    fontFamily: "Boogaloo"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: 0.5px
  headline-md:
    fontFamily: "Boogaloo"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0.25px
  title-md:
    fontFamily: "Capriola"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Capriola"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Capriola"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Sometype Mono"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.5px
```

## Layout & Spacing

O jogo opera em uma área lógica **16:9 (1920 × 1080)** escalável, com o HUD ancorado nas bordas seguras superiores e controles virtuais opcionais nas extremidades inferiores para dispositivos móveis e tablets. Uma escala base de 4px/8px garante alinhamento preciso entre placas, botões e badges.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  page-margin: 24px
```

## Elevation & Depth

A profundidade da interface segue o estilo tátil de **placas de madeira e bordas nítidas**: superfícies de HUD utilizam bordas sólidas escuras de 2px a 3px combinadas com sombras projetadas curtas e sem desfoque excessivo, mantendo a estética nítida de Pixel Art HD.

## Shapes

Cantos levemente arredondados preservam o toque amigável para famílias sem perder o caráter entalhado das placas de madeira. Controles virtuais de toque usam formato circular (`full`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

As transições de interface são rápidas e responsivas para não interromper o ritmo do jogo. Botões afundam levemente ao toque e painéis de resgate ou vitória surgem com desaceleração suave.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tom de voz:** Acolhedor, encorajador e claro para todas as idades ("Você resgatou o Macaco!", "Leve os animais até a Arca!").
- **Capitalização:** Frases em português natural com títulos de fase em caixa alta nas placas principais (`FASE 1 — A FLORESTA`).
- **Ações com verbos:** `Jogar Fase 1`, `Resgatar Animal`, `Continuar Jornada`, `Reiniciar Fase`.
- **Valores cristãos:** Versículos de Gênesis aparecem em momentos de conquista e retorno à Arca, de forma breve e inspiradora, sem interromper a fluidez da plataforma.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
