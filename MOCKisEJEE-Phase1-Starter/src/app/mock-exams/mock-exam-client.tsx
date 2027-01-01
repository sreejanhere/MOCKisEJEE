"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { Clock3, CheckCircle2, RotateCcw, ArrowLeft, ArrowRight, Flag } from "lucide-react";

type Q = { subject:string; prompt:string; options:string[]; answer:number; explanation:string };
const bank: Q[] = [
  {subject:"Physics",prompt:"A body starts from rest and moves with a constant acceleration of 2 m/s². What is its speed after 5 seconds?",options:["5 m/s","10 m/s","2.5 m/s","20 m/s"],answer:1,explanation:"Using v = u + at = 0 + 2 × 5 = 10 m/s."},
  {subject:"Physics",prompt:"The SI unit of electric resistance is:",options:["Volt","Ampere","Ohm","Watt"],answer:2,explanation:"Resistance is measured in ohms (Ω)."},
  {subject:"Chemistry",prompt:"The number of moles present in 18 g of water (molar mass 18 g/mol) is:",options:["0.5","1","2","18"],answer:1,explanation:"Moles = given mass / molar mass = 18/18 = 1 mol."},
  {subject:"Chemistry",prompt:"Which of the following has the highest electronegativity?",options:["Oxygen","Nitrogen","Fluorine","Chlorine"],answer:2,explanation:"Fluorine is the most electronegative element."},
  {subject:"Mathematics",prompt:"If f(x) = x², then f′(3) is:",options:["3","6","9","12"],answer:1,explanation:"f′(x) = 2x, so f′(3) = 6."},
  {subject:"Mathematics",prompt:"The value of sin 30° is:",options:["0","1/2","√3/2","1"],answer:1,explanation:"sin 30° = 1/2."}
];

export default function MockExamClient() {
  const [exam,setExam] = useState<"JEE Main"|"JEE Advanced"|null>(null);
  const [started,setStarted] = useState(false);
  const [current,setCurrent] = useState(0);
  const [answers,setAnswers] = useState<Record<number,number>>({});
  const [seconds,setSeconds] = useState(20*60);
  const [submitted,setSubmitted] = useState(false);
  const [showInstructions,setShowInstructions] = useState(false);
  const score = useMemo(()=>bank.reduce((n,q,i)=>n+(answers[i]===q.answer?4:0),0),[answers]);
  useEffect(()=>{ if(!started||submitted) return; const id=setInterval(()=>setSeconds(s=>{if(s<=1){clearInterval(id);setSubmitted(true);return 0;}return s-1;}),1000); return ()=>clearInterval(id); },[started,submitted]);
  const time = `${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;
  const card:CSSProperties={background:"var(--surface)",border:"1px solid var(--line)",borderRadius:16,padding:24,boxShadow:"var(--shadow)"};
  const btn:CSSProperties={border:0,borderRadius:9,padding:"12px 18px",background:"var(--primary)",color:"#fff",fontWeight:700,cursor:"pointer"};
  if(!exam) return <section style={{maxWidth:850,margin:"20px auto"}}>
    <p className="section-kicker">MOCK EXAMINATION</p><h1 style={{fontFamily:"Manrope",fontSize:36,margin:"10px 0"}}>Choose your examination</h1>
    <p style={{color:"var(--muted)",lineHeight:1.7}}>Select a track to open a short, timed starter mock. This first release uses original practice questions to test the exam interface; it is not an official NTA/IIT paper.</p>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16,marginTop:26}}>
      {(["JEE Main","JEE Advanced"] as const).map(name=><button key={name} onClick={()=>{setExam(name);setShowInstructions(true);}} style={{...card,textAlign:"left",cursor:"pointer",color:"var(--text)"}}><span className="section-kicker">STARTER MOCK</span><h2 style={{margin:"12px 0"}}>{name}</h2><p style={{color:"var(--muted)",fontSize:13}}>6 questions · 20 minutes · Physics, Chemistry & Mathematics</p><span style={{...btn,display:"inline-flex",marginTop:12}}>Continue <ArrowRight size={16}/></span></button>)}
    </div>
  </section>;
  if(showInstructions&&!started) return <section style={{maxWidth:760,margin:"20px auto",...card}}>
    <p className="section-kicker">{exam.toUpperCase()}</p><h1 style={{fontFamily:"Manrope",fontSize:32}}>Before you begin</h1>
    <ul style={{color:"var(--muted)",lineHeight:2,paddingLeft:22}}><li>6 original practice questions across Physics, Chemistry and Mathematics.</li><li>20-minute countdown; the test submits automatically when time ends.</li><li>Each correct answer carries +4 marks. Incorrect or unanswered answers carry 0 in this demo.</li><li>Your answers are kept only for this attempt and are not saved to an account history.</li></ul>
    <p style={{fontSize:12,color:"var(--muted)"}}>This is a starter interface demonstration, not a full-length exam or official previous-year paper.</p>
    <div style={{display:"flex",gap:10,marginTop:24}}><button onClick={()=>{setExam(null);setShowInstructions(false);}} style={{...btn,background:"var(--soft)",color:"var(--text)"}}><ArrowLeft size={15}/> Back</button><button onClick={()=>{setStarted(true);setShowInstructions(false);}} style={btn}>Start test <ArrowRight size={16}/></button></div>
  </section>;
  if(submitted) return <section style={{maxWidth:760,margin:"20px auto",...card}}>
    <CheckCircle2 size={34} color="#16a477"/><p className="section-kicker">TEST SUBMITTED</p><h1 style={{fontFamily:"Manrope",fontSize:34}}>Your result</h1>
    <div style={{fontSize:42,fontWeight:800,margin:"12px 0"}}>{score} <span style={{fontSize:16,color:"var(--muted)"}}>/ 24 marks</span></div>
    <p style={{color:"var(--muted)"}}>Correct answers: {score/4} of 6 · Attempted: {Object.keys(answers).length} of 6</p>
    {bank.map((q,i)=><div key={i} style={{borderTop:"1px solid var(--line)",padding:"16px 0"}}><strong>{i+1}. {q.subject}</strong><p style={{margin:"7px 0",fontSize:14}}>{q.prompt}</p><p style={{fontSize:13,color:answers[i]===q.answer?"#15966e":"#c07824"}}>{answers[i]===q.answer?"Correct":answers[i]===undefined?"Not attempted":"Incorrect"} · Correct answer: {q.options[q.answer]}</p><p style={{fontSize:13,color:"var(--muted)"}}>{q.explanation}</p></div>)}
    <button style={btn} onClick={()=>{setExam(null);setStarted(false);setCurrent(0);setAnswers({});setSeconds(1200);setSubmitted(false);}}> <RotateCcw size={15}/> Try another mock</button>
  </section>;
  const q=bank[current];
  return <section style={{maxWidth:900,margin:"10px auto"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,marginBottom:18,flexWrap:"wrap"}}><div><p className="section-kicker">{exam.toUpperCase()} · STARTER MOCK</p><h1 style={{fontFamily:"Manrope",fontSize:28,margin:"6px 0"}}>Practice test</h1></div><div style={{...card,padding:"12px 18px",display:"flex",alignItems:"center",gap:8,color:seconds<60?"#d44":"var(--text)"}}><Clock3 size={18}/><strong>{time}</strong></div></div>
    <div style={{display:"flex",gap:7,marginBottom:18,flexWrap:"wrap"}}>{bank.map((_,i)=><button key={i} onClick={()=>setCurrent(i)} aria-label={`Go to question ${i+1}`} style={{width:38,height:38,borderRadius:8,border:i===current?"2px solid var(--primary)":"1px solid var(--line)",background:answers[i]!==undefined?"var(--soft)":"var(--surface)",color:"var(--text)",fontWeight:700,cursor:"pointer"}}>{i+1}</button>)}</div>
    <article style={card}><div style={{display:"flex",justifyContent:"space-between",color:"var(--muted)",fontSize:12}}><span>Question {current+1} of {bank.length}</span><span>{q.subject} · +4 marks</span></div><h2 style={{fontSize:20,lineHeight:1.5,margin:"22px 0"}}>{q.prompt}</h2>
      <div style={{display:"grid",gap:10}}>{q.options.map((option,i)=><button key={i} onClick={()=>setAnswers(old=>({...old,[current]:i}))} style={{display:"flex",gap:12,alignItems:"center",textAlign:"left",padding:15,borderRadius:10,border:answers[current]===i?"2px solid var(--primary)":"1px solid var(--line)",background:answers[current]===i?"var(--soft)":"var(--surface)",color:"var(--text)",cursor:"pointer"}}><strong>{String.fromCharCode(65+i)}.</strong>{option}</button>)}</div>
    </article>
    <div style={{display:"flex",justifyContent:"space-between",gap:10,marginTop:16,flexWrap:"wrap"}}><button disabled={current===0} onClick={()=>setCurrent(x=>x-1)} style={{...btn,background:"var(--soft)",color:"var(--text)",opacity:current===0 ? 0.5 : 1}}><ArrowLeft size={15}/> Previous</button><button onClick={()=>{if(current===bank.length-1){setSubmitted(true);}else setCurrent(x=>x+1);}} style={btn}>{current===bank.length-1?"Submit test":"Save & next"} {current===bank.length-1?<Flag size={15}/>:<ArrowRight size={15}/>}</button></div>
  </section>;
}
