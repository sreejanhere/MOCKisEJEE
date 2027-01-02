import ThemeToggle from "@/components/theme-toggle";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Atom, BookOpen, ChartNoAxesCombined, Target } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "./sign-out-button";
import PerformanceDashboard from "./performance-dashboard";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const studentName = typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name.trim() ? user.user_metadata.full_name.trim() : (user.email?.split("@")[0] ?? "Student");
  const quotes = ["Small, consistent steps today create extraordinary results tomorrow.", "Your progress is built one focused question at a time. Keep going.", "You do not need to be perfect today. You need to be a little better than yesterday.", "Every mistake is feedback. Learn from it, revise, and return stronger.", "Stay curious, stay disciplined, and trust the work you put in."];
  const dailyQuote = quotes[Math.floor(Math.random() * quotes.length)];
  const { data: attemptRows, error: attemptsError } = await supabase.from("mock_attempts").select("attempt_id, exam, paper_name, completed_at, score, max_score, attempted, correct, incorrect, unanswered, duration_seconds, answers, question_snapshot").eq("user_id", user.id).order("completed_at", { ascending: false }).limit(100);
  const initialAttempts = (attemptRows ?? []).map(row => ({
    id: row.attempt_id, exam: row.exam, paperName: row.paper_name,
    completedAt: row.completed_at, score: Number(row.score), maxScore: Number(row.max_score),
    attempted: row.attempted, correct: row.correct, incorrect: row.incorrect,
    unanswered: row.unanswered, durationSeconds: row.duration_seconds,
    answers: row.answers, questionSnapshot: row.question_snapshot
  }));
  return <main className="dashboard-page"><nav className="nav wrap"><Link href="/dashboard" className="brand" aria-label="Student dashboard"><span className="brand-mark"><Atom size={21}/></span><span>MOCKis<span className="brand-accent">EJEE</span><small>STUDENT DASHBOARD</small></span></Link><div className="nav-actions"><ThemeToggle/><SignOutButton/></div></nav><section className="dashboard-content wrap"><div className="welcome-row"><div className="welcome"><span className="section-kicker">YOUR PREPARATION SPACE</span><h1>Welcome, {studentName}!</h1><p>Signed in as <strong>{user.email}</strong>. Your JEE preparation workspace is ready.</p><p className="welcome-quote">“{dailyQuote}”</p></div><img className="welcome-motivation" src="https://d2ol7oe51mr4n9.cloudfront.net/user_3LQDRuCt9dMY8m9KzPjKBALguCE/ecced372-daf8-456b-a3c5-6efa5958863a.webp" alt="Archer aiming at a JEE 2027 target" /></div><div className="dashboard-grid"><Link href="/mock-exams" className="dashboard-card dashboard-card-link"><div className="feature-icon"><Target/></div><h2>Mock examinations</h2><p>Start a timed starter mock for JEE Main or JEE Advanced and review your score.</p><span className="status-pill">Try starter mock <ArrowRight size={13}/></span></Link><Link href="/pyq" className="dashboard-card dashboard-card-link"><div className="feature-icon"><BookOpen/></div><h2>PYQ library</h2><p>Browse verified previous-year questions by examination, year, subject and chapter.</p><span className="status-pill">Open library <ArrowRight size={13}/></span></Link><a href="#performance-analysis" className="dashboard-card dashboard-card-link"><div className="feature-icon"><ChartNoAxesCombined/></div><h2>Performance analysis</h2><p>Track completed mock scores, subject accuracy and topics that need more revision.</p><span className="status-pill">View your progress <ArrowRight size={13}/></span></a></div><PerformanceDashboard initialAttempts={initialAttempts} historyError={attemptsError ? "The mock history table has not been set up yet. Run the SQL migration in the project’s supabase/migrations folder in your Supabase SQL Editor, then reload this page." : null}/><div className="dashboard-note"><Atom size={20}/><div><strong>Your preparation space is ready.</strong><p>Try a starter mock or browse the PYQ library. More exam features will be added in upcoming releases.</p></div><ArrowRight size={18}/></div></section></main>;
}