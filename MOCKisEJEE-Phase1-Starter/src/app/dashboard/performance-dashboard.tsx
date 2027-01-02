"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, BookOpenCheck, Target, TrendingDown } from "lucide-react";

type Question = { id:string; subject:string; chapter:string; topic:string|null; correct_answer:string|string[]|null; marks_positive:number|null; marks_negative:number|null; question_text:string; solution:string|null };
type Attempt = { id:string; exam:string; paperName:string; completedAt:string; score:number; maxScore:number; attempted:number; correct:number; incorrect:number; unanswered:number; durationSeconds:number; answers:Record<string,string|string[]>; questionSnapshot:Question[] };
const norm = (v:string) => v.trim().toLowerCase().replace(/\s+/g,"");
function isCorrect(given:string|string[]|undefined, correct:string|string[]|null) {
  if (given === undefined || correct === null) return false;
  if (Array.isArray(correct)) {
    const a = (Array.isArray(given) ? given : [given]).map(norm).sort();
    const b = correct.map(norm).sort();
    return a.length === b.length && a.every((v,i)=>v===b[i]);
  }
  return norm(Array.isArray(given) ? given.join(",") : given) === norm(correct);
}
export default function PerformanceDashboard({initialAttempts, historyError}:{initialAttempts:Attempt[]; historyError:string|null}) {
  const [attempts] = useState<Attempt[]>(initialAttempts);
  const [selected,setSelected] = useState<string|null>(null);
  const latest = attempts[0];
  const topics = useMemo(()=>{
    const map = new Map<string,{subject:string;chapter:string;attempted:number;correct:number;total:number}>();
    for (const a of attempts) for (const q of a.questionSnapshot || []) {
      const name = q.topic || q.chapter || "Unclassified";
      const id = q.subject + "::" + name;
      const row = map.get(id) || {subject:q.subject,chapter:name,attempted:0,correct:0,total:0};
      row.total += 1;
      if (a.answers[q.id] !== undefined) { row.attempted += 1; if(isCorrect(a.answers[q.id],q.correct_answer)) row.correct += 1; }
      map.set(id,row);
    }
    return [...map.values()].filter(x=>x.attempted>0).map(x=>({...x,accuracy:Math.round(x.correct/x.attempted*100)})).sort((a,b)=>a.accuracy-b.accuracy);
  },[attempts]);
  const subjects = useMemo(()=>["Mathematics","Physics","Chemistry"].map(subject=>{
    const qs=attempts.flatMap(a=>(a.questionSnapshot||[]).filter(q=>q.subject===subject).map(q=>({q,g:a.answers[q.id]})));
    const done=qs.filter(x=>x.g!==undefined);
    const correct=done.filter(x=>isCorrect(x.g,x.q.correct_answer)).length;
    return {subject,attempted:done.length,correct,accuracy:done.length?Math.round(correct/done.length*100):0};
  }),[attempts]);
  const card:React.CSSProperties={background:"var(--surface)",border:"1px solid var(--line)",borderRadius:15,padding:18,boxShadow:"var(--shadow)"};
  const weak=topics.slice(0,5);
  return <section id="performance-analysis" style={{marginTop:30,scrollMarginTop:28}}>
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}><Activity/><div><span className="section-kicker">YOUR PROGRESS</span><h2 style={{fontFamily:"Manrope",fontSize:25,margin:"4px 0"}}>Performance dashboard</h2></div></div>
    {historyError ? <div role="alert" style={{...card,marginBottom:16,borderColor:"#c07824"}}><strong>Account history is not ready yet</strong><p style={{color:"var(--muted)"}}>{historyError}</p></div> : null}
    {attempts.length===0 ? <div style={card}><h3>No completed mocks yet</h3><p style={{color:"var(--muted)"}}>Your scores, accuracy and weaker topics will appear here after you complete a mock test. Results are saved to your account and will be available when you sign in on another device.</p></div> : <>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:12,marginBottom:16}}>
        <div style={card}><BookOpenCheck/><p style={{color:"var(--muted)",fontSize:12}}>Completed mocks</p><strong style={{fontSize:27}}>{attempts.length}</strong></div>
        <div style={card}><Target/><p style={{color:"var(--muted)",fontSize:12}}>Latest score</p><strong style={{fontSize:27}}>{latest.score} / {latest.maxScore}</strong></div>
        <div style={card}><TrendingDown/><p style={{color:"var(--muted)",fontSize:12}}>Latest accuracy</p><strong style={{fontSize:27}}>{latest.attempted?Math.round(latest.correct/latest.attempted*100):0}%</strong></div>
      </div>
      <div style={{...card,marginBottom:16}}>
        <h3 style={{marginTop:0}}>Subject-wise accuracy</h3>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14}}>
          {subjects.map(s=><div key={s.subject}><div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:7}}><strong>{s.subject}</strong><span>{s.attempted?s.accuracy+"%":"No attempts"}</span></div><div style={{height:9,borderRadius:10,background:"var(--soft)",overflow:"hidden"}}><div style={{height:"100%",width:s.accuracy+"%",background:s.accuracy<50?"#d97757":"#268b70"}}/></div><small style={{color:"var(--muted)"}}>{s.correct} correct / {s.attempted} attempted across saved mocks</small></div>)}
        </div>
      </div>
      <div style={{...card,marginBottom:16}}>
        <h3 style={{marginTop:0}}>Topics to revise first</h3>
        <p style={{color:"var(--muted)",fontSize:13}}>Ranked by accuracy across your saved attempts. A small number of attempts can make a topic score less reliable.</p>
        {weak.length===0?<p style={{color:"var(--muted)"}}>Complete and attempt some questions to unlock topic insights.</p>:weak.map(t=><div key={t.subject+t.chapter} style={{display:"flex",justifyContent:"space-between",gap:12,padding:"10px 0",borderTop:"1px solid var(--line)",fontSize:13}}><span><strong>{t.chapter}</strong><br/><small style={{color:"var(--muted)"}}>{t.subject} · {t.correct}/{t.attempted} correct</small></span><strong style={{color:t.accuracy<50?"#d97757":"var(--text)"}}>{t.accuracy}%</strong></div>)}
      </div>
      <div style={card}>
        <h3 style={{marginTop:0}}>Your mock history</h3>
        {attempts.map(a=><div key={a.id} style={{borderTop:"1px solid var(--line)",padding:"14px 0"}}>
          <button onClick={()=>setSelected(selected===a.id?null:a.id)} style={{display:"flex",width:"100%",justifyContent:"space-between",gap:12,textAlign:"left",border:0,background:"transparent",color:"var(--text)",cursor:"pointer",padding:0}}>
            <span><strong>{a.paperName}</strong><br/><small style={{color:"var(--muted)"}}>{a.exam} · {new Date(a.completedAt).toLocaleString()}</small></span>
            <span style={{textAlign:"right"}}><strong>{a.score}/{a.maxScore}</strong><br/><small style={{color:"var(--muted)"}}>{a.correct} correct · {a.incorrect} incorrect</small></span>
          </button>
          {selected===a.id?<div style={{marginTop:12,padding:12,borderRadius:10,background:"var(--soft)",fontSize:13}}>
            <p>Attempted: {a.attempted} · Unanswered: {a.unanswered} · Time used: {Math.floor(a.durationSeconds/60)} min</p>
            <p>Review the questions and explanations in the mock result screen when available. Topic trends above combine all saved attempts.</p>
          </div>:null}
        </div>)}
      </div>
    </>}
  </section>;
}
