from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.style import WD_STYLE_TYPE

OUT = r"C:\Users\vikra\Documents\Codex\2026-08-03\i\outputs\vikrant_indian_market_terminal_day_1_report.docx"

BLUE = RGBColor(46, 116, 181)
DARK_BLUE = RGBColor(31, 77, 120)
MUTED = RGBColor(95, 105, 99)
INK = RGBColor(25, 31, 28)

def set_font(run, size, color=INK, bold=False, italic=False):
    run.font.name = 'Calibri'
    run._element.rPr.rFonts.set(qn('w:ascii'), 'Calibri')
    run._element.rPr.rFonts.set(qn('w:hAnsi'), 'Calibri')
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.bold = bold
    run.italic = italic

def set_cell_margins(cell, top=80, start=120, bottom=80, end=120):
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    mar = tcPr.first_child_found_in('w:tcMar')
    if mar is None:
        mar = OxmlElement('w:tcMar')
        tcPr.append(mar)
    for side, value in [('top', top), ('start', start), ('bottom', bottom), ('end', end)]:
        node = mar.find(qn(f'w:{side}'))
        if node is None:
            node = OxmlElement(f'w:{side}')
            mar.append(node)
        node.set(qn('w:w'), str(value))
        node.set(qn('w:type'), 'dxa')

def shade(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:fill'), fill)
    tcPr.append(shd)

def set_table_widths(table, widths):
    table.autofit = False
    for row in table.rows:
        for cell, width in zip(row.cells, widths):
            cell.width = Inches(width)
            tcPr = cell._tc.get_or_add_tcPr()
            tcW = tcPr.find(qn('w:tcW'))
            if tcW is None:
                tcW = OxmlElement('w:tcW')
                tcPr.append(tcW)
            tcW.set(qn('w:w'), str(round(width * 1440)))
            tcW.set(qn('w:type'), 'dxa')
            set_cell_margins(cell)

def add_heading(doc, text, level=1):
    p = doc.add_paragraph(style=f'Heading {level}')
    p.add_run(text)
    return p

def add_body(doc, text, italic=False):
    p = doc.add_paragraph(style='Normal')
    r = p.add_run(text)
    r.italic = italic
    return p

def add_code(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.25)
    p.paragraph_format.space_after = Pt(6)
    r = p.add_run(text)
    r.font.name = 'Consolas'
    r._element.rPr.rFonts.set(qn('w:ascii'), 'Consolas')
    r._element.rPr.rFonts.set(qn('w:hAnsi'), 'Consolas')
    r.font.size = Pt(9.5)
    r.font.color.rgb = DARK_BLUE

doc = Document()
section = doc.sections[0]
section.top_margin = Inches(1)
section.bottom_margin = Inches(1)
section.left_margin = Inches(1)
section.right_margin = Inches(1)
section.header_distance = Inches(0.492)
section.footer_distance = Inches(0.492)

styles = doc.styles
normal = styles['Normal']
normal.font.name = 'Calibri'
normal._element.rPr.rFonts.set(qn('w:ascii'), 'Calibri')
normal._element.rPr.rFonts.set(qn('w:hAnsi'), 'Calibri')
normal.font.size = Pt(11)
normal.paragraph_format.space_after = Pt(6)
normal.paragraph_format.line_spacing = 1.25

for name, size, color, before, after in [
    ('Heading 1', 16, BLUE, 18, 10),
    ('Heading 2', 13, BLUE, 14, 7),
    ('Heading 3', 12, DARK_BLUE, 10, 5),
]:
    style = styles[name]
    style.font.name = 'Calibri'
    style._element.rPr.rFonts.set(qn('w:ascii'), 'Calibri')
    style._element.rPr.rFonts.set(qn('w:hAnsi'), 'Calibri')
    style.font.size = Pt(size)
    style.font.color.rgb = color
    style.font.bold = True
    style.paragraph_format.space_before = Pt(before)
    style.paragraph_format.space_after = Pt(after)

header = section.header.paragraphs[0]
header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
r = header.add_run('VIKRANT | INDIAN MARKET TERMINAL | DAY 1 REPORT')
set_font(r, 8.5, MUTED, bold=True)

footer = section.footer.paragraphs[0]
footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = footer.add_run('Project record - 03 August 2026')
set_font(r, 8.5, MUTED)

title = doc.add_paragraph()
title.paragraph_format.space_before = Pt(24)
title.paragraph_format.space_after = Pt(4)
r = title.add_run('Indian Market Terminal')
set_font(r, 28, INK, bold=True)

subtitle = doc.add_paragraph()
subtitle.paragraph_format.space_after = Pt(18)
r = subtitle.add_run('Day 1 build report for Vikrant')
set_font(r, 14, MUTED)

meta = doc.add_paragraph()
meta.paragraph_format.space_after = Pt(18)
r = meta.add_run('Started 03 August 2026  |  Current phase: Foundation')
set_font(r, 10, MUTED, italic=True)

add_body(doc, 'This report records the first day of work on the Bloomberg-style Indian-market website: the product foundation, working interface, live-data prototype, and the next path toward a regulated broker integration.')

add_heading(doc, 'Current product state')
add_body(doc, 'A responsive React dashboard is running locally. It uses a terminal-inspired visual system and a Yahoo Finance live-data prototype, with transparent fallback states when the source cannot respond.')

table = doc.add_table(rows=1, cols=3)
table.alignment = WD_TABLE_ALIGNMENT.LEFT
table.style = 'Table Grid'
set_table_widths(table, [2.15, 2.1, 2.25])
headers = ['Area', 'What exists now', 'Next evolution']
for cell, text in zip(table.rows[0].cells, headers):
    shade(cell, 'E8EEF5')
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    p = cell.paragraphs[0]
    r = p.add_run(text)
    set_font(r, 10, DARK_BLUE, bold=True)
for row in [
    ('Market overview', 'NIFTY 50, SENSEX, NIFTY BANK and India VIX', 'Broker-grade streaming quotes'),
    ('Watchlist', 'Yahoo-backed NSE prototype for five stocks', 'Personalized, saved symbols'),
    ('Chart', 'NIFTY 1D, 5D and 1M chart selector', 'Broker-grade streaming chart'),
    ('News and movers', 'Yahoo news prototype and static movers', 'Provider-backed news and market movers'),
    ('Sectoral indices', 'Dashboard panel plus 34-index Markets directory', 'Verified live mapping for all indices'),
]:
    cells = table.add_row().cells
    for cell, text in zip(cells, row):
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        p = cell.paragraphs[0]
        r = p.add_run(text)
        set_font(r, 9.5)

add_heading(doc, 'Project structure')
add_body(doc, 'The app is intentionally small at this stage. That makes it easier to learn and gives us a clean base for the month-long build.')
add_code(doc, 'index.html                 Browser entry point')
add_code(doc, 'package.json               Dependencies and run commands')
add_code(doc, 'src/main.jsx               React components and sample market data')
add_code(doc, 'src/styles.css             Terminal visual design and responsive layout')

add_heading(doc, 'What was completed today')
add_body(doc, 'The website was created as a React and Vite project, then styled as a dark financial terminal. The first dashboard includes a top ticker, market-performance chart, watchlist, top movers, news feed and sectoral-index panel.')
add_body(doc, 'The dashboard was localized for India: NSE and BSE context, INR display, IST market times, NIFTY 50, SENSEX, NIFTY BANK, India VIX, and a watchlist containing RELIANCE, TCS, HDFCBANK, INFY and ICICIBANK.')
add_body(doc, 'The first-page interactions now work. Navigation opens Dashboard, Markets, Portfolio and News workspaces; the chart range switches between 1D, 5D and 1M; Add Widget toggles a Market Pulse card; and the command palette opens from the top-right keyboard-style control.')
add_body(doc, 'The Markets workspace now includes the complete current NSE sectoral-index directory. Price data is displayed only for index symbols with verified Yahoo mappings; remaining entries are deliberately labelled as awaiting a verified feed symbol.')

add_heading(doc, 'How the page works')
add_heading(doc, 'Sample data', level=2)
add_body(doc, 'The arrays named indices and watchlist in src/main.jsx hold the figures shown on the screen. They are placeholders, which is why the page works without an account, API key, or live data connection.')
add_code(doc, "const indices = [['NIFTY 50', '24,586.25', '+0.58%', 'up'], ...];")

add_heading(doc, 'React rendering', level=2)
add_body(doc, 'The App component is the dashboard shell. It places the navigation, ticker, heading, chart, watchlist, news, and movers into one page. Small repeatable pieces such as PanelHeader and News are components, keeping the layout easier to maintain.')
add_code(doc, 'function PanelHeader({ title, action }) { ... }')

add_heading(doc, 'Repeating rows', level=2)
add_body(doc, 'React uses .map() to turn every item in an array into a visible ticker or stock row. When a live API replaces the placeholder arrays, this same rendering pattern can remain unchanged.')
add_code(doc, 'indices.map(([name, price, change, type]) => ( ... ))')

add_heading(doc, 'Visual design', level=2)
add_body(doc, 'styles.css sets the dark background, orange highlight, green/red movement colours, monospace financial figures, panel borders, and the two-column desktop layout. A media query switches the dashboard to one column on smaller screens.')

add_heading(doc, 'Commands')
add_body(doc, 'Run these commands from the project folder in PowerShell. Keep the development server command open while using the site.')
add_code(doc, 'npm.cmd run dev       Start the local website')
add_code(doc, 'npm.cmd run build     Create and verify a production build')

add_heading(doc, 'Live market-data integration')
add_body(doc, 'The dashboard now requests prices from Yahoo Finance when it loads. It refreshes every 60 seconds and uses the following Yahoo symbols: ^NSEI (NIFTY 50), ^BSESN (SENSEX), ^NSEBANK (NIFTY BANK), ^INDIAVIX (India VIX), and .NS symbols for watchlist stocks.')
add_body(doc, 'The page labels its source clearly. A green LIVE DATA indicator means Yahoo returned usable values. An amber DEMO DATA indicator means the request failed and the original sample values remain visible. This avoids presenting fallback figures as live market data.')
add_body(doc, 'Yahoo Finance is suitable for this prototype but should not be treated as a guaranteed production market-data source. During refinement, select a licensed provider or broker API based on your exchange coverage, permissions, and delay requirements.')

add_heading(doc, 'Zerodha integration roadmap')
add_body(doc, 'Zerodha Kite Connect has been selected as the planned broker integration. The next implementation phase is a secure backend rather than browser-only API calls. It will handle the broker login redirect, exchange the returned request token for a session, and keep API secrets and access tokens outside the frontend.')
add_body(doc, 'Before live orders are enabled, the product should include a paper-trading trade ticket, confirmation screen, quantity and margin validation, maximum order-value limits, a kill switch, order-status updates, and an audit trail. Real order placement should be enabled only after those safeguards are tested with the account owner.')

add_heading(doc, 'Known limitations at the end of Day 1')
add_body(doc, 'Yahoo Finance may delay or restrict requests, so the interface visibly identifies whether its feed is live or using demo fallback values. The local development server may need a restart after configuration changes. News and some sectoral indices depend on the availability of a verified Yahoo symbol mapping. The current product must not be used to execute trades.')

add_heading(doc, 'Learning roadmap')
add_body(doc, 'Phase 1: Learn React fundamentals by editing the static watchlist and adding one small panel. Phase 2: Fetch one live quote from a selected Indian-market data provider. Phase 3: Replace the SVG chart with historical data. Phase 4: Add search, saved watchlists, and authentication. Phase 5: Prepare deployment and production-quality data handling.')

add_heading(doc, 'Change log')
add_heading(doc, '03 August 2026 - Yahoo live-data prototype', level=2)
add_body(doc, 'Connected indices, watchlist quotes, and the NIFTY intraday chart to Yahoo Finance. Added a 60-second refresh cycle, last-updated timestamp, and explicit live-versus-demo status. Kept visible fallback values for availability when the source cannot be reached.')
add_heading(doc, '03 August 2026 - Foundation created', level=2)
add_body(doc, 'Created the React/Vite project, the Bloomberg-style terminal dashboard, and the India-focused static data model. Personalized the greeting for Vikrant. Confirmed that the production build succeeds. Established this document as the project learning log.')

doc.save(OUT)
print(OUT)
