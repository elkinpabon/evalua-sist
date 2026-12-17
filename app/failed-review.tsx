import { useState } from "react";
import { api, type Bank, type FailedQuestion, type Perform } from "./model";
import { questionText } from "../lib/question-text.mjs";

export function FailedReview({bank,perform,busy}:{bank:Bank;perform:Perform;busy:boolean}) {
  const [items,setItems]=useState<FailedQuestion[]|null>(null);
  return <section className="failed-review">
    <h3>Preguntas para repasar</h3>
    <p>{bank.failed} {bank.failed===1?"pregunta fallada":"preguntas falladas"} al menos una vez.</p>
    {bank.failed>0&&<button className="text-button" type="button" disabled={busy} onClick={()=>{
      if(items){setItems(null);return;}
      void perform(async()=>setItems(await api("failed",{bank:bank.id})));
    }}>{items?"Ocultar preguntas":"Ver preguntas falladas"}</button>}
    {items&&<ol className="failed-list">{items.map(q=><li key={q.id}>
      <p>{questionText(q.stem)}</p><small>{q.failures} {Number(q.failures)===1?"fallo":"fallos"}</small>
    </li>)}</ol>}
  </section>;
}
