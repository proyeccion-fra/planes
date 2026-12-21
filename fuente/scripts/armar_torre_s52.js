const X=require('/home/claude/proy/node_modules/xlsx'),fs=require('fs');
const TX=require('/home/claude/proy/torretx_built.js'),T=require('/home/claude/proy/torre.js');
const A='/mnt/user-data/uploads/Proyeccion/Torre s52/';
const files=['IH06 S52.xlsx','IP16 S52.xlsx','IP18 S52.xlsx','IA10 S52.xlsx','IW38 COMPLETA 52.xlsx','IW38 S52.xlsx','MAF S52.xlsx'];
const inp={};
for(const f of files){const wb=X.readFile(A+f,{cellDates:true});for(const sn of wb.SheetNames){const a=X.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true,defval:''});const r=TX.detect(a);console.log(f,sn,a.length,'->',r);if(r&&!inp[r]){inp[r]=a;break}else if(r==='iw38'&&inp.iw38){const ks=new Set(inp.iw38.map(x=>JSON.stringify(x)));if(JSON.stringify(inp.iw38[0])===JSON.stringify(a[0])){a.slice(1).forEach(x=>{const k=JSON.stringify(x);if(!ks.has(k)){ks.add(k);inp.iw38.push(x)}});console.log('IW38 unida',inp.iw38.length)}else console.log('IW38 encabezado distinto');break}}}
const r=TX.build(inp,['Torre 2026S52']);console.log('sem',r.sem,r.fileName,r.stats);
const wb=X.utils.book_new();TX.ORDER.forEach(n=>X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(r.sheets[n],{cellDates:true}),n));
X.writeFile(wb,'big.xlsx',{compression:true});
const t=T.build(TX.ORDER.map(n=>({name:n,aoa:r.sheets[n]})),'Torre de control 2026S52 FRA.xlsx');const An=T.analyze(t);
const t46=require('/home/claude/t49/t49.json');const A46=T.analyze(t46);
const k=o=>({planes:o.kpi.planesAbiertos,pos:o.kpi.posActivas,hhSem:Math.round(o.kpi.hhSem)});console.log('S52',k(An),'S49',k(A46));
const pe=a=>{const m={};a.pto.forEach(x=>m[x.esp]=(m[x.esp]||0)+x.hhSem);Object.keys(m).forEach(x=>m[x]=Math.round(m[x]));return m};console.log('esp S52',pe(An),'S49',pe(A46));
fs.writeFileSync('t52.json',JSON.stringify({sem:t.sem,file:t.file,ut:t.ut,pos:t.pos,planes:t.planes,ops:t.ops,hojas:t.hojas,ots:t.ots}));
const P=T.P;const m=x=>{const o={};x.pos.forEach(p=>o[p[P.plan]+'|'+p[P.ut]+'|'+p[P.key]]=p);return o};const a=m(t),b=m(t46);
const ch=[];Object.keys(a).forEach(k=>{if(!b[k])ch.push(['nueva',a[k]]);else if(a[k][P.st]!==b[k][P.st])ch.push(['estado '+b[k][P.st]+' → '+a[k][P.st],a[k]])});Object.keys(b).forEach(k=>{if(!a[k])ch.push(['ya no está',b[k]])});
const g={};ch.forEach(([ty,p])=>{const kk=ty+' | '+p[P.plan]+' | '+p[P.txt]+' | '+p[P.st];g[kk]=(g[kk]||0)+1});Object.entries(g).sort().forEach(([k,v])=>console.log(v,'pos |',k));
fs.writeFileSync('cambios.json',JSON.stringify(ch.map(([ty,p])=>({ty,plan:p[P.plan],txt:p[P.txt],ptxt:p[P.ptxt],ctx:p[P.ctx],st:p[P.st],ut:p[P.ut],den:p[P.den],key:p[P.key],pto:p[P.pto]}))));
const ots=new Set(t.ots.map(o=>String(o[0]).replace(/^0+/,'')));const u=t.pos.filter(p=>p[P.st]==='ABIE').map(p=>String(p[P.ult]||'').replace(/^0+/,'')).filter(Boolean);console.log('activas con última orden',u.length,'sin IW38',u.filter(x=>!ots.has(x)).length);
