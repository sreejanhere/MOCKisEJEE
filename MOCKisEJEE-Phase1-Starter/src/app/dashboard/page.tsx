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
  return <main className="dashboard-page"><nav className="nav wrap"><Link href="/dashboard" className="brand" aria-label="Student dashboard"><span className="brand-mark"><Atom size={21}/></span><span>MOCKis<span className="brand-accent">EJEE</span><small>STUDENT DASHBOARD</small></span></Link><div className="nav-actions"><ThemeToggle/><SignOutButton/></div></nav><section className="dashboard-content wrap"><div className="welcome"><span className="section-kicker">YOUR PREPARATION SPACE</span><h1>Welcome to MOCKisEJEE.</h1><p>Signed in as <strong>{user.email}</strong>. Your JEE preparation workspace is ready.</p></div><div className="dashboard-grid"><Link href="/mock-exams" className="dashboard-card dashboard-card-link"><div className="feature-icon"><Target/></div><h2>Mock examinations</h2><p>Start a timed starter mock for JEE Main or JEE Advanced and review your score.</p><span className="status-pill">Try starter mock <ArrowRight size={13}/></span></Link><Link href="/pyq" className="dashboard-card dashboard-card-link"><div className="feature-icon"><BookOpen/></div><h2>PYQ library</h2><p>Browse verified previous-year questions by examination, year, subject and chapter.</p><span className="status-pill">Open library <ArrowRight size={13}/></span></Link><article className="dashboard-card"><div className="feature-icon"><ChartNoAxesCombined/></div><h2>Performance analysis</h2><p>Track completed mock scores, subject accuracy and topics that need more revision.</p><span className="status-pill">View your progress</span></article></div><PerformanceDashboard userId={user.id}/><div className="dashboard-note"><Atom size={20}/><div><strong>Your preparation space is ready.</strong><p>Try a starter mock or browse the PYQ library. More exam features will be added in upcoming releases.</p></div><ArrowRight size={18}/></div></section></main>;
}