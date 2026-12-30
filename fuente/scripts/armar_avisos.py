import json,re,sys
from datetime import date,datetime
SEM=sys.argv[1] if len(sys.argv)>1 else 'S52'; HOY=date(*map(int,sys.argv[2].split('-'))) if len(sys.argv)>2 else date(2026,12,28)
iw28=json.load(open('/tmp/iw28.json'));iw38=json.load(open('/tmp/iw38.json'))
old=json.load(open('/home/claude/planes/data/avisos.json'));C=old['campos']
om={a[0]:a for a in old['avisos']}
arr={a[0] for a in old['avisos'] if a[C.index('origen')]=='Arrastre desde S47'}
ot={r['Orden']:r for r in iw38}
def fecha(s):
    m,d,y=s.split('/');return date(2000+int(y),int(m),int(d))
PR={'1':'1 · Inmediato','2':'2 · Correctivo','3':'3 · Planificado','P':'P · Parada Planta'}
def esp(p,aviso):
    if aviso in om: return om[aviso][C.index('especialidad')]
    if p.startswith('CGSST'): return 'Maestranza'
    return {'M':'Mecánico','E':'Eléctrico','I':'Instrumentación'}.get(p[-1:],'Sin asignar')
def comp(o,st):
    if not o: return 'Sin OT'
    if not st: return 'Sin dato estatus OT'
    if 'FMAT' in st: return 'Falta Disponibilidad Material'
    if 'MACO' in st: return 'Material Confirmado'
    if 'KKMP' in st: return 'Sin Componentes'
    return 'Sin dato estatus OT'
def tramo(d): return '0-30 días' if d<=30 else '31-90 días' if d<=90 else '91-180 días' if d<=180 else 'Más de 180 días'
out=[];excl=0;exh=0;exi=0
for r in iw28:
    if r['Clase de aviso']!='M1' or r['Status de usuario'] not in ('APRO','NUEV'): continue
    o=r['Orden'].strip();w=ot.get(o) if o else None;st=w['Status de sistema'] if w else ''
    if o and not w: exi+=1;continue  # orden no viene en la IW38: solo datos presentes en ambas (pedido 30-12-2026)
    if re.search(r'\b(NOTI|CTEC|CERR)\b',st): excl+=1;continue
    if (w or {}).get('Texto breve','').lstrip().startswith('#'): exh+=1;continue  # OT de servicios/proyectos (#nn), pedido de Enrique 30-12-2026
    f=fecha(r['Creado el']);d=(HOY-f).days;ut=r['Ubicación técnica'];seg=ut.split('-')
    p=r['Prioridad'].strip()
    origen=('Arrastre desde S47' if r['Aviso'] in arr else 'Nuevo desde S47') if p=='3' else f'Prioridad {p} (fuera de la hoja semanal)'
    out.append([r['Aviso'],ut,r['Denom.ubic.técnica'],f.isoformat(),d,r['Descripción'],o,r['Indicador ABC'],r['Creado por'],esp(r['Pto.tbjo.responsable'],r['Aviso']),
        seg[2] if len(seg)>2 else '',seg[4] if len(seg)==5 else '--',r['Status de usuario'],comp(o,st),st,origen,tramo(d),(w or {}).get('Texto breve',''),PR.get(p,p)])
out.sort(key=lambda a:a[3],reverse=True)
tot3=sum(1 for a in out if a[-1].startswith('3'))
ten=[t for t in old['tendencia'] if t['s']!=int(SEM[1:])]+[{'s':int(SEM[1:]),'total':tot3}]
new=dict(old);new.update(semana=SEM,corte=HOY.isoformat(),calculado=HOY.isoformat(),avisos=out,tendencia=ten)
json.dump(new,open('avisos.json','w'),ensure_ascii=False,separators=(',',':'))
import collections
print('total',len(out),'prio3',tot3,'excluidos por OT cerrada',excl,'excluidos por texto #',exh,'orden no esta en IW38',exi)
for i,f in [(13,'componentes'),(15,'origen'),(16,'tramo'),(9,'esp')]: print(f,collections.Counter(a[i] for a in out).most_common())
cerr={a[0] for a in old['avisos']}-{a[0] for a in out};print('salieron desde S50',len(cerr),'nuevos',len({a[0] for a in out}-set(om)))
