const X=require('xlsx'),C=require('./core.js'),T=require('./torre.js'),fs=require('fs');
const D='/mnt/user-data/uploads/Proyeccion/Proyeccion Enero 2027/IP19 - SEMANA 01 AL 07 2027/';
const sh=f=>{const wb=X.readFile(D+f,{cellDates:true});return X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:''})};
const IPall=C.parseIP19(sh('ip19  semana 01 a la 07 2027.xlsx')),ia=(()=>{const B='/mnt/user-data/uploads/Proyeccion/Proyeccion Enero 2027/';const shB=f=>{const wb=X.readFile(B+f,{cellDates:true});return X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:''})};let a=[];for(const f of ['IP19 - SEMANA 01 AL 07 2027/IA10.xlsx','IP19-SEMANA 01 AL 06 2027/IA10.xlsx','IP19- SEMANA 01 AL 05 2027/IA10 SEMANA 01 AL 05.xlsx','IA10 ENERO 2027.xlsx'])a=a.concat(C.parseIA10(shB(f)));const T52=JSON.parse(fs.readFileSync('/home/claude/t52/t52.json'));const have=new Set(a.map(x=>x.gr+'-'+x.cgh));T52.ops.forEach(o=>{const [g,c]=o[0].split('-');if(!have.has(o[0])&&o[2]){a.push({gr:g,cgh:c,ciclo:o[2]})}});const seen={};return a.filter(x=>{const k=x.gr+'|'+x.cgh+'|'+x.ciclo;if(seen[k])return false;return seen[k]=1})})(),iw=C.parseIW38(sh('IW38.xlsx'));
const torre=JSON.parse(fs.readFileSync('/home/claude/t52/t52.json'));
for(const W of ['2027/01','2027/02','2027/03','2027/04','2027/05','2027/06','2027/07']){console.log('\n===== '+W);
const ip={headers:IPall.headers,idx:IPall.idx,rows:IPall.rows.filter(r=>C.s(r[IPall.idx.sem])===W),prevStatus:null};
const sems=[...new Set(ip.rows.map(r=>C.s(r[ip.idx.sem])))];console.log('semanas',sems,'filas',ip.rows.length,'ia10',ia.length,'iw38',Object.keys(iw).length);
const status={};ip.rows.forEach(r=>{const o=C.s(r[ip.idx.orden]).replace(/^0+(?=\d)/,'');if(o&&o in iw)status[o]=iw[o]});
const st=C.build(ip,ia,status);
let est=0,miss=0,ap=0;st.recs.forEach(r=>{if(!r.orden){const e=T.estimate(torre,r.llave,r.ciclo);if(e){est+=e.hh;if(e.aprox)ap++}else miss++}});
const cnt=g=>st.recs.reduce((m,x)=>(m[g(x)]=(m[g(x)]||0)+1,m),{});
const planes=new Set(st.recs.map(x=>x.plan+'|'+x.toma)).size,hh=Math.round(st.recs.reduce((a,x)=>a+x.hh,0)*10)/10;
const ords=new Set(st.recs.filter(x=>x.orden).map(x=>x.orden));
console.log({planes,ops:st.recs.length,hh,est:Math.round(est),miss,ap,ordenes:ords.size,noIW:[...ords].filter(o=>!(o in iw)).length});
console.log(cnt(x=>x.estMat),cnt(x=>x.esp),cnt(x=>x.fecha),'sin ciclo',st.recs.filter(x=>x.ciclo==='Sin ciclo en IA10').length,'multi',new Set(st.recs.filter(x=>x.ciclosAlt).map(x=>x.llave)).size);
const fm=st.recs.filter(x=>x.estMat==='Falta Disponibilidad Material');console.log('FMAT',[...new Set(fm.map(x=>x.orden+' '+x.txt))]);
const sem=sems[0],id=sem.replace('/','-');
const chunks=[];let cur=[],size=0;ip.rows.forEach(row=>{const l=JSON.stringify(row).length;if(size+l>180000&&cur.length){chunks.push(cur);cur=[];size=0}cur.push(row);size+=l});chunks.push(cur);
const meta={sem,savedAt:new Date().toISOString(),files:{ip19:'ip19  semana 01 a la 07 2027.xlsx',ia10:'IA10.xlsx (+ IA10 de cargas anteriores)',iw38:'IW38.xlsx'},headers:ip.headers,status,ia10:ia,nChunks:chunks.length,planes,ops:st.recs.length,hh};
if(JSON.stringify(meta).length>250000){const used={};st.recs.forEach(r=>used[r.llave]=1);meta.ia10=ia.filter(x=>used[x.gr+'-'+x.cgh])}
fs.writeFileSync(`seed-${id}-meta.json`,JSON.stringify(meta));chunks.forEach((c,i)=>fs.writeFileSync(`seed-${id}-c${i}.json`,JSON.stringify({i,rows:c})));
// por especialidad vs teórica
const A=T.analyze(torre),teo={};A.pto.forEach(r=>teo[r.esp]=(teo[r.esp]||0)+r.hhSem);
st.recs.forEach(r=>{if(!r.orden){const e=T.estimate(torre,r.llave,r.ciclo);r.hhEst=e?e.hh:null}});
const x=T.crossWeek(torre,st.recs);console.log(Object.entries(x.porEsp).map(([k,v])=>k+':'+Math.round(v.real+v.est)+' ('+Math.round(((v.real+v.est)/teo[k]-1)*100)+'%)').join(' | '),JSON.stringify(x.abc));
const byDay={};st.recs.forEach(r=>{const v=r.orden?r.hh:(r.hhEst||0);byDay[r.fecha]=(byDay[r.fecha]||0)+v});console.log(byDay);

}
