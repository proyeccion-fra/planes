/* ===== Avisos pendientes en sistema (IW28 + IW38) ===== */
(function(){
var $=function(id){return document.getElementById(id)};
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function n0(v){return Number(v||0).toLocaleString('es-CL')}
function norm(s){return String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
var COMP=['Material Confirmado','Sin Componentes','Falta Disponibilidad Material','Sin OT','Sin dato estatus OT'];
var COMPCLS={'Material Confirmado':'p-ok','Sin Componentes':'p-bad','Falta Disponibilidad Material':'p-warn','Sin OT':'p-info','Sin dato estatus OT':'p-none'};
var COMPCOL={'Material Confirmado':'var(--mec)','Sin Componentes':'var(--bad)','Falta Disponibilidad Material':'var(--ele)','Sin OT':'var(--ink)','Sin dato estatus OT':'var(--otr)'};
var ESPCOL={'Mecánico':'var(--mec)','Eléctrico':'var(--ele)','Instrumentación':'var(--ins)','Maestranza':'var(--otr)'};
var TRAMOS=['0-30 días','31-90 días','91-180 días','Más de 180 días'];
var TRCOL={'0-30 días':'var(--mec)','31-90 días':'var(--ele)','91-180 días':'var(--accent)','Más de 180 días':'var(--bad)'};
var ABCORD=['E','A','M','B','Sin ABC'];
var PRIORD=['1 · Inmediato','2 · Correctivo','3 · Planificado','P · Parada Planta'];
var DIMS=[['prio','Prioridad',function(r){return r.prioridad},PRIORD],['comp','Componentes',function(r){return r.componentes},COMP],['esp','Especialidad',function(r){return r.especialidad}],['area','Area',function(r){return r.area}],['abc','ABC',function(r){return r.abc||'Sin ABC'},ABCORD],['tramo','Antigüedad',function(r){return r.tramo},TRAMOS]];
var D=null, rows=[], loading=false, err='', F={terms:[]}, dl=null;
DIMS.forEach(function(d){F[d[0]]=new Set()});

function load(){
  if(D||loading)return;loading=true;render();
  fetch('data/avisos.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){
    D=j;rows=j.avisos.map(function(a){var o={};j.campos.forEach(function(k,i){o[k]=a[i]});o._t=norm([o.prioridad,o.aviso,o.descripcion,o.ubicacion,o.denominacion,o.orden,o.texto_breve,o.creado_por,o.equipo,o.estatus_ot,o.area].join(' '));return o});
    (j.prio_def||[]).forEach(function(p){F.prio.add(p)});loading=false;render()
  },function(e){loading=false;err='No se pudieron cargar los avisos ('+e.message+').';render()});
}
function pass(r,skip){
  for(var i=0;i<DIMS.length;i++){var d=DIMS[i];if(d[0]===skip)continue;if(F[d[0]].size&&!F[d[0]].has(d[2](r)))return false}
  if(F.terms.length){var ok=F.terms.some(function(t){return r._t.indexOf(t)>=0});if(!ok)return false}
  return true;
}
function anyFilter(){return F.terms.length||DIMS.some(function(d){return d[0]!=='prio'&&F[d[0]].size})}
function isDefault(){var pd=(D&&D.prio_def)||[];return !anyFilter()&&F.prio.size===pd.length&&pd.every(function(p){return F.prio.has(p)})}
function count(list,fn,order){var m={};list.forEach(function(r){var k=fn(r)||'';m[k]=(m[k]||0)+1});var ks=Object.keys(m).filter(Boolean);
  if(order)ks.sort(function(a,b){var x=order.indexOf(a),y=order.indexOf(b);return(x<0?99:x)-(y<0?99:y)});else ks.sort(function(a,b){return m[b]-m[a]});return ks.map(function(k){return[k,m[k]]})}

function kpi(label,v,sub,cls){return'<div class="panel kpi'+(cls?' '+cls:'')+'"><span class="eyebrow">'+esc(label)+'</span><span class="v">'+v+'</span><span class="s">'+sub+'</span></div>'}
function hbars(title,sub,key,list,fn,colors,order){
  var c=count(list,fn,order),mx=Math.max.apply(null,c.map(function(x){return x[1]}).concat([1]));
  var h='<section class="panel tsec"><h2>'+esc(title)+'</h2><p>'+sub+'</p>';
  if(!c.length)h+='<div class="empty">Sin avisos con estos filtros.</div>';
  else h+='<div class="hb">'+c.map(function(x){var on=!F[key].size||F[key].has(x[0]);
    return'<button type="button" class="lab av-hbl" data-avf="'+key+'" data-v="'+esc(x[0])+'" style="opacity:'+(on?1:.45)+'">'+esc(x[0])+'</button><div class="trk" data-avf="'+key+'" data-v="'+esc(x[0])+'" style="cursor:pointer"><div class="seg" style="width:'+(x[1]/mx*100).toFixed(1)+'%;background:'+(colors&&colors[x[0]]||'var(--accent)')+';opacity:'+(on?1:.3)+'" title="'+esc(x[0])+': '+n0(x[1])+' avisos"></div></div><span class="num">'+n0(x[1])+'</span>'}).join('')+'</div>';
  return h+'</section>';
}
function trend(){
  var t=(D.tendencia||[]).slice().sort(function(a,b){return a.s-b.s});if(!t.length)return'';
  var W=900,H=220,L=44,R=20,T=22,B=26,mx=Math.max.apply(null,t.map(function(x){return x.total}))*1.12,s0=t[0].s,s1=t[t.length-1].s;
  var X=function(s){return L+(s-s0)/((s1-s0)||1)*(W-L-R)},Y=function(v){return H-B-(v/mx)*(H-T-B)};
  var g='',step=Math.pow(10,Math.floor(Math.log10(mx)))/2;if(mx/step>6)step*=2;
  for(var v=0;v<=mx;v+=step)g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="var(--line)"/><text x="'+(L-6)+'" y="'+(Y(v)+4)+'" text-anchor="end" font-size="11" fill="var(--muted)">'+n0(v)+'</text>';
  var pts=t.map(function(x){return X(x.s).toFixed(1)+','+Y(x.total).toFixed(1)}).join(' ');
  var area='M'+X(s0)+','+Y(0)+' L'+pts.split(' ').join(' L')+' L'+X(s1)+','+Y(0)+' Z';
  var dots=t.map(function(x,i){var lab=(i===0||i===t.length-1||x.s%4===0);return'<circle cx="'+X(x.s)+'" cy="'+Y(x.total)+'" r="3.5" fill="var(--accent)"><title>S'+x.s+': '+n0(x.total)+' avisos</title></circle>'+(lab?'<text x="'+X(x.s)+'" y="'+(H-8)+'" text-anchor="middle" font-size="11" fill="var(--muted)">S'+x.s+'</text>':'')}).join('');
  var a=t[0],z=t[t.length-1];
  var ends='<text x="'+X(a.s)+'" y="'+(Y(a.total)-9)+'" font-size="12" font-family="var(--f-mono)" fill="var(--ink)">'+n0(a.total)+'</text><text x="'+X(z.s)+'" y="'+(Y(z.total)-9)+'" text-anchor="end" font-size="12" font-family="var(--f-mono)" fill="var(--ink)">'+n0(z.total)+'</text>';
  return'<section class="panel daily"><div class="head" style="padding:0 0 10px"><div><h2>Evolución semanal del atraso</h2><div class="muted" style="font-size:12px">Total de avisos pendientes en cada hoja semanal S##. Las semanas sin hoja no tienen punto.</div></div></div><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Avisos pendientes por semana">'+g+'<path d="'+area+'" fill="var(--accent-soft)"/><polyline points="'+pts+'" fill="none" stroke="var(--accent)" stroke-width="2.5"/>'+dots+ends+'</svg></section>';
}
function chipsRow(d){
  var c=count(rows,d[2],d[3]);
  return'<div class="frow"><span class="flabel">'+esc(d[1])+'</span><div class="chips">'+c.map(function(x){return'<button type="button" class="chip" data-avf="'+d[0]+'" data-v="'+esc(x[0])+'" aria-pressed="'+F[d[0]].has(x[0])+'">'+esc(x[0])+' <span class="n">'+n0(x[1])+'</span></button>'}).join('')+'</div></div>';
}
function render(){
  var root=$('avBody');if(!root)return;
  if(err){root.innerHTML='<div class="panel empty-state"><p>'+esc(err)+'</p></div>';return}
  if(!D){root.innerHTML='<div class="panel empty">Cargando avisos…</div>';return}
  var list=rows.filter(function(r){return pass(r)}).sort(function(a,b){return b.dias-a.dias});
  var c=function(k){return list.filter(function(r){return r.componentes===k}).length};
  var m90=list.filter(function(r){return r.dias>90}).length,prom=list.length?Math.round(list.reduce(function(s,r){return s+r.dias},0)/list.length):0;
  var delta=list.length-(D.s47||0);
  $('avWeek').textContent=D.semana+' · corte '+D.corte.split('-').reverse().join('-');
  var h='<section class="kpis">'+
    kpi('Avisos pendientes',n0(list.length),!isDefault()?'en la selección':'vs S47 (prioridad 3): <b class="mono" style="color:'+(delta>0?'var(--bad)':'var(--ok)')+'">'+(delta>0?'+':'')+n0(delta)+'</b>')+
    kpi('Nuevos desde S47',n0(list.filter(function(r){return r.origen==='Nuevo desde S47'}).length),'no estaban en la hoja S47')+
    kpi('Más de 90 días',n0(m90),'promedio '+n0(prom)+' días abierto','alert')+
    kpi('Sin componentes',n0(c('Sin Componentes')),'OT con status KKMP','alert')+
    kpi('Material confirmado',n0(c('Material Confirmado')),'MACO: listos para programar')+
    kpi('Sin OT',n0(c('Sin OT')),'aviso sin orden creada')+'</section>';
  h+='<section class="panel filters" aria-label="Filtros de avisos">'+
    '<div class="frow"><span class="flabel">Buscar en avisos</span><form id="avForm" class="termform"><input class="search" id="avQ" type="search" placeholder="Ej.: bomba" autocomplete="off"><button class="btn" type="submit">Agregar</button></form><div class="chips">'+
    F.terms.map(function(t,i){return'<button type="button" class="chip term" data-avterm="'+i+'">'+esc(t)+' <span class="x">×</span></button>'}).join('')+'</div></div>'+
    '<div class="hint muted">Agrega uno o más términos (por ejemplo bomba, bba, 101, JBURG001, inmediato). La prioridad parte marcada en 3 (como la hoja semanal): marca 1, 2 o P para sumarlas. Se muestran los avisos cuya prioridad, número, descripción, texto breve de la orden, ubicación técnica, equipo, orden, creador o estatus contenga cualquiera de ellos, sin importar mayúsculas ni tildes.</div>'+
    DIMS.map(chipsRow).join('')+
    '<div class="tools"><button class="linkbtn" id="avClear" type="button">Quitar filtros</button><button class="btn" id="avDl" type="button"'+(dl?'':' hidden')+'>Descargar Excel de la selección</button></div></section>';
  h+=trend();
  h+='<div class="grid2">'+hbars('Estado de materiales de la OT','Toca una barra para filtrar.','comp',list,function(r){return r.componentes},COMPCOL,COMP)+
     hbars('Antigüedad de los avisos','Días desde "Creado el" hasta el cálculo ('+esc(D.calculado.split('-').reverse().join('-'))+').','tramo',list,function(r){return r.tramo},TRCOL,TRAMOS)+'</div>';
  h+='<div class="grid2">'+hbars('Avisos por especialidad','Según el puesto de trabajo responsable.','esp',list,function(r){return r.especialidad},ESPCOL)+
     hbars('Avisos por área','Tramo de la ubicación técnica (CHCO-FL-XXX).','area',list,function(r){return r.area})+'</div>';
  var show=list.slice(0,1500);
  h+='<section class="panel"><div class="head"><div><h2>Detalle de avisos</h2><div class="muted" style="font-size:12px">Del más antiguo al más nuevo (fecha en rojo: más de 90 días). '+n0(list.length)+' avisos'+(list.length>show.length?', se muestran los primeros '+n0(show.length):'')+'.</div></div></div>'+
    '<div class="dwrap"><table class="d"><thead><tr><th>Prioridad</th><th>Creado el</th><th>Aviso</th><th>Descripción</th><th>Orden</th><th>Texto breve</th><th>ABC</th><th>Creado por</th><th>Area</th><th>Equipo</th><th>Componentes</th><th>Estatus</th><th>Especialidad</th></tr></thead><tbody>'+
    (show.length?show.map(function(r){return'<tr><td style="white-space:nowrap">'+esc(r.prioridad)+'</td><td class="mono" style="white-space:nowrap'+(r.dias>90?';color:var(--bad);font-weight:600':'')+'"'+' title="'+n0(r.dias)+' días">'+esc((r.creado_el||'').split('-').reverse().join('-'))+'</td><td class="mono">'+esc(r.aviso)+'</td><td title="'+esc(r.ubicacion+' · '+(r.denominacion||''))+'">'+esc(r.descripcion)+'</td><td class="mono">'+esc(r.orden||'—')+'</td><td>'+esc(r.texto_breve||'')+'</td><td>'+esc(r.abc||'')+'</td><td class="mono">'+esc(r.creado_por)+'</td><td class="mono">'+esc(r.area)+'</td><td class="mono">'+esc(r.equipo)+'</td><td><span class="pill '+(COMPCLS[r.componentes]||'p-none')+'">'+esc(r.componentes)+'</span></td><td class="mono" style="font-size:11.5px">'+esc(r.estatus_ot||'')+'</td><td>'+esc(r.especialidad)+'</td></tr>'}).join(''):'<tr><td colspan="13" class="empty">Sin avisos con estos filtros.</td></tr>')+
    '</tbody></table></div></section>';
  h+='<div class="muted" style="font-size:12px">Fuente: '+esc(D.fuente)+'. Avisos M1 de todas las prioridades (la evolución semanal y la comparación con S47 son solo prioridad 3), status de usuario APRO o NUEV, creados en '+esc(D.anio)+'. Estado de materiales desde la IW38: MACO material confirmado, KKMP sin componentes, FMAT falta material.</div>';
  root.innerHTML=h;
}
function download(){
  if(!D||!dl)return;
  var list=rows.filter(function(r){return pass(r)}).sort(function(a,b){return b.dias-a.dias});
  var H=['Prioridad','Creado el','Aviso','Descripción','Orden','Texto breve','ABC','Creado por','Area','Equipo','Componentes','Estatus','Especialidad','Ubicación técnica','Denominación','Días abierto','Origen'];
  var data=[H].concat(list.map(function(r){return[r.prioridad,r.creado_el?new Date(r.creado_el+'T12:00:00'):'',r.aviso,r.descripcion,r.orden,r.texto_breve,r.abc,r.creado_por,r.area,r.equipo,r.componentes,r.estatus_ot,r.especialidad,r.ubicacion,r.denominacion,r.dias,r.origen]}));
  var ws=XLSX.utils.aoa_to_sheet(data,{cellDates:true,dateNF:'dd-mm-yyyy'});ws['!cols']=[16,11,11,42,11,40,6,11,7,8,28,30,15,30,34,10,18].map(function(w){return{wch:w}});ws['!autofilter']={ref:'A1:Q'+(list.length+1)};
  var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,D.semana+'.'+D.anio);
  var name='Avisos pendientes '+D.semana+' '+D.anio+'.xlsx';
  dl.save({filename:name,data:new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})])}).then(function(){var t=$('toast');if(t){t.textContent='Excel guardado: '+name;t.hidden=false;setTimeout(function(){t.hidden=true},3200)}},function(){});
}
document.addEventListener('click',function(e){
  var t;if(!$('pageAvisos')||$('pageAvisos').hidden)return;
  if((t=e.target.closest('[data-avf]'))){var k=t.dataset.avf,v=t.dataset.v;if(F[k].has(v))F[k].delete(v);else F[k].add(v);render();return}
  if((t=e.target.closest('[data-avterm]'))){F.terms.splice(+t.dataset.avterm,1);render();return}
  if(e.target.closest('#avClear')){DIMS.forEach(function(d){F[d[0]].clear()});F.terms=[];((D&&D.prio_def)||[]).forEach(function(p){F.prio.add(p)});render();return}
  if(e.target.closest('#avDl')){download();return}
});
document.addEventListener('submit',function(e){
  if(e.target.id!=='avForm')return;e.preventDefault();
  var v=$('avQ').value.split(',').map(function(s){return norm(s.trim())}).filter(Boolean);
  v.forEach(function(x){if(F.terms.indexOf(x)<0)F.terms.push(x)});render();var q=$('avQ');if(q)q.focus();
});
window.Avisos={show:function(){load();render()}};
if(window.claude&&window.claude.use)window.claude.use('downloads').then(function(d){dl=d;if(D)render()},function(){});
})();
