"""Validate and render synthetic PDF fixtures after the Protege test suites."""
from pathlib import Path
import re
import pymupdf
from PIL import Image, ImageDraw

root = Path('output/protege')
paths = sorted((root / 'pdf').glob('*.pdf')) + [root/'browser-es.pdf', root/'browser-de.pdf', root/'browser-print.pdf']
tiles = []
for path in paths:
    if not path.exists():
        continue
    doc = pymupdf.open(path)
    assert len(doc) > 0
    text = ''.join(page.get_text() for page in doc)
    assert 'Müller' in text or 'MUELLER' in text, path
    assert 'latido protege' not in text.lower(), path
    if path.name != 'browser-print.pdf':
        expected = ('Preparado por la persona declarante con Protege de latido.ch. No es un formulario oficial.' if '-es.pdf' in path.name else 'Von der erklärenden Person mit Protege von latido.ch erstellt. Kein amtliches Formular.')
        assert expected in ' '.join(text.split()), path
        assert doc.metadata['producer'] == 'Protege (latido.ch), generación local', path
        assert len(re.findall(r'Protege \| \d+ / \d+ \| v\d+', text)) == len(doc), path
    for index, page in enumerate(doc):
        assert abs(page.rect.width - 595.28) < 2 and abs(page.rect.height - 841.89) < 2
        assert page.get_text().strip(), (path, index)
        for block in page.get_text('blocks'):
            assert block[0] >= 0 and block[2] <= page.rect.width + 1
            assert block[1] >= 0 and block[3] <= page.rect.height + 1
        pix = page.get_pixmap(matrix=pymupdf.Matrix(.7,.7))
        im = Image.frombytes('RGB', (pix.width,pix.height), pix.samples)
        im.thumbnail((298,420))
        tile = Image.new('RGB',(320,450),'#e7edf6')
        tile.paste(im,((320-im.width)//2,12))
        ImageDraw.Draw(tile).text((8,433),f'{path.name} / {index+1}',fill='black')
        tiles.append(tile)
    print(path.name, len(doc), 'pages: text, A4 and bounds valid')
for start in range(0,len(tiles),12):
    sheet = Image.new('RGB',(1280,1350),'white')
    for index,tile in enumerate(tiles[start:start+12]):
        sheet.paste(tile,((index%4)*320,(index//4)*450))
    sheet.save(root/'pdf'/f'contact-{start//12}.png')
print(f'Rendered {len(paths)} synthetic PDFs / {len(tiles)} pages for visual review.')
