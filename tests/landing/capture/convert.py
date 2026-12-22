"""Converte as capturas (PNG) para os arquivos que a página de apresentação serve.

Uso, da raiz do repositório, depois de `pnpm capture:landing` (precisa do Pillow 11.3 ou mais novo):

    python3 tests/landing/capture/convert.py                         # todas
    python3 tests/landing/capture/convert.py jogo-feudo jogo-mapa    # só estas

As telas com desenho saem em AVIF e em WebP com perda, para quem não lê AVIF; as que são só texto
e linha saem em WebP sem perda, que nelas é menor. Os recortes sem fundo guardam a transparência.
"""

import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SOURCE = ROOT / 'packages/landing/test-results/capture'
TARGET = ROOT / 'packages/landing/src/assets'
FLAT = {'jogo-discreto-barra'}
# O panorama inteiro não se lê em 390 px: no celular vai o meio dele, com o castelo e a catapulta.
MIDDLE = (560, 1560)
# A noite de outono começa no castelo e vai até a ponte, onde passa a raposa.
NIGHT = (1040, 2400)
# As cenas do Cerco são desenho chapado: esta largura basta, e pesa bem menos que a da captura.
SIEGE_WIDTH = 2000


def save(image, name):
    outputs = [f'{name}.webp']
    if name in FLAT:
        image.save(TARGET / outputs[0], lossless=True, quality=100, method=6)
    else:
        image.save(TARGET / outputs[0], quality=80, method=6)
        outputs.append(f'{name}.avif')
        image.save(TARGET / outputs[1], quality=64, speed=5, subsampling='4:4:4')
    sizes = ', '.join(f'{out} {(TARGET / out).stat().st_size / 1000:.0f} KB' for out in outputs)
    print(f'{image.width} × {image.height}: {sizes}', flush=True)


for name in sys.argv[1:] or sorted(png.stem for png in SOURCE.glob('jogo-*.png')):
    image = Image.open(SOURCE / f'{name}.png')
    image = image.convert('RGBA' if 'A' in image.getbands() else 'RGB')
    if name == 'jogo-noite':
        image = image.crop((NIGHT[0], 0, NIGHT[1], image.height))
    if name.startswith('jogo-cerco-') and not name.endswith('-estreito'):
        height = round(image.height * SIEGE_WIDTH / image.width)
        image = image.resize((SIEGE_WIDTH, height), Image.LANCZOS)
    save(image, name)
    if name.startswith('jogo-panorama-'):
        save(image.crop((MIDDLE[0], 0, MIDDLE[1], image.height)), f'{name}-estreito')
