"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, Flag, RotateCcw, ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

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

const normalise = (value: string) => value.trim().toLowerCase().replace(/\s+/g, "");
const shuffleArray = <T,>(items: T[]): T[] => {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};
const shuffleQuestionOptions = (question: MockQuestion): MockQuestion => {
  if (!question.options || question.options.length < 2) return question;
  const shuffledOptions = shuffleArray(question.options);
  const labels = ["A", "B", "C", "D", "E", "F"];
  const remap = new Map<string, string>();
  const options = shuffledOptions.map((option, index) => {
    const nextLabel = labels[index] ?? String(index + 1);
    remap.set(option.label, nextLabel);
    return { ...option, label: nextLabel };
  });
  const correct = question.correct_answer;
  const correct_answer = Array.isArray(correct)
    ? correct.map(value => remap.get(value) ?? value)
    : typeof correct === "string" ? (remap.get(correct) ?? correct) : correct;
  return { ...question, options, correct_answer };
};
const sameAnswer = (given: SavedAnswer | undefined, correct: string | string[] | null) => {
  if (given === undefined || correct === null) return false;
  if (Array.isArray(correct)) {
    const a = Array.isArray(given) ? given.map(normalise).sort() : [normalise(given)];
    return a.length === correct.length && a.every((v, i) => v === correct.map(normalise).sort()[i]);
  }
  return normalise(Array.isArray(given) ? given.join(",") : given) === normalise(correct);
};

type AttemptRecord = {
  id: string;
  exam: string;
  paperName: string;
  completedAt: string;
  score: number;
  maxScore: number;
  attempted: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  durationSeconds: number;
  answers: Record<string, SavedAnswer>;
  questionSnapshot: MockQuestion[];
};
export default function MockExamClient({ questions, loadError, userId }: { questions: MockQuestion[]; loadError: string | null; userId: string }) {
  const [exam, setExam] = useState<"JEE Main" | "JEE Advanced" | null>(null);
  const [paperChoice, setPaperChoice] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [paper, setPaper] = useState<MockQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, SavedAnswer>>({});
  const [marked, setMarked] = useState<string[]>([]);
  const [seconds, setSeconds] = useState(3 * 60 * 60);
  const [submitted, setSubmitted] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [calcDisplay, setCalcDisplay] = useState("0");
  const [calcStored, setCalcStored] = useState<number | null>(null);
  const [calcPending, setCalcPending] = useState<string | null>(null);
  const [calcFresh, setCalcFresh] = useState(true);
  const [calcMemory, setCalcMemory] = useState(0);
  const [calcDegrees, setCalcDegrees] = useState(true);
  const [desktopAllowed, setDesktopAllowed] = useState(true);
  const [securityNotice, setSecurityNotice] = useState("");
  const [showInstructions, setShowInstructions] = useState(false);
  const [securityViolation, setSecurityViolation] = useState(false);
  const [attemptSaved, setAttemptSaved] = useState(false);
  const [alreadyAttempted, setAlreadyAttempted] = useState(false);
  const [checkingAttempt, setCheckingAttempt] = useState(false);
  const [attemptCheckFailed, setAttemptCheckFailed] = useState(false);
  const [violationPrompt, setViolationPrompt] = useState<"tab" | "fullscreen" | null>(null);
  const [reviewAttempt, setReviewAttempt] = useState<{ answers: Record<string, SavedAnswer>; question_snapshot: MockQuestion[]; completed_at: string } | null>(null);
  const [showReviewPaper, setShowReviewPaper] = useState(false);

  const available = useMemo(() => exam && paperChoice ? questions.filter(q => q.exam === exam && q.paper === paperChoice) : [], [questions, exam, paperChoice]);
  useEffect(() => {
    if (!userId || !exam || !paperChoice) {
      setAlreadyAttempted(false);
      setCheckingAttempt(false);
      setAttemptCheckFailed(false);
      return;
    }
    let cancelled = false;
    setCheckingAttempt(true);
    setAttemptCheckFailed(false);
    const checkAttempt = async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.from("mock_exam_locks")
          .select("paper_name").eq("user_id", userId).eq("exam", exam).eq("paper_name", paperChoice).maybeSingle();
        if (error) throw error;
        if (!cancelled) setAlreadyAttempted(Boolean(data));
        if (data) {
          const { data: attempt, error: attemptError } = await supabase.from("mock_attempts")
            .select("answers, question_snapshot, completed_at")
            .eq("user_id", userId).eq("exam", exam).eq("paper_name", paperChoice)
            .order("completed_at", { ascending: false }).limit(1).maybeSingle();
          if (attemptError) throw attemptError;
          if (!cancelled && attempt) setReviewAttempt({
            answers: (attempt.answers ?? {}) as Record<string, SavedAnswer>,
            question_snapshot: (attempt.question_snapshot ?? []) as MockQuestion[],
            completed_at: attempt.completed_at
          });
        } else if (!cancelled) {
          setReviewAttempt(null);
          setShowReviewPaper(false);
        }
      } catch (error) {
        console.error("Could not check previous mock attempt:", error);
        if (!cancelled) {
          setAttemptCheckFailed(true);
          setSecurityNotice("We couldn't verify your attempt history. Please try again later; the test cannot start until verification succeeds.");
        }
      } finally {
        if (!cancelled) setCheckingAttempt(false);
      }
    };
    void checkAttempt();
    return () => { cancelled = true; };
  }, [userId, exam, paperChoice]);

  const reserveAttemptLock = async () => {
    const supabase = createClient();
    const { error } = await supabase.from("mock_exam_locks").insert({
      user_id: userId, exam: exam ?? "JEE Main", paper_name: paperChoice ?? "Mock paper"
    });
    if (error && error.code !== "23505") throw error;
    return !error;
  };

  const completeAttempt = async () => {
    try {
      const reserved = await reserveAttemptLock();
      if (!reserved) {
        setAlreadyAttempted(true);
        setSecurityNotice("You have already submitted this paper. Another attempt is not allowed.");
        setStarted(false);
        return;
      }
      setSubmitted(true);
      setStarted(false);
    } catch (error) {
      console.error("Could not complete and lock mock attempt:", error);
      setSecurityNotice("We couldn't securely record this submission. Please keep this page open and try submitting again.");
    }
  };

  const result = useMemo(() => paper.reduce((acc, q) => {
    const given = answers[q.id];
    if (given === undefined) return acc;
    if (q.correct_answer === null) return { ...acc, attempted: acc.attempted + 1, pending: acc.pending + 1 };
    if (sameAnswer(given, q.correct_answer)) return { ...acc, score: acc.score + (q.marks_positive ?? 4), correct: acc.correct + 1, attempted: acc.attempted + 1 };
    return { ...acc, score: acc.score - Math.abs(q.marks_negative ?? 0), incorrect: acc.incorrect + 1, attempted: acc.attempted + 1 };
  }, { score: 0, correct: 0, incorrect: 0, attempted: 0, pending: 0 }), [paper, answers]);

  useEffect(() => {
    if (!submitted || securityViolation || attemptSaved || paper.length === 0) return;
    const record: AttemptRecord = {
      id: String(Date.now()), exam: exam ?? "JEE Main", paperName: paperChoice ?? "Mock paper",
      completedAt: new Date().toISOString(), score: result.score,
      maxScore: paper.reduce((sum, item) => sum + (item.marks_positive ?? 4), 0),
      attempted: result.attempted, correct: result.correct, incorrect: result.incorrect,
      unanswered: paper.length - result.attempted, durationSeconds: 10800 - seconds,
      answers, questionSnapshot: paper
    };
    let cancelled = false;
    const persist = async () => {
      try {
        const supabase = createClient();
        const { error } = await supabase.from("mock_attempts").upsert({
          user_id: userId, attempt_id: record.id, exam: record.exam, paper_name: record.paperName,
          completed_at: record.completedAt, score: record.score, max_score: record.maxScore,
          attempted: record.attempted, correct: record.correct, incorrect: record.incorrect,
          unanswered: record.unanswered, duration_seconds: record.durationSeconds,
          answers: record.answers, question_snapshot: record.questionSnapshot
        }, { onConflict: "user_id,attempt_id", ignoreDuplicates: true });
        if (error) throw error;
        if (!cancelled) setAttemptSaved(true);
      } catch (error) {
        console.error("Could not save mock attempt:", error);
        if (!cancelled) setSecurityNotice("Your result could not be saved to your account. Please check your connection and contact support before leaving this page.");
      }
    };
    void persist();
    return () => { cancelled = true; };
  }, [submitted, securityViolation, attemptSaved, paper, userId, exam, paperChoice, result, seconds, answers]);
  useEffect(() => {
    const checkDevice = () => {
      const mobileUA = /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(navigator.userAgent);
      setDesktopAllowed(!mobileUA && window.matchMedia("(min-width: 900px) and (pointer: fine)").matches);
    };
    checkDevice();
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, []);

  useEffect(() => {
    if (!started || submitted) return;
    let pendingTabSwitch = false;
    const onVisibility = () => {
      if (document.visibilityState !== "visible") {
        pendingTabSwitch = true;
      } else if (pendingTabSwitch) {
        pendingTabSwitch = false;
        setViolationPrompt("tab");
      }
    };
    const onFullscreen = () => {
      if (!document.fullscreenElement && document.visibilityState === "visible") {
        setViolationPrompt("fullscreen");
      }
    };
    const blockKeys = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const blockedCombo = (event.ctrlKey || event.metaKey) && ["c","v","x","a","p","s","u"].includes(key);
      const blockedDevtools = (event.ctrlKey || event.metaKey) && event.shiftKey && ["i","j","c"].includes(key);
      if (blockedCombo || blockedDevtools || key === "f12" || key === "printscreen") {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    const block = (event: Event) => event.preventDefault();
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("fullscreenchange", onFullscreen);
    document.addEventListener("keydown", blockKeys, true);
    document.addEventListener("copy", block, true);
    document.addEventListener("cut", block, true);
    document.addEventListener("paste", block, true);
    document.addEventListener("contextmenu", block, true);
    document.addEventListener("dragstart", block, true);
    document.addEventListener("selectstart", block, true);
    const timer = window.setInterval(() => setSeconds(s => {
      if (s <= 1) { window.clearInterval(timer); void completeAttempt(); return 0; }
      return s - 1;
    }), 1000);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("fullscreenchange", onFullscreen);
      document.removeEventListener("keydown", blockKeys, true);
      document.removeEventListener("copy", block, true);
      document.removeEventListener("cut", block, true);
      document.removeEventListener("paste", block, true);
      document.removeEventListener("contextmenu", block, true);
      document.removeEventListener("dragstart", block, true);
      document.removeEventListener("selectstart", block, true);
    };
  }, [started, submitted]);

  const card: CSSProperties = { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 16, padding: 22, boxShadow: "var(--shadow)" };
  const button: CSSProperties = { border: 0, borderRadius: 9, padding: "11px 16px", background: "var(--primary)", color: "#fff", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8 };
  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const q = paper[current];
  const subjects = [{ key: "Mathematics", label: "A · Mathematics" }, { key: "Physics", label: "B · Physics" }, { key: "Chemistry", label: "C · Chemistry" }];
  const activeSubject = q?.subject ?? "Mathematics";
  const sectionQuestions = paper.map((item, index) => ({ item, index })).filter(x => x.item.subject === activeSubject);
  const sectionAnswered = sectionQuestions.filter(x => answers[x.item.id] !== undefined).length;
  const calculatorKey = (key: string) => {
    const value = Number(calcDisplay);
    const setNumber = (n: number) => { setCalcDisplay(Number.isFinite(n) ? String(Number(n.toPrecision(12))) : "Error"); setCalcFresh(true); };
    if (/^\d$/.test(key)) { setCalcDisplay(calcFresh || calcDisplay === "0" ? key : calcDisplay === "Error" ? key : calcDisplay + key); setCalcFresh(false); return; }
    if (key === ".") { if (calcFresh || calcDisplay === "Error") { setCalcDisplay("0."); setCalcFresh(false); } else if (!calcDisplay.includes(".")) setCalcDisplay(calcDisplay + "."); return; }
    if (key === "AC") { setCalcDisplay("0"); setCalcStored(null); setCalcPending(null); setCalcFresh(true); return; }
    if (key === "DEL") { setCalcDisplay(calcDisplay.length > 1 && calcDisplay !== "Error" ? calcDisplay.slice(0, -1) : "0"); return; }
    if (key === "±") { setNumber(-value); return; }
    if (key === "π") { setNumber(Math.PI); return; }
    if (key === "M+") { setCalcMemory(calcMemory + value); return; }
    if (key === "MR") { setNumber(calcMemory); return; }
    if (key === "MC") { setCalcMemory(0); return; }
    const angle = calcDegrees ? value * Math.PI / 180 : value;
    const unary: Record<string, () => number> = {
      "√": () => Math.sqrt(value), "x²": () => value * value, "1/x": () => 1 / value,
      "sin": () => Math.sin(angle), "cos": () => Math.cos(angle), "tan": () => Math.tan(angle),
      "sin⁻¹": () => (Math.asin(value) * 180 / Math.PI), "cos⁻¹": () => (Math.acos(value) * 180 / Math.PI),
      "tan⁻¹": () => (Math.atan(value) * 180 / Math.PI), "log": () => Math.log10(value), "ln": () => Math.log(value),
      "eˣ": () => Math.exp(value), "10ˣ": () => 10 ** value, "n!": () => { const n=Math.floor(value); if(n<0||n>170)return NaN; let out=1; for(let i=2;i<=n;i++)out*=i; return out; }
    };
    if (unary[key]) { setNumber(unary[key]()); return; }
    if (["+", "−", "×", "÷", "xʸ"].includes(key)) { setCalcStored(value); setCalcPending(key); setCalcFresh(true); return; }
    if (key === "=" && calcPending && calcStored !== null) {
      const a=calcStored,b=value;
      const out=calcPending==="+"?a+b:calcPending==="−"?a-b:calcPending==="×"?a*b:calcPending==="÷"?a/b:a**b;
      setNumber(out); setCalcStored(null); setCalcPending(null);
    }
  };

  const start = async () => {
    if (alreadyAttempted || checkingAttempt || !exam || !paperChoice) return;
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      setSecurityNotice("Fullscreen permission is required. Allow fullscreen and start the test again.");
      return;
    }
    setSecurityNotice("");
    setSecurityViolation(false);
    setAttemptSaved(false);
    setShowInstructions(false);
    const shuffled = ["Mathematics", "Physics", "Chemistry"].flatMap(subject =>
      shuffleArray(available.filter(item => item.subject === subject)).map(shuffleQuestionOptions)
    );
    setPaper(shuffled);
    setAnswers({});
    setMarked([]);
    setCurrent(0);
    setSeconds(3 * 60 * 60);
    setSubmitted(false);
    setStarted(true);
    setShowResult(false);
  };

  if (!desktopAllowed) return <section style={{ maxWidth: 680, margin: "40px auto", ...card }}>
    <h1 style={{ fontFamily: "Manrope", fontSize: 30 }}>Use a desktop or laptop</h1>
    <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>MOCKisEJEE mock examinations are available only in a desktop or laptop browser with a screen width of at least 900px. Please open this page on a PC or laptop.</p>
  </section>;

  if (!exam) return <section style={{ maxWidth: 900, margin: "20px auto" }}>
    <p className="section-kicker">MOCK EXAMINATION · LIVE QUESTION BANK</p>
    <h1 style={{ fontFamily: "Manrope", fontSize: 36, margin: "10px 0" }}>Choose your examination</h1>
    <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>Choose a full-length paper. Each paper contains 75 questions: 25 Mathematics, 25 Physics and 25 Chemistry.</p>
    {loadError ? <div style={{ ...card, borderColor: "#c07824", marginTop: 18 }}><strong>Question database error</strong><p style={{ color: "var(--muted)" }}>{loadError}</p></div> : null}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 16, marginTop: 24 }}>
      {(["JEE Main", "JEE Advanced"] as const).map(name => {
        const count = questions.filter(q => q.exam === name).length;
        return <article key={name} style={{ ...card }}>
          <span className="section-kicker">QUESTION BANK MOCK</span><h2 style={{ margin: "12px 0" }}>{name}</h2>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>{count} questions available across the paper library</p>
          <p style={{ color: "var(--muted)", fontSize: 13 }}>75 questions per paper · 300 marks · 3 hours · +4 / −1 marking.</p>
          <button disabled={count === 0} onClick={() => { setExam(name); setPaperChoice(null); }} style={{ ...button, opacity: count === 0 ? .5 : 1, cursor: count === 0 ? "not-allowed" : "pointer" }}>{count ? "Choose paper" : "Waiting for questions"} <ArrowRight size={15}/></button>
        </article>;
      })}
    </div>
    <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 20 }}>Paper labels identify MOCKisEJEE practice sets; no sidewise source or paper-reference labels are shown with questions.</p>
  </section>;

  if (exam && !paperChoice && !started && !submitted && !showResult) {
    const paperNames = [...new Set(questions.filter(item => item.exam === exam && item.paper).map(item => item.paper as string))];
    return <section style={{ maxWidth: 900, margin: "20px auto" }}>
      <p className="section-kicker">{exam.toUpperCase()} · MOCK LIBRARY</p>
      <h1 style={{ fontFamily: "Manrope", fontSize: 34, margin: "10px 0" }}>Choose a paper</h1>
      
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 16, marginTop: 22 }}>
        {paperNames.map((name, index) => {
          const list = questions.filter(item => item.exam === exam && item.paper === name);
          const counts = ["Mathematics","Physics","Chemistry"].map(subject => list.filter(item => item.subject === subject).length);
          return <article key={name} style={card}>
            <span className="section-kicker">FULL-LENGTH MOCK · 2026</span>
            <h2 style={{ margin: "12px 0" }}>{name.includes("03") ? "Mock Paper 03" : name.includes("02") ? "Mock Paper 02" : "Mock Paper 01"}</h2>
            <p style={{ color: "var(--muted)", fontSize: 14 }}>75 questions · 300 marks · 3 hours</p>
            <p style={{ color: "var(--muted)", fontSize: 13 }}>Mathematics {counts[0]} · Physics {counts[1]} · Chemistry {counts[2]}</p>
            <button disabled={list.length !== 75 || counts.some(count => count !== 25)} onClick={() => setPaperChoice(name)} style={{ ...button, opacity: list.length !== 75 || counts.some(count => count !== 25) ? .5 : 1 }}>Select paper <ArrowRight size={15}/></button>
          </article>;
        })}
      </div>
      <button onClick={() => setExam(null)} style={{ ...button, marginTop: 18, background: "var(--soft)", color: "var(--text)" }}><ArrowLeft size={15}/> Back to examinations</button>
    </section>;
  }

  if (!started && !submitted && !showResult) return <section style={{ maxWidth: 760, margin: "20px auto", ...card }}>
    <p className="section-kicker">{exam.toUpperCase()} · {paperChoice}</p><h1 style={{ fontFamily: "Manrope", fontSize: 32 }}>Review test setup</h1>
    <div style={{display:"flex",gap:8,borderBottom:"1px solid var(--line)",paddingBottom:12,marginTop:18,marginBottom:18}}>
      <button onClick={()=>setShowReviewPaper(false)} style={{...button,background:showReviewPaper?"var(--soft)":"var(--primary)",color:showReviewPaper?"var(--text)":"#fff"}}>Test setup</button>
      <button disabled={!alreadyAttempted} onClick={()=>setShowReviewPaper(true)} style={{...button,background:showReviewPaper?"var(--primary)":"var(--soft)",color:showReviewPaper?"#fff":"var(--text)",opacity:alreadyAttempted?1:.45,cursor:alreadyAttempted?"pointer":"not-allowed"}}>Review paper</button>
    </div>
    {showReviewPaper && alreadyAttempted ? <div>
      <h2 style={{fontFamily:"Manrope",fontSize:25}}>Review paper</h2>
      <p style={{color:"var(--muted)",fontSize:13}}>Green = correct answer · Yellow = your incorrect answer.</p>
      {!reviewAttempt || reviewAttempt.question_snapshot.length===0 ? <p style={{color:"var(--muted)"}}>Saved review data is not available for this paper.</p> : reviewAttempt.question_snapshot.map((item,index)=>{
        const given=reviewAttempt.answers[item.id];
        const correct=item.correct_answer;
        const isCorrect=sameAnswer(given,correct);
        const selectedValues=Array.isArray(given)?given:given===undefined?[]:[given];
        const correctValues=Array.isArray(correct)?correct:correct===null?[]:[correct];
        return <article key={item.id} style={{border:"1px solid var(--line)",borderRadius:12,padding:16,marginBottom:12}}>
          <strong>{index+1}. {item.subject} · {item.chapter}</strong>
          <p style={{whiteSpace:"pre-wrap",lineHeight:1.65}}>{item.question_text}</p>
          {item.options?.length ? <div style={{display:"grid",gap:7}}>{item.options.map(option=>{
            const chosen=selectedValues.includes(option.label);
            const answer=correctValues.includes(option.label);
            const background=answer?"#d9f3e7":chosen?"#fff0c2":"var(--soft)";
            const color=answer?"#11633f":chosen?"#76520a":"var(--text)";
            return <div key={option.label} style={{padding:10,borderRadius:8,background,color,border:chosen&&!answer?"1px solid #d4a52e":"1px solid transparent"}}><strong>{option.label}.</strong> {option.text} {chosen?"· Your answer":""} {answer?"· Correct answer":""}</div>;
          })}</div> : <div style={{fontSize:14}}><p>Your answer: <strong>{given===undefined?"Not answered":Array.isArray(given)?given.join(", "):given}</strong></p><p>Correct answer: <strong>{correct===null?"Answer key unavailable":Array.isArray(correct)?correct.join(", "):correct}</strong></p></div>}
          <p style={{fontWeight:700,color:given===undefined?"var(--muted)":correct===null?"var(--muted)":isCorrect?"#16845f":"#b17a12"}}>{given===undefined?"Not answered":correct===null?"Answer key unavailable":isCorrect?"Correct":"Incorrect"}</p>
          {item.solution?<p style={{whiteSpace:"pre-wrap",color:"var(--muted)",fontSize:13}}>Solution: {item.solution}</p>:null}
        </article>;
      })}
    </div> : <>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 12, margin: "20px 0" }}>
      <div style={{ background: "var(--soft)", borderRadius: 10, padding: 15 }}><strong>{available.length}</strong><p style={{ margin: "5px 0 0", color: "var(--muted)", fontSize: 13 }}>Questions included</p></div>
      <div style={{ background: "var(--soft)", borderRadius: 10, padding: 15 }}><strong>3 hours</strong><p style={{ margin: "5px 0 0", color: "var(--muted)", fontSize: 13 }}>Timer duration</p></div>
    </div>
    <ul style={{ color: "var(--muted)", lineHeight: 1.9, paddingLeft: 22 }}><li>Each student can start this paper only once.</li><li>Use the question palette to navigate and mark questions for review.</li><li>Marking is +4 / −1.</li><li>Completed results and topic analysis are saved securely to your student account.</li><li>Switching tabs or exiting fullscreen forfeits your one allowed attempt.</li></ul>
    {checkingAttempt ? <p style={{color:"var(--muted)"}}>Checking your attempt history…</p> : alreadyAttempted ? <div role="alert" style={{marginTop:14,padding:14,borderRadius:10,background:"#7a2929",color:"#fff"}}>You have already submitted this paper. Review is available, but another attempt is not allowed.</div> : null}
    {securityNotice && !securityViolation ? <div role="alert" style={{marginTop:14,padding:14,borderRadius:10,background:"#7a2929",color:"#fff"}}>{securityNotice}</div> : null}
    <div style={{ display: "flex", gap: 10, marginTop: 24, flexWrap: "wrap" }}><button onClick={() => { setExam(null); setPaperChoice(null); }} style={{ ...button, background: "var(--soft)", color: "var(--text)" }}><ArrowLeft size={15}/> Back</button><button disabled={alreadyAttempted || checkingAttempt || attemptCheckFailed} onClick={() => setShowInstructions(true)} style={{...button,opacity: alreadyAttempted || checkingAttempt || attemptCheckFailed ? 0.5 : 1,cursor:alreadyAttempted||checkingAttempt||attemptCheckFailed?"not-allowed":"pointer"}}>{checkingAttempt?"Checking…":alreadyAttempted?"Already attempted":attemptCheckFailed?"Verification unavailable":"Read instructions & start"} <ArrowRight size={15}/></button></div>
    {securityNotice && securityViolation ? <div role="alert" style={{marginTop:16,padding:14,borderRadius:10,background:"#7a2929",color:"#fff"}}><ShieldAlert size={18}/> {securityNotice}</div> : null}
    {showInstructions ? <div role="dialog" aria-modal="true" aria-labelledby="exam-instructions-title" style={{position:"fixed",inset:0,zIndex:1000,background:"rgba(3,8,20,.82)",display:"grid",placeItems:"center",padding:20}}>
      <div style={{...card,maxWidth:620,width:"100%",maxHeight:"85vh",overflowY:"auto"}}>
        <p className="section-kicker">IMPORTANT · READ BEFORE STARTING</p><h2 id="exam-instructions-title" style={{fontFamily:"Manrope",fontSize:27}}>Exam rules & anti-cheating policy</h2>
        <p style={{color:"var(--muted)",lineHeight:1.65}}>Starting this mock test means you have read and accepted the following rules.</p>
        <ol style={{color:"var(--muted)",lineHeight:1.85,paddingLeft:22}}>
          <li><strong>One attempt only:</strong> Each student may submit each mock paper only once. After submission, the result and correct answers are available for review, but the paper cannot be attempted again.</li>
          
          <li><strong>Fullscreen required:</strong> Remain in fullscreen and keep this exam window active for the entire test.</li>
          <li><strong>No tab switching:</strong> Do not switch tabs, minimise the browser, change windows or leave the exam page. A detected tab switch or loss of fullscreen forfeits the attempt and discards your answers. You will not be allowed to retake that paper.</li>
          <li><strong>No refresh or closing:</strong> Do not refresh the page, close the tab/browser or navigate away. Your answers may be lost and the active test cannot be resumed.</li>
          <li><strong>Anti-cheating restrictions:</strong> Copy, cut, paste, text selection, dragging, right-click/context menu and common browser/developer keyboard shortcuts are blocked while the exam is active. Do not try to bypass these restrictions.</li>
          <li><strong>Time limit:</strong> You have 3 hours. The test submits automatically when the timer reaches zero.</li>
          <li><strong>Navigation:</strong> Use the question palette to move between questions and mark questions for review. Your selected answers are kept during the active attempt.</li>
          <li><strong>Marking scheme:</strong> +4 for a correct answer and −1 for an incorrect answer, unless a question displays a different marking value. Unanswered questions receive zero.</li>
          <li><strong>Submission and results:</strong> You may submit before the timer ends. Once submitted, review your score and subject/chapter performance. Submission is final.</li>
          <li><strong>Technical readiness:</strong> Use a stable internet connection and reliable power supply. Do not close or reload the browser during the exam.</li>
        </ol>
        <p style={{fontSize:12,color:"var(--muted)"}}>Anti-cheat checks are browser-based deterrents, not guaranteed proctoring. They cannot reliably detect every form of cheating, another device, operating-system screenshots or external recording. Do not assume those actions are technically blocked.</p>
        <div style={{display:"flex",justifyContent:"flex-end",gap:10,flexWrap:"wrap"}}><button onClick={()=>setShowInstructions(false)} style={{...button,background:"var(--soft)",color:"var(--text)"}}>Go back</button><button onClick={start} style={button}>I understand — enter fullscreen <ArrowRight size={15}/></button></div>
      </div>
    </div> : null}
    </>}
  </section>;

  if (submitted || showResult) return <section style={{ maxWidth: 820, margin: "20px auto", ...card }}>
    {securityNotice ? <div role="alert" style={{ padding: 14, borderRadius: 10, background: "#7a2929", color: "#fff", marginBottom: 16 }}>{securityNotice}</div> : null}
    <CheckCircle2 size={34} color="#16a477"/><p className="section-kicker">MOCK COMPLETED</p><p style={{fontSize:12,color:"var(--muted)"}}>{attemptSaved ? "Result saved to your student account." : "Saving your result to your account…"}</p><h1 style={{ fontFamily: "Manrope", fontSize: 34 }}>Your result</h1>
    <div style={{ fontSize: 42, fontWeight: 800, margin: "12px 0" }}>{paper.some(item => item.correct_answer === null) ? "Pending" : result.score} <span style={{ fontSize: 16, color: "var(--muted)" }}>{paper.some(item => item.correct_answer === null) ? "answer-key scoring" : "marks"}</span></div>
    <p style={{ color: "var(--muted)" }}>Correct: {result.correct} · Incorrect: {result.incorrect} · Attempted: {result.attempted} / {paper.length}{paper.some(item => item.correct_answer === null) ? " · Answer key not provided; score is unavailable" : ""}</p>
    {paper.map((item, i) => <div key={item.id} style={{ borderTop: "1px solid var(--line)", padding: "16px 0" }}>
      <strong>{i + 1}. {item.subject} · {item.chapter}</strong><p style={{ margin: "7px 0", fontSize: 14, whiteSpace: "pre-wrap" }}>{item.question_text}</p>
      <p style={{ fontSize: 13, color: sameAnswer(answers[item.id], item.correct_answer) ? "#15966e" : answers[item.id] === undefined ? "var(--muted)" : "#c07824" }}>{answers[item.id] === undefined ? "Not attempted" : item.correct_answer === null ? "Answer key pending" : sameAnswer(answers[item.id], item.correct_answer) ? "Correct" : "Incorrect"}{item.correct_answer === null ? "" : ` · Correct answer: ${Array.isArray(item.correct_answer) ? item.correct_answer.join(", ") : item.correct_answer}`}</p>
      {item.solution ? <p style={{ fontSize: 13, color: "var(--muted)", whiteSpace: "pre-wrap" }}>{item.solution}</p> : null}
    </div>)}
    <button style={button} onClick={() => { setExam(null); setPaperChoice(null); setStarted(false); setSubmitted(false); setShowResult(false); }}> <RotateCcw size={15}/> Back to mock selection</button>
  </section>;

  if (!q) return null;
  const isMulti = /multiple|select_all|multi/i.test(q.question_type);
  const selected = answers[q.id];
  const setAnswer = (value: SavedAnswer) => setAnswers(old => ({ ...old, [q.id]: value }));
  return <section onContextMenu={e => e.preventDefault()} style={{ maxWidth: 1000, margin: "10px auto", userSelect: "none", WebkitUserSelect: "none" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
      <div><p className="section-kicker">{exam.toUpperCase()} · {paperChoice}</p><h1 style={{ fontFamily: "Manrope", fontSize: 28, margin: "6px 0" }}>Practice test</h1></div>
      <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}><div style={{ ...card, padding: "12px 18px", display: "flex", alignItems: "center", gap: 8, color: seconds < 300 ? "#d44" : "var(--text)" }}><Clock3 size={18}/><strong>{time}</strong></div><button onClick={()=>setCalculatorOpen(v=>!v)} style={button}>Calculator</button></div>
    </div>
    {calculatorOpen ? <div style={{ ...card, marginBottom:16, maxWidth:520 }}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12}}><strong>NTA-style scientific calculator</strong><button onClick={()=>setCalcDegrees(v=>!v)} style={{...button,padding:"7px 12px",background:"var(--soft)",color:"var(--text)"}}>{calcDegrees?"DEG":"RAD"}</button></div>
      <div aria-live="polite" style={{margin:"12px 0",padding:"14px 12px",borderRadius:8,background:"var(--soft)",fontSize:24,textAlign:"right",fontFamily:"monospace",overflow:"hidden"}}>{calcDisplay}</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,minmax(0,1fr))",gap:7}}>
        {["MC","MR","M+","DEL","AC","sin","cos","tan","√","x²","sin⁻¹","cos⁻¹","tan⁻¹","log","ln","π","eˣ","10ˣ","1/x","n!","7","8","9","÷","xʸ","4","5","6","×","−","1","2","3","+","±","0",".","="].map(key=><button key={key} onClick={()=>calculatorKey(key)} style={{...button,justifyContent:"center",padding:"11px 4px",minWidth:0,background:["AC","DEL"].includes(key)?"#9b4545":["="].includes(key)?"#16845f":["+","−","×","÷","xʸ"].includes(key)?"#526b9b":"var(--soft)",color:["AC","DEL","="].includes(key)||["+","−","×","÷","xʸ"].includes(key)?"#fff":"var(--text)"}}>{key}</button>)}
      </div>
      <p style={{fontSize:11,color:"var(--muted)",marginBottom:0}}>Scientific functions, memory, factorial and DEG/RAD mode. For practice use; the exact NTA interface may vary by exam session.</p>
    </div>:null}
    <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>
      {subjects.map((subject)=>{const first=paper.findIndex(item=>item.subject===subject.key);const count=paper.filter(item=>item.subject===subject.key).length;return <button key={subject.key} onClick={()=>setCurrent(first<0?0:first)} style={{...button,background:activeSubject===subject.key?"var(--primary)":"var(--soft)",color:activeSubject===subject.key?"#fff":"var(--text)",border:activeSubject===subject.key?"2px solid var(--primary)":"1px solid var(--line)"}}>{subject.label} <span style={{fontSize:11,opacity:.85}}>({count})</span></button>})}
    </div>
    {violationPrompt ? <div role="alertdialog" aria-modal="true" aria-labelledby="violation-title" style={{position:"fixed",inset:0,zIndex:2000,background:"rgba(3,8,20,.82)",display:"grid",placeItems:"center",padding:20}}>
      <div style={{...card,maxWidth:520,width:"100%"}}>
        <ShieldAlert size={30} color="#c07824"/>
        <h2 id="violation-title" style={{fontFamily:"Manrope",fontSize:24}}>Are you sure you want to leave the test?</h2>
        <p style={{color:"var(--muted)",lineHeight:1.65}}>The required action will mark your test as SUBMITTED. You will be able to review your answers, but you cannot attempt this paper again. The exam clock continues running.</p>
        <p style={{fontWeight:700}}>Are you sure you want to continue?</p>
        <div style={{display:"flex",justifyContent:"flex-end",gap:10,flexWrap:"wrap",marginTop:18}}>
          <button style={{...button,background:"var(--soft)",color:"var(--text)"}} onClick={async()=>{setViolationPrompt(null);if(!document.fullscreenElement){try{await document.documentElement.requestFullscreen();}catch{setSecurityNotice("Please return to fullscreen to continue the test.");}}}}>No, return to test</button>
          <button style={{...button,background:"#a33131"}} onClick={()=>{setViolationPrompt(null);void completeAttempt();if(document.fullscreenElement)void document.exitFullscreen().catch(()=>undefined);}}>Yes, submit test</button>
        </div>
      </div>
    </div> : null}
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 230px", gap: 16, alignItems: "start" }}>
      <article style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", color: "var(--muted)", fontSize: 12, gap: 8, flexWrap: "wrap" }}><span>{activeSubject} · Question {sectionQuestions.findIndex(x => x.index === current) + 1} of 25 · 300 marks total</span><span>{q.subject} · {q.chapter}</span><span>+{q.marks_positive ?? 4} / -{Math.abs(q.marks_negative ?? 0)}</span></div>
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
        <strong>{activeSubject} · Question palette</strong><p style={{ color: "var(--muted)", fontSize: 12 }}>Answered {sectionAnswered} / 25 · Review {sectionQuestions.filter(x => marked.includes(x.item.id)).length}</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 7, margin: "14px 0" }}>{sectionQuestions.map(({item,index}, i) => <button key={item.id} onClick={() => setCurrent(index)} style={{ height: 34, borderRadius: 7, border: index === current ? "2px solid var(--primary)" : "1px solid var(--line)", background: marked.includes(item.id) ? "#7654a8" : answers[item.id] !== undefined ? "#167b61" : "var(--soft)", color: "#fff", fontWeight: 700, cursor: "pointer" }}>{i + 1}</button>)}</div>
        <button onClick={() => setMarked(old => old.includes(q.id) ? old.filter(x => x !== q.id) : [...old, q.id])} style={{ ...button, width: "100%", justifyContent: "center", background: "var(--soft)", color: "var(--text)", marginBottom: 9 }}><Flag size={14}/>{marked.includes(q.id) ? "Unmark review" : "Mark for review"}</button>
        <button onClick={() => { if (window.confirm("Submit this mock test now? You will be able to review questions and correct answers, but you cannot attempt this paper again.")) void completeAttempt(); }} style={{ ...button, width: "100%", justifyContent: "center", background: "#16845f" }}>Submit test</button>
      </aside>
    </div>
  </section>;
}
