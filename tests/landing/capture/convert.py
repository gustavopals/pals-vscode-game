"""Converte as capturas (PNG) para os arquivos que a página de apresentação serve.

Uso, da raiz do repositório, depois de `pnpm capture:landing` (precisa do Pillow 11.3 ou mais novo):

    python3 tests/landing/capture/convert.py                         # todas
    python3 tests/landing/capture/convert.py jogo-feudo jogo-rival   # só estas

As telas com desenho saem em AVIF e em WebP com perda, para quem não lê AVIF; as que são só texto
e linha saem em WebP sem perda, que nelas é menor.
"""

import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SOURCE = ROOT / 'packages/landing/test-results/capture'
TARGET = ROOT / 'packages/landing/src/assets'
FLAT = {'jogo-cerco', 'jogo-cerco-estreito', 'jogo-discreto-barra'}

names = sys.argv[1:] or sorted(png.stem for png in SOURCE.glob('jogo-*.png'))
for png in (SOURCE / f'{name}.png' for name in names):
    image = Image.open(png).convert('RGB')
    outputs = [png.with_suffix('.webp').name]
    if png.stem in FLAT:
        image.save(TARGET / outputs[0], lossless=True, quality=100, method=6)
    else:
        image.save(TARGET / outputs[0], quality=84, method=6)
        outputs.append(png.with_suffix('.avif').name)
        image.save(TARGET / outputs[1], quality=70, speed=3, subsampling='4:4:4')
    sizes = ', '.join(f'{name} {(TARGET / name).stat().st_size / 1000:.0f} KB' for name in outputs)
    print(f'{image.width} × {image.height}: {sizes}')
