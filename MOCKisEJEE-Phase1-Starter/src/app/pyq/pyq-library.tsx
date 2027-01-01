"use client";

import { useMemo, useState } from "react";
import { Search, ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";
import styles from "./pyq.module.css";

export type Question = {
  id: string; exam: "JEE Main" | "JEE Advanced"; year: number; paper: string | null;
  subject: string; chapter: string; topic: string | null; question_type: string;
  question_text: string; options: { label: string; text: string }[] | null;
  correct_answer: string | string[] | null; solution: string | null;
  marks_positive: number | null; marks_negative: number | null; source_label: string | null;
};

export default function PyqLibrary({ questions }: { questions: Question[] }) {
  const [exam, setExam] = useState("All exams");
  const [year, setYear] = useState("All years");
  const [subject, setSubject] = useState("All subjects");
  const [chapter, setChapter] = useState("All chapters");
  const [search, setSearch] = useState("");
  const [opened, setOpened] = useState<string[]>([]);

  const years = useMemo(() => [...new Set(questions.map(q => q.year))].sort((a,b) => b-a), [questions]);
  const subjects = useMemo(() => [...new Set(questions.map(q => q.subject))].sort(), [questions]);
  const chapters = useMemo(() => [...new Set(questions.filter(q => subject === "All subjects" || q.subject === subject).map(q => q.chapter))].sort(), [questions, subject]);
  const filtered = questions.filter(q =>
    (exam === "All exams" || q.exam === exam) &&
    (year === "All years" || String(q.year) === year) &&
    (subject === "All subjects" || q.subject === subject) &&
    (chapter === "All chapters" || q.chapter === chapter) &&
    (!search || `${q.question_text} ${q.chapter} ${q.topic ?? ""}`.toLowerCase().includes(search.toLowerCase()))
  );
  const toggle = (id: string) => setOpened(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);

  return <section className={styles.library}>
    <div className={styles.filterHeading}><div><SlidersHorizontal size={18}/><strong>Find a question</strong></div><span>{filtered.length} results</span></div>
    <div className={styles.filters}>
      <label>Examination<select value={exam} onChange={e => {setExam(e.target.value);setYear("All years");}}><option>All exams</option><option>JEE Main</option><option>JEE Advanced</option></select></label>
      <label>Year<select value={year} onChange={e => setYear(e.target.value)}><option>All years</option>{years.map(y=><option key={y}>{y}</option>)}</select></label>
      <label>Subject<select value={subject} onChange={e => {setSubject(e.target.value);setChapter("All chapters");}}><option>All subjects</option>{subjects.map(s=><option key={s}>{s}</option>)}</select></label>
      <label>Chapter<select value={chapter} onChange={e => setChapter(e.target.value)}><option>All chapters</option>{chapters.map(c=><option key={c}>{c}</option>)}</select></label>
    </div>
    <div className={styles.search}><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search a question, topic or chapter..."/><button onClick={()=>{setExam("All exams");setYear("All years");setSubject("All subjects");setChapter("All chapters");setSearch("");}}>Clear filters</button></div>
    {filtered.length === 0 ? <div className={styles.empty}><div className={styles.emptyIcon}><Search size={24}/></div><h2>{questions.length === 0 ? "The library is ready for questions" : "No matching questions"}</h2><p>{questions.length === 0 ? "No questions have been published yet. Once verified PYQs are added by the content team, they will appear here." : "Try changing the filters or search phrase."}</p></div> : <div className={styles.questionList}>
      {filtered.map((q,index)=><article className={styles.question} key={q.id}>
        <div className={styles.qMeta}><span>{q.exam}</span><span>{q.year}{q.paper ? ` · ${q.paper}` : ""}</span><span>{q.subject}</span><span>{q.chapter}</span></div>
        <div className={styles.qNumber}>QUESTION {index+1}</div>
        <div className={styles.qText}>{q.question_text}</div>
        {q.options?.length ? <div className={styles.options}>{q.options.map(o=><div key={o.label} className={styles.option}><b>{o.label}.</b><span>{o.text}</span></div>)}</div> : null}
        <div className={styles.qBottom}><span>{q.question_type.replaceAll("_"," ")} · +{q.marks_positive ?? 0} / {q.marks_negative ?? 0}</span><button onClick={()=>toggle(q.id)}>{opened.includes(q.id) ? "Hide solution" : "View answer & solution"}{opened.includes(q.id) ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}</button></div>
        {opened.includes(q.id) ? <div className={styles.solution}><strong>Correct answer: </strong>{Array.isArray(q.correct_answer) ? q.correct_answer.join(", ") : q.correct_answer ?? "Not provided"}{q.solution ? <><strong className={styles.solTitle}>Explanation</strong><p>{q.solution}</p></> : null}{q.source_label ? <small>Source: {q.source_label}</small> : null}</div> : null}
      </article>)}
    </div>}
  </section>;
}
