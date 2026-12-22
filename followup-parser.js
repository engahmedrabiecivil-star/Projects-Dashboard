/* Reads the U-Section Follow-up PDF in the browser (pdf.js) and returns the same rows as tools/parse_followup.py.
   Cell colour decides the status: green = Delivered, white = Not started, orange/black = N/A; the word WAITING = Waiting. */
(function(){
const NAMES={"1": ["حفر آبار", "الأعمال الإنشائية"], "2": ["تشغيل آبار", "الأعمال الإنشائية"], "3": ["قاع حفر", "الأعمال الإنشائية"], "4": ["معاينة قاع الحفر", "الأعمال الإنشائية"], "5": ["طبقة أولى إحلال (مساحة+مدني)", "الأعمال الإنشائية"], "6": ["طبقة ثانية إحلال (مساحة+مدني)", "الأعمال الإنشائية"], "7": ["PLT على الطبقة الثانية", "الأعمال الإنشائية"], "8": ["طبقة ثالثة إحلال (مساحة+مدني)", "الأعمال الإنشائية"], "9": ["طبقة رابعة إحلال (مساحة+مدني)", "الأعمال الإنشائية"], "10": ["PLT على الطبقة الرابعة", "الأعمال الإنشائية"], "11": ["طبقة خامسة إحلال (مساحة+مدني)", "الأعمال الإنشائية"], "12": ["طبقة سادسة إحلال (مساحة+مدني)", "الأعمال الإنشائية"], "13": ["PLT على الطبقة السادسة", "الأعمال الإنشائية"], "14": ["نجارة البشة العادية 10سم أسفل العزل", "الأعمال الإنشائية"], "15": ["صب البشة العادية 10سم أسفل العزل", "الأعمال الإنشائية"], "16": ["فرد طبقة الجيوتكس أسفل PVC", "الأعمال الإنشائية"], "17": ["طبقة عزل PVC", "الأعمال الإنشائية"], "18": ["طبقة الجيوتكس فوق PVC", "الأعمال الإنشائية"], "19": ["نجارة البشة العادية 10سم لحماية العزل", "الأعمال الإنشائية"], "20": ["صب البشة العادية 10سم لحماية العزل", "الأعمال الإنشائية"], "21": ["تسليم حدادة GFRP بسمك 60سم", "الأعمال الإنشائية"], "22": ["تسليم نجارة GFRP بسمك 60سم", "الأعمال الإنشائية"], "23": ["صب GFRP بسمك 60سم", "الأعمال الإنشائية"], "24": ["فحص واستلام الهونش", "الأعمال الإنشائية"], "25": ["إذن صب خرسانة الهونش", "الأعمال الإنشائية"], "26": ["استلام حدادة الرقة السفلية للحديد", "الأعمال الإنشائية"], "27": ["استلام حدادة الرقة العلوية للحديد", "الأعمال الإنشائية"], "28": ["استلام نجارة اللبشة المسلحة", "الأعمال الإنشائية"], "29": ["إذن صب اللبشة المسلحة", "الأعمال الإنشائية"], "30": ["فحص واستلام حدادة الحائط البحري", "الأعمال الإنشائية"], "31": ["فحص واستلام حدادة الحائط القبلي", "الأعمال الإنشائية"], "32": ["فحص واستلام نجارة الحائط البحري", "الأعمال الإنشائية"], "33": ["فحص واستلام نجارة الحائط القبلي", "الأعمال الإنشائية"], "34": ["إذن صب الحائط البحري", "الأعمال الإنشائية"], "35": ["إذن صب الحائط القبلي", "الأعمال الإنشائية"], "36": ["استلام تجهيز سطح الخرسانة الحائط القبلي", "تجهيز السطح ودهان الإيبوكسي"], "37": ["استلام تجهيز سطح الخرسانة الحائط البحري", "تجهيز السطح ودهان الإيبوكسي"], "38": ["معالجة الزراجين والتعشيش واستلام السطح الحائط القبلي", "تجهيز السطح ودهان الإيبوكسي"], "39": ["معالجة الزراجين والتعشيش واستلام السطح الحائط البحري", "تجهيز السطح ودهان الإيبوكسي"], "40": ["عزل داخلي - طبقة البرايمر الحائط القبلي", "تجهيز السطح ودهان الإيبوكسي"], "41": ["عزل داخلي - طبقة البرايمر الحائط البحري", "تجهيز السطح ودهان الإيبوكسي"], "42": ["عزل داخلي - المعجون الطبقة الأولى الحائط القبلي", "تجهيز السطح ودهان الإيبوكسي"], "43": ["عزل داخلي - المعجون الطبقة الأولى الحائط البحري", "تجهيز السطح ودهان الإيبوكسي"], "44": ["عزل داخلي - المعجون الطبقة الثانية الحائط القبلي", "تجهيز السطح ودهان الإيبوكسي"], "45": ["عزل داخلي - المعجون الطبقة الثانية الحائط البحري", "تجهيز السطح ودهان الإيبوكسي"], "46": ["عزل داخلي - البطانة الأولى الحائط القبلي", "تجهيز السطح ودهان الإيبوكسي"], "47": ["عزل داخلي - البطانة الأولى الحائط البحري", "تجهيز السطح ودهان الإيبوكسي"], "48": ["عزل داخلي - البطانة الثانية الحائط القبلي", "تجهيز السطح ودهان الإيبوكسي"], "49": ["عزل داخلي - البطانة الثانية الحائط البحري", "تجهيز السطح ودهان الإيبوكسي"], "50": ["عزل داخلي - الطبقة النهائية 375 ميكرون الحائط القبلي", "تجهيز السطح ودهان الإيبوكسي"], "51": ["عزل داخلي - الطبقة النهائية 375 ميكرون الحائط البحري", "تجهيز السطح ودهان الإيبوكسي"], "52": ["عزل خارجي (1.25م من أعلى) - البرايمر قبلي", "تجهيز السطح ودهان الإيبوكسي"], "53": ["عزل خارجي (1.25م من أعلى) - البرايمر بحري", "تجهيز السطح ودهان الإيبوكسي"], "54": ["عزل خارجي (1.25م من أعلى) - المعجون الأولى قبلي", "تجهيز السطح ودهان الإيبوكسي"], "55": ["عزل خارجي (1.25م من أعلى) - المعجون الأولى بحري", "تجهيز السطح ودهان الإيبوكسي"], "56": ["عزل خارجي (1.25م من أعلى) - المعجون الثانية قبلي", "تجهيز السطح ودهان الإيبوكسي"], "57": ["عزل خارجي (1.25م من أعلى) - المعجون الثانية بحري", "تجهيز السطح ودهان الإيبوكسي"], "58": ["عزل خارجي (1.25م من أعلى) - البطانة الأولى قبلي", "تجهيز السطح ودهان الإيبوكسي"], "59": ["عزل خارجي (1.25م من أعلى) - البطانة الأولى بحري", "تجهيز السطح ودهان الإيبوكسي"], "60": ["عزل خارجي (1.25م من أعلى) - البطانة الثانية قبلي", "تجهيز السطح ودهان الإيبوكسي"], "61": ["عزل خارجي (1.25م من أعلى) - البطانة الثانية بحري", "تجهيز السطح ودهان الإيبوكسي"], "62": ["عزل خارجي (1.25م من أعلى) - النهائية 600 ميكرون قبلي", "تجهيز السطح ودهان الإيبوكسي"], "63": ["عزل خارجي (1.25م من أعلى) - النهائية 600 ميكرون بحري", "تجهيز السطح ودهان الإيبوكسي"], "64": ["استلام تجهيز سطح الخرسانة أرضيات", "تجهيز السطح ودهان الإيبوكسي"], "65": ["معالجة الزراجين والتعشيش واستلام السطح أرضيات", "تجهيز السطح ودهان الإيبوكسي"], "66": ["عزل داخلي - طبقة البرايمر أرضيات", "تجهيز السطح ودهان الإيبوكسي"], "67": ["عزل داخلي - المعجون الطبقة الأولى أرضيات", "تجهيز السطح ودهان الإيبوكسي"], "68": ["عزل داخلي - المعجون الطبقة الثانية أرضيات", "تجهيز السطح ودهان الإيبوكسي"], "69": ["عزل داخلي - البطانة الأولى أرضيات", "تجهيز السطح ودهان الإيبوكسي"], "70": ["عزل داخلي - البطانة الثانية أرضيات", "تجهيز السطح ودهان الإيبوكسي"], "71": ["عزل داخلي - الطبقة النهائية 375 ميكرون أرضيات", "تجهيز السطح ودهان الإيبوكسي"], "72": ["تجهيز أماكن رقبة الزجاجة (خارجي - قبلي)", "رقبة الزجاجة من الخارج"], "73": ["تنفيذ رقبة الزجاجة (خارجي - قبلي)", "رقبة الزجاجة من الخارج"], "74": ["تجهيز أماكن رقبة الزجاجة (خارجي - بحري)", "رقبة الزجاجة من الخارج"], "75": ["تنفيذ رقبة الزجاجة (خارجي - بحري)", "رقبة الزجاجة من الخارج"], "76": ["تجهيز الفاصل الإنشائي (خارجي - بحري)", "عزل الفواصل الإنشائية"], "77": ["تجهيز الفاصل الإنشائي (خارجي - قبلي)", "عزل الفواصل الإنشائية"], "78": ["تركيب Backing Rod و Sealant (خارجي - بحري)", "عزل الفواصل الإنشائية"], "79": ["تركيب Backing Rod و Sealant (خارجي - قبلي)", "عزل الفواصل الإنشائية"], "80": ["تركيب Joint Band (خارجي - بحري)", "عزل الفواصل الإنشائية"], "81": ["تركيب Joint Band (خارجي - قبلي)", "عزل الفواصل الإنشائية"], "82": ["استلام تجهيز سطح الخرسانة الحائط القبلي ارتفاع 2 متر", "العزل الخارجي والردم"], "83": ["معالجة الزراجين والتعشيش واستلام السطح الحائط القبلي ارتفاع 2 متر", "العزل الخارجي والردم"], "84": ["فرد طبقة الجيوتكس أسفل PVC 300 ميكرون الحائط القبلي", "العزل الخارجي والردم"], "85": ["طبقة عزل PVC الحائط القبلي", "العزل الخارجي والردم"], "86": ["طبقة الجيوتكس فوق PVC الحائط القبلي", "العزل الخارجي والردم"], "87": ["طبقات الردم القبلي", "العزل الخارجي والردم"], "88": ["استلام تجهيز سطح الخرسانة الحائط البحري ارتفاع 2 متر", "العزل الخارجي والردم"], "89": ["معالجة الزراجين والتعشيش واستلام السطح الحائط البحري ارتفاع 2 متر", "العزل الخارجي والردم"], "90": ["فرد طبقة الجيوتكس أسفل PVC 300 ميكرون الحائط البحري", "العزل الخارجي والردم"], "91": ["طبقة عزل PVC الحائط البحري", "العزل الخارجي والردم"], "92": ["طبقة الجيوتكس فوق PVC الحائط البحري", "العزل الخارجي والردم"], "93": ["طبقات الردم البحري", "العزل الخارجي والردم"]};
const SEC=n=>n<=35?'الأعمال الإنشائية':n<=71?'تجهيز السطح ودهان الإيبوكسي':n<=75?'رقبة الزجاجة من الخارج':n<=81?'عزل الفواصل الإنشائية':'العزل الخارجي والردم';
const LENS=[...Array(20).fill(40),30,30,30,30,40,40];const STARTS=[8500];LENS.forEach(L=>STARTS.push(STARTS[STARTS.length-1]+L));
const stn=m=>Math.floor(m/1000)+'+'+String(m%1000).padStart(3,'0');
const near=(c,r,t=40)=>Math.abs(c[0]-r[0])+Math.abs(c[1]-r[1])+Math.abs(c[2]-r[2])<=t;
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const r1=v=>Math.round(v*10)/10;

async function rectsOf(page,H){
  const ops=await page.getOperatorList();const O=pdfjsLib.OPS;let ctm=[1,0,0,1,0,0];const st=[];const out=[];
  for(let i=0;i<ops.fnArray.length;i++){const fn=ops.fnArray[i],a=ops.argsArray[i];
    if(fn===O.save)st.push(ctm.slice());else if(fn===O.restore)ctm=st.pop()||[1,0,0,1,0,0];else if(fn===O.transform)ctm=mul(ctm,a);
    else if(fn===O.constructPath){const sub=a[0],co=a[1];let k=0;for(const op of sub){
        if(op===O.rectangle){const [x,y,w,h]=co.slice(k,k+4);k+=4;
          const p=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([px,py])=>[ctm[0]*px+ctm[2]*py+ctm[4],ctm[1]*px+ctm[3]*py+ctm[5]]);
          const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
          out.push({x0,top:H-y1,w:x1-x0,h:y1-y0});}
        else if(op===O.moveTo||op===O.lineTo)k+=2;else if(op===O.curveTo)k+=6;else if(op===O.curveTo2||op===O.curveTo3)k+=4;}}}
  return out;}

function buildRows(raw,report,file){const rows=[];Object.keys(raw).map(Number).sort((a,b)=>a-b).forEach(n=>{raw[n].forEach((c,b)=>{const t=c.t,rgb=c.rgb;
      const irs=[...new Set([...t.matchAll(/US-\s*(\d+)/g)].map(m=>'IR-'+m[1]))];let s;
      const tagged=[...t.matchAll(/US-\s*\d+\s*(CLOSED|WAITING)?/g)].map(m=>m[1]);const someClosed=tagged.some(x=>x!=='WAITING')&&near(rgb,[146,208,80]);
      if(t.includes('WAITING')&&!someClosed)s='Waiting';else if(t.includes('N/A')||near(rgb,[244,177,131])||near(rgb,[0,0,0])||near(rgb,[64,64,64]))s='N/A';
      else if(near(rgb,[146,208,80]))s='Delivered';else if(near(rgb,[255,255,0]))s='Waiting';else s='Not started';
      const joint=n>=76&&n<=81;const loc=joint?(b<25?`فاصل ${b+1}/${b+2}`:'فاصل 26/أبناء سيناء'):`Block ${b+1}`;const nm=NAMES[n];
      rows.push({act:n,activity:nm?nm[0]:'نشاط '+n,section:nm?nm[1]:SEC(n),block:b+1,location:loc,station:stn(STARTS[b])+' – '+stn(STARTS[b+1]),length_m:LENS[b],status:s,irs:irs.join(' · '),note:t.includes('not in log')?'CLOSED (IR No. not in log)':''});});});
  if(!rows.length)throw new Error('No activity rows found – is this the U-Section Follow-up?');
  return {report_date:report,generated_at:new Date().toISOString(),source:file.name,rows};}

/* Excel follow-up: every sheet with a "Block no" header; rows with a number in A and an activity in B.
   Numbering that restarts on a later sheet continues after the previous one; out-of-sequence rows are skipped. */
async function parseXlsx(file,onStep){
  if(!window.ExcelJS)throw new Error('Excel reader did not load – check your internet connection');
  const wb=new ExcelJS.Workbook();await wb.xlsx.load(await file.arrayBuffer());const raw={};const dates=[];let last=0;
  const txt=v=>{if(v==null)return'';if(typeof v==='object'){if(v.richText)return v.richText.map(x=>x.text).join('');if(v.text)return String(v.text);if(v.result!=null)return String(v.result);return'';}return String(v);};
  wb.worksheets.forEach((ws,si)=>{onStep&&onStep(si+1,wb.worksheets.length);dates.push(...(txt(ws.getCell(1,1).value).match(/\d{1,2}\/\d{1,2}\/\d{4}/g)||[]));
    let hasBlock=false;for(let r=1;r<=12&&!hasBlock;r++)for(let c=1;c<=28;c++)if(/Block no/.test(txt(ws.getCell(r,c).value))){hasBlock=true;break;}
    if(!hasBlock)return;let offset=null,prev=null;
    for(let r=1;r<=ws.rowCount;r++){const a=ws.getCell(r,1).value,b=txt(ws.getCell(r,2).value);if(typeof a!=='number'||!b.trim())continue;
      if(offset===null)offset=a<=last?last:0;const n=a+offset;if(prev!==null&&n!==prev+1)continue;prev=n;last=Math.max(last,n);const cells=[];
      for(let c=3;c<=28;c++){const cl=ws.getCell(r,c);const f=cl.fill;let rgb=[255,255,255];
        if(f&&f.type==='pattern'&&f.pattern&&f.pattern!=='none'&&f.fgColor){const fg=f.fgColor;
          if(fg.argb&&fg.argb!=='00000000'){const h=fg.argb.slice(-6);rgb=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));}else if(fg.theme===1)rgb=[0,0,0];}
        cells.push({t:txt(cl.value).replace(/\n/g,' '),rgb});}
      raw[n]=cells;}});
  return buildRows(raw,dates.length?dates[dates.length-1]:null,file);}

async function parseFollowUp(file,onStep){
  if(/\.xls[xm]$/i.test(file.name))return parseXlsx(file,onStep);
  const buf=await file.arrayBuffer();const pdf=await pdfjsLib.getDocument({data:buf}).promise;const raw={};let report=null;const S=2;
  for(let p=1;p<=pdf.numPages;p++){onStep&&onStep(p,pdf.numPages);const page=await pdf.getPage(p);const vp=page.getViewport({scale:1});const H=vp.height;
    const tc=await page.getTextContent();
    const items=tc.items.filter(t=>t.str&&t.str.trim()).map(t=>{const x0=t.transform[4],h=t.height||Math.abs(t.transform[3]);const bot=H-t.transform[5];return{s:t.str,x0,x1:x0+t.width,top:bot-h,bot};});
    const all=items.map(t=>t.s).join(' ');const m=all.match(/IR Status\s*\S?\s*\(?(\d{1,2}\/\d{1,2}\/\d{4})/);if(m&&!report)report=m[1];
    const R=await rectsOf(page,H);
    const xs=[...new Set(R.filter(r=>r.w<2).map(r=>r1(r.x0)))].sort((a,b)=>a-b);
    const ys=[...new Set(R.filter(r=>r.h<2).map(r=>r1(r.top)))].sort((a,b)=>a-b);
    const blocks=items.filter(t=>/^Block/.test(t.s.trim()));if(!blocks.length)throw new Error('page '+p+': no "Block" header found');
    const bx=Math.min(...blocks.map(t=>t.x0));const cx=xs.filter(x=>x>=bx-15).slice(0,27);
    if(cx.length!==27)throw new Error('page '+p+': expected 27 column lines, found '+cx.length);
    const cv=document.createElement('canvas');cv.width=Math.ceil(vp.width*S);cv.height=Math.ceil(H*S);const ctx=cv.getContext('2d',{willReadFrequently:true});
    ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);await page.render({canvasContext:ctx,viewport:page.getViewport({scale:S})}).promise;
    const nums=items.filter(t=>/^\d{1,2}$/.test(t.s.trim())&&t.x0>=xs[0]-1&&t.x1<=xs[1]+1);
    for(const w of nums){const n=+w.s.trim();if(raw[n])continue;const mid=(w.top+w.bot)/2;
      const top=Math.max(...ys.filter(y=>y<=mid)),bot=Math.min(...ys.filter(y=>y>mid));const cells=[];
      for(let c=0;c<26;c++){const inC=items.filter(t=>{const xm=(t.x0+t.x1)/2,ym=(t.top+t.bot)/2;return xm>=cx[c]&&xm<cx[c+1]&&ym>=top&&ym<bot;}).sort((a,b)=>a.top-b.top||a.x0-b.x0);
        const d=ctx.getImageData(Math.floor((cx[c]+2.5)*S),Math.floor((top+2.5)*S),1,1).data;cells.push({t:inC.map(t=>t.s).join(' '),rgb:[d[0],d[1],d[2]]});}
      raw[n]=cells;}}
  return buildRows(raw,report,file);}
window.parseFollowUp=parseFollowUp;
})();
