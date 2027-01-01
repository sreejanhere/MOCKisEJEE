"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, Flag, RotateCcw } from "lucide-react";

export type MockQuestion = {
  id: string;
  exam: "JEE Main" | "JEE Advanced";
  year: number;
  paper: string | null;
  subject: string;
  chapter: string;
  topic: string | null;
  question_type: string;
  question_text: string;
  options: { label: string; text: string }[] | null;
  correct_answer: string | string[] | null;
  solution: string | null;
  marks_positive: number | null;
  marks_negative: number | null;
  source_label: string | null;
};

type SavedAnswer = string | string[];

const normalise = (value: string) => value.trim().toLowerCase().replace(/\\s+/g, "");
const sameAnswer = (given: SavedAnswer | undefined, correct: string | string[] | null) => {
  if (given === undefined || correct === null) return false;
  if (Array.isArray(correct)) {
    const a = Array.isArray(given) ? given.map(normalise).sort() : [normalise(given)];
    return a.length === correct.length && a.every((v, i) => v === correct.map(normalise).sort()[i]);
  }
  return normalise(Array.isArray(given) ? given.join(",") : given) === normalise(correct);
};

export default function MockExamClient({ questions, loadError }: { questions: MockQuestion[]; loadError: string | null }) {
  const [exam, setExam] = useState<"JEE Main" | "JEE Advanced" | null>(null);
  const [started, setStarted] = useState(false);
  const [paper, setPaper] = useState<MockQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, SavedAnswer>>({});
  const [marked, setMarked] = useState<string[]>([]);
  const [seconds, setSeconds] = useState(3 * 60 * 60);
  const [submitted, setSubmitted] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [calcA, setCalcA] = useState("0");
  const [calcB, setCalcB] = useState("0");
  const [calcOp, setCalcOp] = useState("+");
  const [calcResult, setCalcResult] = useState("0");

  const available = useMemo(() => exam ? questions.filter(q => q.exam === exam && q.correct_answer !== null) : [], [questions, exam]);
  const result = useMemo(() => paper.reduce((acc, q) => {
    const given = answers[q.id];
    if (given === undefined) return acc;
    if (sameAnswer(given, q.correct_answer)) return { ...acc, score: acc.score + (q.marks_positive ?? 4), correct: acc.correct + 1, attempted: acc.attempted + 1 };
    return { ...acc, score: acc.score - Math.abs(q.marks_negative ?? 0), incorrect: acc.incorrect + 1, attempted: acc.attempted + 1 };
  }, { score: 0, correct: 0, incorrect: 0, attempted: 0 }), [paper, answers]);

  useEffect(() => {
    if (!started || submitted) return;
    const timer = window.setInterval(() => setSeconds(s => {
      if (s <= 1) { window.clearInterval(timer); setSubmitted(true); setStarted(false); return 0; }
      return s - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [started, submitted]);

  const card: CSSProperties = { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 16, padding: 22, boxShadow: "var(--shadow)" };
  const button: CSSProperties = { border: 0, borderRadius: 9, padding: "11px 16px", background: "var(--primary)", color: "#fff", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8 };
  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const q = paper[current];

  const start = () => {
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    setPaper(shuffled);
    setAnswers({});
    setMarked([]);
    setCurrent(0);
    setSeconds(3 * 60 * 60);
    setSubmitted(false);
    setStarted(true);
    setShowResult(false);
  };

  if (!exam) return <section style={{ maxWidth: 900, margin: "20px auto" }}>
    <p className="section-kicker">MOCK EXAMINATION · LIVE QUESTION BANK</p>
    <h1 style={{ fontFamily: "Manrope", fontSize: 36, margin: "10px 0" }}>Choose your examination</h1>
    <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>Start with the built-in MOCKisEJEE full-length practice paper. It contains 75 original questions: 25 Physics, 25 Chemistry and 25 Mathematics.</p>
    {loadError ? <div style={{ ...card, borderColor: "#c07824", marginTop: 18 }}><strong>Question database error</strong><p style={{ color: "var(--muted)" }}>{loadError}</p></div> : null}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 16, marginTop: 24 }}>
      {(["JEE Main", "JEE Advanced"] as const).map(name => {
        const count = questions.filter(q => q.exam === name && q.correct_answer !== null).length;
        return <article key={name} style={{ ...card }}>
          <span className="section-kicker">QUESTION BANK MOCK</span><h2 style={{ margin: "12px 0" }}>{name}</h2>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>{count} questions in this practice paper</p>
          <p style={{ color: "var(--muted)", fontSize: 13 }}>75 questions · 300 marks · 3 hours · +4 / −1 marking.</p>
          <button disabled={count === 0} onClick={() => { setExam(name); }} style={{ ...button, opacity: count === 0 ? .5 : 1, cursor: count === 0 ? "not-allowed" : "pointer" }}>{count ? "Configure mock" : "Waiting for questions"} <ArrowRight size={15}/></button>
        </article>;
      })}
    </div>
    <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 20 }}>Paper 01 is an original practice paper for familiarising yourself with the full-length test interface; it is not an official NTA paper.</p>
  </section>;

  if (!started && !submitted && !showResult) return <section style={{ maxWidth: 760, margin: "20px auto", ...card }}>
    <p className="section-kicker">{exam.toUpperCase()} · PRACTICE MOCK</p><h1 style={{ fontFamily: "Manrope", fontSize: 32 }}>Review test setup</h1>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 12, margin: "20px 0" }}>
      <div style={{ background: "var(--soft)", borderRadius: 10, padding: 15 }}><strong>{available.length}</strong><p style={{ margin: "5px 0 0", color: "var(--muted)", fontSize: 13 }}>Verified questions included</p></div>
      <div style={{ background: "var(--soft)", borderRadius: 10, padding: 15 }}><strong>3 hours</strong><p style={{ margin: "5px 0 0", color: "var(--muted)", fontSize: 13 }}>Timer duration</p></div>
    </div>
    <ul style={{ color: "var(--muted)", lineHeight: 1.9, paddingLeft: 22 }}><li>Questions are shuffled for each attempt.</li><li>Use the question palette to navigate and mark questions for review.</li><li>Positive and negative marks are read from each question&apos;s database record.</li><li>Answers are kept in this browser during the attempt; this version does not yet save attempt history.</li></ul>
    <div style={{ display: "flex", gap: 10, marginTop: 24, flexWrap: "wrap" }}><button onClick={() => setExam(null)} style={{ ...button, background: "var(--soft)", color: "var(--text)" }}><ArrowLeft size={15}/> Back</button><button onClick={start} style={button}>Start mock test <ArrowRight size={15}/></button></div>
  </section>;

  if (submitted || showResult) return <section style={{ maxWidth: 820, margin: "20px auto", ...card }}>
    <CheckCircle2 size={34} color="#16a477"/><p className="section-kicker">MOCK COMPLETED</p><h1 style={{ fontFamily: "Manrope", fontSize: 34 }}>Your result</h1>
    <div style={{ fontSize: 42, fontWeight: 800, margin: "12px 0" }}>{result.score} <span style={{ fontSize: 16, color: "var(--muted)" }}>marks</span></div>
    <p style={{ color: "var(--muted)" }}>Correct: {result.correct} · Incorrect: {result.incorrect} · Attempted: {result.attempted} / {paper.length}</p>
    {paper.map((item, i) => <div key={item.id} style={{ borderTop: "1px solid var(--line)", padding: "16px 0" }}>
      <strong>{i + 1}. {item.subject} · {item.chapter}</strong><p style={{ margin: "7px 0", fontSize: 14, whiteSpace: "pre-wrap" }}>{item.question_text}</p>
      <p style={{ fontSize: 13, color: sameAnswer(answers[item.id], item.correct_answer) ? "#15966e" : answers[item.id] === undefined ? "var(--muted)" : "#c07824" }}>{answers[item.id] === undefined ? "Not attempted" : sameAnswer(answers[item.id], item.correct_answer) ? "Correct" : "Incorrect"} · Correct answer: {Array.isArray(item.correct_answer) ? item.correct_answer.join(", ") : item.correct_answer}</p>
      {item.solution ? <p style={{ fontSize: 13, color: "var(--muted)", whiteSpace: "pre-wrap" }}>{item.solution}</p> : null}
    </div>)}
    <button style={button} onClick={() => { setExam(null); setStarted(false); setSubmitted(false); setShowResult(false); }}> <RotateCcw size={15}/> Back to mock selection</button>
  </section>;

  if (!q) return null;
  const isMulti = /multiple|select_all|multi/i.test(q.question_type);
  const selected = answers[q.id];
  const setAnswer = (value: SavedAnswer) => setAnswers(old => ({ ...old, [q.id]: value }));
  return <section style={{ maxWidth: 1000, margin: "10px auto" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
      <div><p className="section-kicker">{exam.toUpperCase()} · QUESTION BANK MOCK</p><h1 style={{ fontFamily: "Manrope", fontSize: 28, margin: "6px 0" }}>Practice test</h1></div>
      <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}><div style={{ ...card, padding: "12px 18px", display: "flex", alignItems: "center", gap: 8, color: seconds < 300 ? "#d44" : "var(--text)" }}><Clock3 size={18}/><strong>{time}</strong></div><button onClick={()=>setCalculatorOpen(v=>!v)} style={button}>Calculator</button></div>
    </div>
    {calculatorOpen ? <div style={{ ...card, marginBottom:16, maxWidth:360 }}><strong>On-screen calculator</strong><div style={{ display:"grid", gridTemplateColumns:"1fr 70px 1fr", gap:8, marginTop:12 }}><input aria-label="First number" value={calcA} onChange={e=>setCalcA(e.target.value)} style={{minWidth:0,padding:10,borderRadius:8,border:"1px solid var(--line)",background:"var(--surface)",color:"var(--text)"}}/><select aria-label="Operation" value={calcOp} onChange={e=>setCalcOp(e.target.value)} style={{padding:8,borderRadius:8,border:"1px solid var(--line)",background:"var(--surface)",color:"var(--text)"}}><option>+</option><option>−</option><option>×</option><option>÷</option></select><input aria-label="Second number" value={calcB} onChange={e=>setCalcB(e.target.value)} style={{minWidth:0,padding:10,borderRadius:8,border:"1px solid var(--line)",background:"var(--surface)",color:"var(--text)"}}/></div><button onClick={()=>{const a=Number(calcA),b=Number(calcB);const v=calcOp==="+"?a+b:calcOp==="−"?a-b:calcOp==="×"?a*b:b===0?NaN:a/b;setCalcResult(String(v));}} style={{...button,marginTop:10}}>Calculate</button><strong style={{marginLeft:12}}> = {calcResult}</strong></div>:null}<div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 230px", gap: 16, alignItems: "start" }}>
      <article style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", color: "var(--muted)", fontSize: 12, gap: 8, flexWrap: "wrap" }}><span>Question {current + 1} of {paper.length} · 300 marks total</span><span>{q.subject} · {q.chapter}</span><span>+{q.marks_positive ?? 4} / -{Math.abs(q.marks_negative ?? 0)}</span></div>
        <div style={{ margin: "22px 0", fontSize: 17, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{q.question_text}</div>
        {q.options?.length ? <div style={{ display: "grid", gap: 10 }}>{q.options.map((option, i) => {
          const val = option.label;
          const active = Array.isArray(selected) ? selected.includes(val) : selected === val;
          return <button key={val || i} onClick={() => setAnswer(isMulti ? (Array.isArray(selected) ? active ? selected.filter(x => x !== val) : [...selected, val] : [val]) : val)} style={{ display: "flex", gap: 12, alignItems: "center", textAlign: "left", padding: 14, borderRadius: 10, border: active ? "2px solid var(--primary)" : "1px solid var(--line)", background: active ? "var(--soft)" : "var(--surface)", color: "var(--text)", cursor: "pointer" }}><strong>{val || String.fromCharCode(65 + i)}.</strong>{option.text}</button>;
        })}</div> : <label style={{ display: "grid", gap: 8, fontSize: 13, color: "var(--muted)" }}>Enter your numerical answer<input value={typeof selected === "string" ? selected : ""} onChange={e => setAnswer(e.target.value)} placeholder="Type answer here" style={{ padding: 13, borderRadius: 9, border: "1px solid var(--line)", background: "var(--surface)", color: "var(--text)" }}/></label>}
        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginTop: 24, flexWrap: "wrap" }}>
          <button disabled={current === 0} onClick={() => setCurrent(x => x - 1)} style={{ ...button, background: "var(--soft)", color: "var(--text)", opacity: current === 0 ? .5 : 1 }}><ArrowLeft size={15}/> Previous</button>
          <div style={{ display: "flex", gap: 8 }}><button onClick={() => setAnswers(old => { const copy = { ...old }; delete copy[q.id]; return copy; })} style={{ ...button, background: "var(--soft)", color: "var(--text)" }}>Clear</button><button onClick={() => setCurrent(x => Math.min(paper.length - 1, x + 1))} style={button}>Save & next <ArrowRight size={15}/></button></div>
        </div>
      </article>
      <aside style={{ ...card, padding: 16 }}>
        <strong>Question palette</strong><p style={{ color: "var(--muted)", fontSize: 12 }}>Answered {Object.keys(answers).length} · Review {marked.length}</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 7, margin: "14px 0" }}>{paper.map((item, i) => <button key={item.id} onClick={() => setCurrent(i)} style={{ height: 34, borderRadius: 7, border: i === current ? "2px solid var(--primary)" : "1px solid var(--line)", background: marked.includes(item.id) ? "#7654a8" : answers[item.id] !== undefined ? "#167b61" : "var(--soft)", color: "#fff", fontWeight: 700, cursor: "pointer" }}>{i + 1}</button>)}</div>
        <button onClick={() => setMarked(old => old.includes(q.id) ? old.filter(x => x !== q.id) : [...old, q.id])} style={{ ...button, width: "100%", justifyContent: "center", background: "var(--soft)", color: "var(--text)", marginBottom: 9 }}><Flag size={14}/>{marked.includes(q.id) ? "Unmark review" : "Mark for review"}</button>
        <button onClick={() => { if (window.confirm("Submit this mock test now?")) { setSubmitted(true); setStarted(false); } }} style={{ ...button, width: "100%", justifyContent: "center", background: "#16845f" }}>Submit test</button>
      </aside>
    </div>
  </section>;
}
