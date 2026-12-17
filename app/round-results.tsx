import { useId, useState } from "react";
import { Icon } from "./chrome";
import { questionText } from "../lib/question-text.mjs";
import { InlineText } from "./question-copy";
import { percent, type Question, type Round } from "./model";

type Category = "correctas" | "incorrectas";
export function RoundResults({round,review,exit}:{round:Round;review:(index:number)=>void;exit:()=>void}) {
  const [category,setCategory]=useState<Category>("incorrectas");
  const id=useId();
  const correct=round.items.filter(q=>q.chosen!==null && q.chosen===q.answer);
  const incorrect=round.items.filter(q=>q.chosen!==null && q.answer!==null && q.chosen!==q.answer);
  const visible=category==="correctas"?correct:incorrect;
  const letter=(n:number|null)=>n===null?"—":String.fromCharCode(65+n);
  function label(q:Question,n:number|null) {return n===null?"No disponible":`${letter(n)}. ${q.choices[n]}`;}
  return <article className="round-results">
    <button className="text-button" onClick={exit}><Icon name="arrow-left"/> Volver al historial</button>
    <header className="results-heading">
      <p>Ronda {round.number ?? "completada"} · {round.title}</p>
      <h1>Resultados de tu ronda</h1>
      <p><strong>{correct.length} {correct.length===1?"acierto":"aciertos"} de {round.items.length}</strong> · {percent(correct.length,round.items.length)} %</p>
    </header>
    <div role="tablist" aria-label="Filtrar respuestas" className="result-tabs">
      {(["incorrectas","correctas"] as const).map(tab=><button key={tab} id={`${id}-${tab}`} role="tab" aria-selected={category===tab} aria-controls={`${id}-panel`} tabIndex={category===tab?0:-1}
        onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();const next=tab==="correctas"?"incorrectas":"correctas";setCategory(next);document.getElementById(`${id}-${next}`)?.focus();}}}
        onClick={()=>setCategory(tab)}>{tab==="correctas"?"Correctas":"Incorrectas"} <span>{tab==="correctas"?correct.length:incorrect.length}</span></button>)}
    </div>
    <section id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${category}`} tabIndex={0}>
      {!visible.length?<p className="results-empty">No hay respuestas {category} en esta ronda.</p>:
        <ol className="result-list">{visible.map(q=><li key={q.position}>
          <span className="result-position">Pregunta {q.position}</span>
          <p className="result-stem">{questionText(q.stem)}</p>
          {category==="incorrectas"&&<p>Tu respuesta: <strong><InlineText text={label(q,q.chosen)}/></strong></p>}
          <p>Respuesta correcta: <strong><InlineText text={label(q,q.answer)}/></strong></p>
          <p className="result-reason">{q.reason || "Esta pregunta no tiene una justificación."}</p>
          <button className="text-button" onClick={()=>review(q.position-1)}>Ver pregunta</button>
        </li>)}</ol>}
    </section>
  </article>;
}
