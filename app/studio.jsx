'use client';
import {useState,useRef} from 'react';
import {Layers3, LogOut, ArrowRight, BookOpen, LibraryBig, History, Upload, Check, X, ArrowLeft, ChartNoAxesColumnIncreasing, LockKeyhole, RotateCcw} from 'lucide-react';
import Atlas from './atlas';

const letter=i=>String.fromCharCode(65+i);
const pct=(n,d)=>d?Math.round(100*n/d):0;
const day=s=>new Intl.DateTimeFormat('es-EC',{year:'numeric',month:'short',day:'numeric'}).format(new Date(s.replace(' ','T')+'Z'));
async function api(action,body={}) {
  const res=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(res.status===401 && action!=='login') {location.assign('/');throw Error('Sesión vencida.');}
  const data=await res.json();
  if(!res.ok) throw Error(data.error || 'No se pudo completar la acción.');
  return data;
}
function Brand(){return <span className="brand"><Layers3 aria-hidden="true"/>EducaSist</span>;}
function Cover({login=false}){return <section className="cover"><div><span className="edition"><BookOpen size={17}/> Fin de carrera</span><h1>{login?'Cuaderno de práctica':'Tu mesa de estudio'}</h1><p>{login?'Practica con tu banco de preguntas y vuelve sobre lo que necesitas reforzar.':'Prepara una ronda, revisa tus respuestas y retoma donde te quedaste.'}</p></div><Atlas/></section>;}

export default function Studio({user,initial}) {
  const [data,setData]=useState(initial),[tab,setTab]=useState('Panel'),[round,setRound]=useState(null),[index,setIndex]=useState(0);
  const [bank,setBank]=useState(initial?.banks[0]?.id || 0),[count,setCount]=useState(Math.min(70,initial?.banks[0]?.quantity || 70));
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[selected,setSelected]=useState(null);
  const lock=useRef(false),requestId=useRef(null);
  const activeBank=data?.banks.find(b=>b.id===bank);
  async function run(fn) {
    if(lock.current)return;
    lock.current=true;setBusy(true);setError('');setNotice('');
    try {await fn();} catch(e){setError(e.message || 'No hay conexión. Vuelve a intentarlo.');}
    finally{lock.current=false;setBusy(false);}
  }
  function pick(b){setBank(b.id);setCount(Math.min(70,b.quantity));requestId.current=null;}
  async function openRound(id) {
    const r=await api('round',{id});setRound(r);setIndex(Math.max(0,r.items.findIndex(i=>i.chosen===null)));setSelected(null);window.scrollTo(0,0);
  }
  async function navigate(next){if(round)setData(await api('dashboard'));setRound(null);setTab(next);window.scrollTo(0,0);}
  function flip(n){setIndex(n);setSelected(null);setNotice('');setError('');window.scrollTo(0,0);}
  const alert=error?<p role="alert" className="warning">{error}</p>:notice?<p role="status" className="success">{notice}</p>:null;
  if(!user)return <><header><div className="bar"><Brand/><span className="muted">Área de estudio</span></div></header><main className="entry"><Cover login/><section className="login"><LockKeyhole size={23}/><h2>Iniciar sesión</h2><p className="muted">Accede a tus bancos y rondas guardadas.</p><form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);run(async()=>{await api('login',{name:f.get('name'),password:f.get('password')});location.replace('/');});}}><label>Usuario<input name="name" autoComplete="username" required/></label><label>Contraseña<input type="password" name="password" autoComplete="current-password" required/></label>{alert}<button disabled={busy}>Entrar <ArrowRight size={18}/></button></form></section></main></>;
  const totals=data.rounds.reduce((t,r)=>({answered:t.answered+Number(r.answered),correct:t.correct+Number(r.correct),finished:t.finished+Number(!!r.finished_at)}),{answered:0,correct:0,finished:0});
  const list=(rs)=>rs.length?<ul className="listing">{rs.map(r=><li key={r.id}><div><strong>{r.title}</strong><small>Ronda {r.id} · {day(r.started_at)} · {r.answered}/{r.total} respondidas</small></div><button className="secondary" disabled={busy} onClick={()=>run(()=>openRound(r.id))}>{r.finished_at?`${pct(r.correct,r.total)} % · Revisar`:'Retomar'}<ArrowRight size={15}/></button></li>)}</ul>:<p className="muted">Aquí aparecerán tus rondas cuando comiences a practicar.</p>;
  const q=round?.items[index];
  return <><header><div className="bar"><Brand/><div className="account"><span>{user.username}</span><button className="icon" title="Cerrar sesión" aria-label="Cerrar sesión" disabled={busy} onClick={()=>run(async()=>{await api('logout');location.replace('/');})}><LogOut size={19}/></button></div></div></header>
    <nav aria-label="Secciones"><div>{[['Panel',ChartNoAxesColumnIncreasing],['Bancos',LibraryBig],['Historial',History]].map(([name,Icon])=><button key={name} disabled={busy} aria-current={!round&&tab===name?'page':undefined} onClick={()=>run(()=>navigate(name))}><Icon size={17}/>{name}</button>)}</div></nav>
    <main>{alert}
    {round?<section className="reader">
      <button className="plain" disabled={busy} onClick={()=>run(()=>navigate('Panel'))}><ArrowLeft size={17}/> Volver al panel</button>
      <p className="muted">{round.title} · Ronda {round.id}</p>
      {round.finished_at&&<div className="summary"><Check/> Ronda completada: {round.items.filter(i=>i.answer===i.chosen).length} aciertos de {round.items.length}.</div>}
      <div className="between"><h2>Pregunta {index+1} <small>de {round.items.length}</small></h2><BookOpen/></div>
      <progress aria-label="Preguntas contestadas" value={round.items.filter(i=>i.chosen!==null).length} max={round.items.length}/>
      <p className="stem">{q.stem}</p>
      <div className="options" role="group" aria-label="Opciones">{q.choices.map((v,i)=><button key={i} aria-pressed={(q.chosen??selected)===i} disabled={busy||q.chosen!==null} className={'option '+(q.chosen!==null?(i===q.answer?'right':i===q.chosen?'wrong':''):selected===i?'selected':'')} onClick={()=>setSelected(i)}><b>{letter(i)}</b><span>{v}</span>{q.chosen!==null&&(i===q.answer?<Check/>:i===q.chosen?<X/>:null)}</button>)}</div>
      {q.chosen===null?<button disabled={selected===null||busy} onClick={()=>run(async()=>{setRound(await api('answer',{id:round.id,position:q.position,choice:selected}));})}>Comprobar respuesta <Check size={18}/></button>:<div className="feedback" aria-live="polite"><h3>{q.chosen===q.answer?'Respuesta correcta':`La respuesta correcta es ${letter(q.answer)}`}</h3><p>{q.reason || 'El TXT incluye la clave, pero no una justificación para esta pregunta.'}</p>{!q.reason&&user.role==='admin'&&<form key={q.position} onSubmit={e=>{e.preventDefault();const reason=new FormData(e.currentTarget).get('reason');run(async()=>setRound(await api('reason',{id:round.id,position:q.position,reason})));}}><label>Añadir justificación<textarea name="reason" maxLength={4000} required/></label><button disabled={busy} className="secondary">Guardar explicación</button></form>}</div>}
      <div className="between pager"><button className="secondary" disabled={!index||busy} onClick={()=>flip(index-1)}><ArrowLeft size={17}/>Anterior</button>{index+1<round.items.length?<button disabled={busy||q.chosen===null} onClick={()=>flip(index+1)}>Siguiente <ArrowRight size={17}/></button>:q.chosen!==null&&<button disabled={busy} onClick={()=>run(()=>navigate('Historial'))}>Ver historial</button>}</div>
    </section>:tab==='Panel'?<>
      <Cover/><div className="workspace"><section className="sheet"><h2>Nueva ronda</h2><form onSubmit={e=>{e.preventDefault();run(async()=>{requestId.current??=crypto.randomUUID();const {id}=await api('start',{bank,count:Number(count),requestId:requestId.current});await openRound(id);requestId.current=null;});}}><label>Banco de preguntas<select value={bank} disabled={!data.banks.length} onChange={e=>pick(data.banks.find(b=>b.id===Number(e.target.value)))}>{!data.banks.length&&<option value={0}>Sube tu primer TXT</option>}{data.banks.map(b=><option key={b.id} value={b.id}>{b.title}</option>)}</select></label><label>Preguntas por ronda<input type="number" min={1} max={activeBank?.quantity||1} required value={count} onChange={e=>{setCount(e.target.value);requestId.current=null;}}/></label><small>{activeBank?.quantity||0} disponibles · selección aleatoria sin repetir</small><button disabled={busy||!activeBank}>Comenzar ronda <ArrowRight size={18}/></button></form></section>
      <section className="stats"><h2>Mi progreso</h2><dl><div><dt>Aciertos sobre respuestas</dt><dd>{totals.answered?pct(totals.correct,totals.answered)+' %':'—'}</dd></div><div><dt>Preguntas respondidas</dt><dd>{totals.answered}</dd></div><div><dt>Rondas completadas</dt><dd>{totals.finished}</dd></div></dl></section></div><section><h2>Rondas recientes</h2>{list(data.rounds.slice(0,4))}</section>
    </>:tab==='Historial'?<section><h1>Historial de rondas</h1><p className="muted">Retoma una práctica pendiente o revisa tus respuestas.</p>{list(data.rounds)}</section>:<section><h1>Mis bancos</h1><p className="muted">Cada archivo queda disponible para tus próximas rondas.</p><ul className="listing">{data.banks.map(b=><li key={b.id}><div><strong>{b.title}</strong><small>{b.quantity} preguntas</small></div><button className="secondary" onClick={()=>{pick(b);setTab('Panel');}}>Practicar <RotateCcw size={15}/></button></li>)}</ul>
      {user.role==='admin'&&<section className="sheet import"><h2>Importar un TXT</h2><form onSubmit={e=>{e.preventDefault();const form=e.currentTarget,f=new FormData(form);run(async()=>{const file=f.get('file');if(!/\.txt$/i.test(file.name)||file.size>2000000)throw Error('Selecciona un TXT de hasta 2 MB.');const {id}=await api('upload',{title:String(f.get('title')||file.name.replace(/\.txt$/i,'')),text:await file.text()});const next=await api('dashboard');setData(next);pick(next.banks.find(b=>b.id===id));form.reset();setNotice('Banco guardado y listo para practicar.');});}}><label>Nombre del banco (opcional)<input name="title" maxLength={180} placeholder="Por defecto, el nombre del archivo"/></label><label>Archivo TXT<input type="file" name="file" accept=".txt,text/plain" required/></label><details><summary>Formato del cuestionario</summary><pre>{'¿Cuál es el resultado de 2 + 2?\nA. 2\nB. 3\nC. 4\nD. 5\nANSWER: C\nJUSTIFICACIÓN: Sumar dos pares da cuatro.'}</pre><small>La justificación es opcional. También se aceptan opciones a) y claves como ANSWER c).</small></details><button disabled={busy}><Upload size={17}/> Guardar banco</button></form></section>}
    </section>}</main></>;
}
