"""Inspect the editable PPTX parts and compare the notes with the research packet."""
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent.parent
A = 'http://schemas.openxmlformats.org/drawingml/2006/main'
P = 'http://schemas.openxmlformats.org/presentationml/2006/main'
NAMESPACES = {'a': A, 'p': P}
data = json.loads((ROOT / 'src/generated.json').read_text())
slides = {slide['id']: slide for slide in data['slides'] + data['partBSlides']}

original = {}
for path in (ROOT.parent / 'output').glob('02_content_*.md'):
    for match in re.finditer(r'^### Slide ([A-Z]\d+):.+\n([\s\S]*?)(?=^### Slide |\Z)', path.read_text(), re.M):
        match_quote = re.search(r'^- \*\*Quote / provision:\*\*\s*([\s\S]*?)\n- \*\*Citation:', match[2], re.M)
        assert match_quote, match[1]
        original[match[1]] = match_quote[1].strip()
assert len(original) == 94
for slide_id, quote in original.items():
    assert slides[slide_id]['quote'] == quote, slide_id

def get_text(element):
    return '\n'.join(t.text or '' for t in element.iter(f'{{{A}}}t'))

for kind, slug in (('partB', 'part-b'), ('short', 'short'), ('full', 'full')):
    path = Path(sys.argv[1]) / f'browser-{slug}.pptx' if len(sys.argv) > 1 else ROOT / 'exports' / f'constituent-power-{slug}.pptx'
    with ZipFile(path) as zip_file:
        names = zip_file.namelist()
        assert zip_file.testzip() is None
        assert sum(bool(re.fullmatch(r'ppt/slides/slide\d+\.xml', name)) for name in names) == len(data[kind])
        assert sum(bool(re.fullmatch(r'ppt/notesSlides/notesSlide\d+\.xml', name)) for name in names) == len(data[kind])
        photos = [name for name in names if name.startswith('ppt/media/') and not name.endswith('/')]
        assert bool(photos) == (kind == 'partB'), 'Editorial images belong in the Part B deck'
        native_shapes = native_tables = text_shapes = 0
        declared_fonts = set()
        size = ET.fromstring(zip_file.read('ppt/presentation.xml')).find('p:sldSz', NAMESPACES)
        max_x, max_y = int(size.attrib['cx']), int(size.attrib['cy'])
        for position, slide_id in enumerate(data[kind], 1):
            slide = slides[slide_id]
            tree = ET.fromstring(zip_file.read(f'ppt/slides/slide{position}.xml'))
            notes = ET.fromstring(zip_file.read(f'ppt/notesSlides/notesSlide{position}.xml'))
            note_text = get_text(notes)
            shape_text = get_text(tree)
            text_shapes += len(tree.findall('.//p:sp/p:txBody', NAMESPACES))
            native_tables += len(tree.findall('.//a:tbl', NAMESPACES))
            native_shapes += len(tree.findall('.//p:sp/p:spPr/a:prstGeom', NAMESPACES))
            declared_fonts.update(node.attrib['typeface'] for node in tree.findall('.//a:latin', NAMESPACES))
            assert slide_id in note_text, slide_id
            assert slide['quote'] in note_text, (slide_id, 'quote in notes')
            assert slide['status'] in note_text, (slide_id, 'verification in notes')
            for badge in slide['badges']:
                assert badge in shape_text, (slide_id, badge)
            if lecture := slide.get('partB'):
                assert slide['key'] in shape_text, (slide_id, 'headline on slide')
                if lecture['caseId'] is not None:
                    assert slide['key'] == slide['title'] and lecture['issue'] in shape_text, (slide_id, 'case name and issue')
                assert slide['explanation'] in note_text, (slide_id, 'speaker notes')
                assert lecture['reference'] in shape_text, (slide_id, 'source on slide')
                for panel in lecture['panels']:
                    assert panel['label'] in shape_text and panel['detail'] in shape_text, (slide_id, panel['label'])
                if slide_id in ('B1', 'B2', 'B6', 'B9', 'B15', 'B19', 'B20'):
                    assert tree.find('.//p:pic', NAMESPACES) is not None, (slide_id, 'editorial illustration')
            banned = r'https?://[^\s]*(?:juris\.ph/case/|inquirer\.net|journals\.sagepub\.com)'
            assert not re.search(banned, note_text), slide_id
            if slide['recent']:
                assert data['asOf'] in shape_text and data['caveat'] in shape_text
            for transform in tree.findall('.//a:xfrm', NAMESPACES) + tree.findall('.//p:xfrm', NAMESPACES):
                off, ext = transform.find('a:off', NAMESPACES), transform.find('a:ext', NAMESPACES)
                if off is None or ext is None:
                    continue
                x, y = int(off.attrib['x']), int(off.attrib['y'])
                w, h = int(ext.attrib['cx']), int(ext.attrib['cy'])
                assert 0 <= x <= x+w <= max_x and 0 <= y <= y+h <= max_y, (slide_id, x, y, w, h)
        assert {'Georgia', 'Arial'} <= declared_fonts, declared_fonts
        assert native_shapes and text_shapes and (kind == 'partB' or native_tables)
        print(f'{path.name}: {len(data[kind])} slides and notes, {text_shapes} text boxes, {native_tables} native tables, {native_shapes} native shapes, {", ".join(sorted(declared_fonts))}')
print(f'{len(original)} quote fields match the supplied Markdown.')
