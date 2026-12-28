# 🛠️ Script Especialista — Processador de Sprites & Atlas RGBA

**Arquivo executável:** `scripts/process_sprites.py`  
**Dependência:** Python 3 + Pillow (`PIL`)

---

## 1. O que este script resolve
As folhas de sprites enviadas para os **Mundos 2, 3 e 4** chegam com fundo branco sólido. Remover o branco por cor global apagaria olhos, neve e nuvens; por isso, o script usa **flood-fill (BFS) a partir das bordas** para tornar transparente apenas o fundo externo, preservando todos os brancos internos protegidos pelo contorno Pixel Art HD.

Em seguida, ele detecta automaticamente cada sprite conectado, ordena em leitura linha-por-linha e gera:
1. `<nome>_transparent.png` (folha RGBA limpa).
2. `<nome>_atlas.json` (coordenadas `x, y, w, h` de cada sprite).
3. Opcionalmente, recortes individuais em `<nome>_frames/`.

---

## 2. Comandos prontos para os Mundos 2, 3 e 4

```bash
# Mundo 2 — Deserto
python3 scripts/process_sprites.py uploads/copilot_image_1798416825823-d02843.png \
  --name mundo2_deserto --out-dir images/sprites --export-frames

# Mundo 3 — Montanhas
python3 scripts/process_sprites.py uploads/copilot_image_1798417280147-e2aea6.png \
  --name mundo3_montanhas --out-dir images/sprites --export-frames

# Mundo 4 — Neve
python3 scripts/process_sprites.py uploads/copilot_image_1798417385191-a21df2.png \
  --name mundo4_neve --out-dir images/sprites --export-frames
```

---

## 3. Parâmetros disponíveis
- `--name`: Prefixo dos arquivos de saída (`<name>_transparent.png` e `<name>_atlas.json`).
- `--out-dir`: Pasta de destino (padrão: `images/sprites`).
- `--threshold`: Limiar RGB para considerar fundo branco (padrão: `242`).
- `--min-area`: Área mínima em pixels para ignorar ruídos isolados (padrão: `120`).
- `--export-frames`: Salva cada sprite recortado em PNG individual dentro de `<name>_frames/`.
