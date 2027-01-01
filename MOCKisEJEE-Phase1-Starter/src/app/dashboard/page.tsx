import ThemeToggle from "@/components/theme-toggle";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Atom, BookOpen, ChartNoAxesCombined, Target } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "./sign-out-button";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return <main className="dashboard-page"><nav className="nav wrap"><Link href="/" className="brand"><span className="brand-mark"><Atom size={21}/></span><span>MOCKis<span className="brand-accent">EJEE</span><small>STUDENT DASHBOARD</small></span></Link><div className="nav-actions"><ThemeToggle/><SignOutButton/></div></nav><section className="dashboard-content wrap"><div className="welcome"><span className="section-kicker">YOUR PREPARATION SPACE</span><h1>Welcome to MOCKisEJEE.</h1><p>Signed in as <strong>{user.email}</strong>. Your JEE preparation workspace is ready.</p></div><div className="dashboard-grid"><article className="dashboard-card"><div className="feature-icon"><Target/></div><h2>Mock examinations</h2><p>Full-length JEE Main and Advanced mock tests will appear here when the exam engine is released.</p><span className="status-pill">Phase 3 · Planned</span></article><Link href="/pyq" className="dashboard-card dashboard-card-link"><div className="feature-icon"><BookOpen/></div><h2>PYQ library</h2><p>Browse verified previous-year questions by examination, year, subject and chapter.</p><span className="status-pill">Phase 2 · Open library <ArrowRight size={13}/></span></Link><article className="dashboard-card"><div className="feature-icon"><ChartNoAxesCombined/></div><h2>Performance analysis</h2><p>Your attempt history, accuracy and topic-level insights will be available here.</p><span className="status-pill">Phase 5 · Planned</span></article></div><div className="dashboard-note"><Atom size={20}/><div><strong>Phase 2 is under development.</strong><p>Your PYQ library is now connected to the question database. Verified questions will appear as they are added.</p></div><ArrowRight size={18}/></div></section></main>;
}
