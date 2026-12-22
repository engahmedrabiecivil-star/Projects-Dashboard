#!/usr/bin/env python3
"""Reads the U-Section Follow-up PDF (IR status per activity x Block 1-26) and writes data.json for the dashboard.
Usage: python3 parse_followup.py follow-up.(pdf|xlsx) output.json [IR_Log.xlsx]
Cell colour decides the status: green = Delivered, white = Not started, orange/black = N/A; the word WAITING = Waiting."""
import json, re, sys, subprocess, tempfile, os, datetime
import pdfplumber
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
DPI = 144; S = DPI/72

N={}
base35="""حفر آبار
تشغيل آبار
قاع حفر
معاينة قاع الحفر
طبقة أولى إحلال (مساحة+مدني)
طبقة ثانية إحلال (مساحة+مدني)
PLT على الطبقة الثانية
طبقة ثالثة إحلال (مساحة+مدني)
طبقة رابعة إحلال (مساحة+مدني)
PLT على الطبقة الرابعة
طبقة خامسة إحلال (مساحة+مدني)
طبقة سادسة إحلال (مساحة+مدني)
PLT على الطبقة السادسة
نجارة البشة العادية 10سم أسفل العزل
صب البشة العادية 10سم أسفل العزل
فرد طبقة الجيوتكس أسفل PVC
طبقة عزل PVC
طبقة الجيوتكس فوق PVC
نجارة البشة العادية 10سم لحماية العزل
صب البشة العادية 10سم لحماية العزل
تسليم حدادة GFRP بسمك 60سم
تسليم نجارة GFRP بسمك 60سم
صب GFRP بسمك 60سم
فحص واستلام الهونش
إذن صب خرسانة الهونش
استلام حدادة الرقة السفلية للحديد
استلام حدادة الرقة العلوية للحديد
استلام نجارة اللبشة المسلحة
إذن صب اللبشة المسلحة
فحص واستلام حدادة الحائط البحري
فحص واستلام حدادة الحائط القبلي
فحص واستلام نجارة الحائط البحري
فحص واستلام نجارة الحائط القبلي
إذن صب الحائط البحري
إذن صب الحائط القبلي""".split('\n')
for i,s in enumerate(base35): N[i+1]=s
pairs=[(36,'استلام تجهيز سطح الخرسانة'),(38,'معالجة الزراجين والتعشيش واستلام السطح'),(40,'عزل داخلي - طبقة البرايمر'),(42,'عزل داخلي - المعجون الطبقة الأولى'),(44,'عزل داخلي - المعجون الطبقة الثانية'),(46,'عزل داخلي - البطانة الأولى'),(48,'عزل داخلي - البطانة الثانية'),(50,'عزل داخلي - الطبقة النهائية 375 ميكرون')]
for n,s in pairs: N[n]=s+' الحائط القبلي'; N[n+1]=s+' الحائط البحري'
ext=['البرايمر','المعجون الأولى','المعجون الثانية','البطانة الأولى','البطانة الثانية','النهائية 600 ميكرون']
for k,s in enumerate(ext): N[52+2*k]=f'عزل خارجي (1.25م من أعلى) - {s} قبلي'; N[53+2*k]=f'عزل خارجي (1.25م من أعلى) - {s} بحري'
fl=['استلام تجهيز سطح الخرسانة','معالجة الزراجين والتعشيش واستلام السطح','عزل داخلي - طبقة البرايمر','عزل داخلي - المعجون الطبقة الأولى','عزل داخلي - المعجون الطبقة الثانية','عزل داخلي - البطانة الأولى','عزل داخلي - البطانة الثانية','عزل داخلي - الطبقة النهائية 375 ميكرون']
for k,s in enumerate(fl): N[64+k]=s+' أرضيات'
N.update({72:'تجهيز أماكن رقبة الزجاجة (خارجي - قبلي)',73:'تنفيذ رقبة الزجاجة (خارجي - قبلي)',74:'تجهيز أماكن رقبة الزجاجة (خارجي - بحري)',75:'تنفيذ رقبة الزجاجة (خارجي - بحري)',76:'تجهيز الفاصل الإنشائي (خارجي - بحري)',77:'تجهيز الفاصل الإنشائي (خارجي - قبلي)',78:'تركيب Backing Rod و Sealant (خارجي - بحري)',79:'تركيب Backing Rod و Sealant (خارجي - قبلي)',80:'تركيب Joint Band (خارجي - بحري)',81:'تركيب Joint Band (خارجي - قبلي)'})
for side,st in (('القبلي',82),('البحري',88)):
    N[st]=f'استلام تجهيز سطح الخرسانة الحائط {side} ارتفاع 2 متر'
    N[st+1]=f'معالجة الزراجين والتعشيش واستلام السطح الحائط {side} ارتفاع 2 متر'
    N[st+2]=f'فرد طبقة الجيوتكس أسفل PVC 300 ميكرون الحائط {side}'
    N[st+3]=f'طبقة عزل PVC الحائط {side}'
    N[st+4]=f'طبقة الجيوتكس فوق PVC الحائط {side}'
    N[st+5]=f'طبقات الردم {side}'

def sec(n):
    if n<=35: return 'الأعمال الإنشائية'
    if n<=71: return 'تجهيز السطح ودهان الإيبوكسي'
    if n<=75: return 'رقبة الزجاجة من الخارج'
    if n<=81: return 'عزل الفواصل الإنشائية'
    return 'العزل الخارجي والردم'

lens=[40]*20+[30]*4+[40]*2
starts=[8500]
for L in lens: starts.append(starts[-1]+L)
stn=lambda m: f'{m//1000}+{m%1000:03d}'

def near(c, ref, tol=40): return sum(abs(a-b) for a,b in zip(c,ref)) <= tol

def from_xlsx(path):
    """Read the Follow-up workbook: every sheet with a 'Block no' header; rows with a number in A and an activity in B.
    Numbering that restarts on a later sheet continues after the previous sheet; out-of-sequence rows are skipped."""
    import openpyxl
    wb = openpyxl.load_workbook(path)
    out = {}; dates = []; last = 0
    for ws in wb.worksheets:
        t1 = str(ws['A1'].value or '')
        dates += re.findall(r'\d{1,2}/\d{1,2}/\d{4}', t1)
        if not any('Block no' in str(c.value or '') for row in ws.iter_rows(max_row=12) for c in row): continue
        offset = None; prev = None
        for r in range(1, ws.max_row+1):
            a, b = ws.cell(r,1).value, ws.cell(r,2).value
            if not isinstance(a, (int, float)) or not b: continue
            a = int(a)
            if offset is None: offset = last if a <= last else 0
            n = a + offset
            if prev is not None and n != prev + 1: continue
            prev = n; last = max(last, n)
            cells = []
            for c in range(3, 29):
                cl = ws.cell(r, c); v = str(cl.value or '').replace('\n', ' ')
                fg = cl.fill.fgColor if cl.fill and cl.fill.patternType else None
                if fg is None: rgb = (255,255,255)
                elif fg.type == 'rgb' and isinstance(fg.rgb, str) and fg.rgb not in ('00000000',):
                    h = fg.rgb[-6:]; rgb = tuple(int(h[i:i+2],16) for i in (0,2,4))
                elif fg.type == 'theme' and fg.theme == 1: rgb = (0,0,0)
                else: rgb = (255,255,255)
                cells.append((v, rgb))
            out[n] = cells
    return out, (dates[-1] if dates else None)

if src.lower().endswith(('.xlsx', '.xlsm')):
    raw, report_date = from_xlsx(src)
else:
    raw, report_date = None, None

tmp = tempfile.mkdtemp()
if raw is None:
    raw = {}
    subprocess.run(['pdftoppm','-r',str(DPI),'-png',src,os.path.join(tmp,'p')], check=True)
    pngs = sorted(f for f in os.listdir(tmp) if f.endswith('.png'))

    with pdfplumber.open(src) as pdf:
        for pi, pg in enumerate(pdf.pages):
            txt = pg.extract_text() or ''
            m = re.search(r'IR Status\s*\S?\s*\(?(\d{1,2}/\d{1,2}/\d{4})', txt)
            if m and not report_date: report_date = m.group(1)
            im = Image.open(os.path.join(tmp, pngs[pi])).convert('RGB')
            xs = sorted(set(round(r['x0'],1) for r in pg.rects if r['width']<2))
            ys = sorted(set(round(r['top'],1) for r in pg.rects if r['height']<2))
            ws = pg.extract_words()
            bx = min(w['x0'] for w in ws if w['text']=='Block')
            cx = [x for x in xs if x >= bx-15][:27]
            if len(cx) != 27: sys.exit(f'page {pi+1}: expected 27 column lines, found {len(cx)}')
            nums = [w for w in ws if re.fullmatch(r'\d{1,2}', w['text']) and xs[0]-1 <= w['x0'] and w['x1'] <= xs[1]+1]  # the row-number column only
            for w in nums:
                n = int(w['text']); mid = (w['top']+w['bottom'])/2
                top = max(y for y in ys if y <= mid); bot = min(y for y in ys if y > mid)
                cells = []
                for c in range(26):
                    t = (pg.crop((cx[c],top,cx[c+1],bot)).extract_text() or '').replace('\n',' ')
                    px = im.getpixel((int((cx[c]+2.5)*S), int((top+2.5)*S)))
                    cells.append((t, px))
                raw.setdefault(n, cells)


rows = []; counts = {}
for n in sorted(raw):
    for b,(t,rgb) in enumerate(raw[n]):
        irs = list(dict.fromkeys('IR-'+x for x in re.findall(r'US-\s*(\d+)', t)))
        tagged = re.findall(r'US-\s*\d+\s*(CLOSED|WAITING)?', t)
        some_closed = any(x != 'WAITING' for x in tagged) and near(rgb,(146,208,80))
        if 'WAITING' in t and not some_closed: s = 'Waiting'
        elif 'N/A' in t or near(rgb,(244,177,131)) or near(rgb,(0,0,0)) or near(rgb,(64,64,64)): s = 'N/A'
        elif near(rgb,(146,208,80)): s = 'Delivered'
        elif near(rgb,(255,255,0)): s = 'Waiting'
        else: s = 'Not started'
        joint = 76 <= n <= 81
        loc = (f'فاصل {b+1}/{b+2}' if b < 25 else 'فاصل 26/أبناء سيناء') if joint else f'Block {b+1}'
        rows.append({'act':n,'activity':N.get(n, f'نشاط {n}'),'section':sec(n),'block':b+1,'location':loc,
                     'station':f'{stn(starts[b])} – {stn(starts[b+1])}','length_m':lens[b],'status':s,
                     'irs':' · '.join(irs),'note':'CLOSED (IR No. not in log)' if 'not in log' in t else ''})
        counts[s] = counts.get(s,0)+1

ir_log = None
if len(sys.argv) > 3 and os.path.exists(sys.argv[3]):
    import openpyxl
    lw = openpyxl.load_workbook(sys.argv[3], data_only=True)['Mailing']
    nums = {}; entries = 0; last_date = None
    for r in range(2, lw.max_row+1):
        v = lw.cell(r,1).value
        if not v: continue
        m = re.search(r'US-\s*(\d+)', str(v))
        if not m: continue
        st = str(lw.cell(r,15).value or '').strip().upper()
        if not st: continue                     # numbers reserved with no description/status
        entries += 1
        n = int(m.group(1)); s = nums.setdefault(n, set()); s.add(st)
        d = lw.cell(r,12).value
        if hasattr(d, 'strftime') and (last_date is None or d > last_date): last_date = d
    waiting = sum(1 for s in nums.values() if 'WAITING' in s)
    ir_log = {'irs': len(nums), 'entries': entries, 'closed': len(nums) - waiting, 'waiting': waiting,
              'last_submitted': last_date.strftime('%d/%m/%Y') if last_date else None, 'source': os.path.basename(sys.argv[3])}
out = {'report_date': report_date, 'generated_at': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
       'source': os.path.basename(src), 'ir_log': ir_log, 'rows': rows}
json.dump(out, open(dst,'w'), ensure_ascii=False, separators=(',',':'))
print(report_date, len(rows), counts)
