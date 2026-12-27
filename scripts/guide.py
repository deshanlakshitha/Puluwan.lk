"""Generate handoff text and native, editable Word sections from docs/*.md."""
from pathlib import Path
import hashlib
import sys
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

base = Path(__file__).resolve().parents[1]
docs = base / 'docs'
chapters = [docs / (name + '.md') for name in
            'SCOPE ARCHITECTURE WORKFLOWS API ROADMAP PROGRESS'.split()]
output = docs / 'Puluwan-Guide.docx'
prompt = base / 'AGENT_PROMPT.md'
source = '\n\n'.join(file.read_text(encoding='utf8').strip() for file in chapters)
instructions = (base / 'AGENTS.md').read_text(encoding='utf8').strip()
handoff = """# Continue work on Puluwan.lk

Act as the next engineer for Project Jeewanaloka. Use the repository and the project guide below as context. Start by checking the current branch, changed files and latest progress. Follow the owner’s new request. If no task was supplied, ask which milestone to work on. Keep the responsive emerald website first and defer native apps until requested. Distinguish proposed policies from approved requirements. Do not publish, contact users or change live infrastructure without authorization.

Run npm ci on Node 24.12+ and npm run dev. Use python -m pip install -r requirements.txt for guide generation. After implementation, report files changed, tests actually run, open decisions and the next useful step.

""" + instructions + '\n\n' + source + '\n'
revision = hashlib.sha256()
for pattern in ('*.mjs', 'src/*', 'public/*', 'tests/*.mjs', 'package*.json', 'index.html'):
    for file in sorted(base.glob(pattern)):
        if file.is_file():
            revision.update(file.relative_to(base).as_posix().encode())
            data = file.read_bytes()
            revision.update(data if file.suffix == '.webp' else data.replace(b'\r\n', b'\n'))
handoff += '\nRepository content reference ' + revision.hexdigest()[:16] + '\n'
digest = hashlib.sha256(handoff.encode()).hexdigest()
if '--check' in sys.argv:
    if (not prompt.exists() or prompt.read_text(encoding='utf8') != handoff or
        not output.exists() or Document(output).core_properties.identifier != digest):
        sys.exit('Outdated project files. Reconcile any Word edits and run npm run docs.')
    print('Guide and prompt match the Markdown revision.')
    sys.exit()

doc = Document()
doc.core_properties.title = 'Puluwan.lk marketplace guide'
doc.core_properties.identifier = digest
sec = doc.sections[0]
sec.page_height, sec.page_width = Inches(11), Inches(8.5)
sec.left_margin = sec.right_margin = sec.top_margin = sec.bottom_margin = Inches(1)
for key, size, color in [('Normal',12,'192E2A'),('Heading 1',19,'00654A'),
                         ('Heading 2',14,'007657'),('Header',10,'007657'),('Footer',10,'526C63')]:
    style = doc.styles[key]
    style.font.name = 'Times New Roman'
    style.font.size = Pt(size)
    style.font.color.rgb = RGBColor.from_string(color)
    for attr in ('asciiTheme', 'hAnsiTheme'):
        style.element.rPr.rFonts.attrib.pop(qn('w:'+attr),None)
    fmt = style.paragraph_format
    fmt.line_spacing = 1.1
    fmt.space_before = Pt(10 if key=='Heading 2' else 0)
    fmt.space_after = Pt(6)
sec.header.paragraphs[0].add_run('PULUWAN.LK     /     PROJECT JEEWANALOKA').bold = True
foot = sec.footer.paragraphs[0]
foot.alignment = 1
field = OxmlElement('w:fldSimple')
field.set(qn('w:instr'), 'PAGE')
foot._p.append(field)
for line in source.splitlines():
    if line.startswith('# '):
        p = doc.add_heading(line[2:],1)
        p.paragraph_format.page_break_before = len(doc.paragraphs)>1
    elif line.startswith('## '):
        doc.add_heading(line[3:],2)
    elif line.startswith('- '):
        doc.add_paragraph(line[2:], 'List Bullet')
    elif line:
        doc.add_paragraph(line)
doc.save(output)
prompt.write_text(handoff,encoding='utf8')
print('Updated Puluwan-Guide.docx and AGENT_PROMPT.md')
