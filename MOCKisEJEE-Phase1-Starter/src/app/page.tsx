import ThemeToggle from "@/components/theme-toggle";
import Link from "next/link";
import { ArrowRight, Atom, BookOpenCheck, BrainCircuit, ChartNoAxesCombined, Clock3, GraduationCap, ShieldCheck, Sparkles, Target } from "lucide-react";

const features = [
  { icon: BookOpenCheck, title: "Authentic PYQ library", desc: "Organised by exam, year, subject and chapter. Official-source verification is built into the workflow." },
  { icon: BrainCircuit, title: "Fresh mock papers", desc: "Blueprint-driven paper generation designed to balance topics, question types and difficulty." },
  { icon: ChartNoAxesCombined, title: "Useful performance insights", desc: "Track accuracy, time management, subject performance and topics that need revision." },
];

export default function Home() {
  return (
    <main>
      <nav className="nav wrap">
        <Link href="/" className="brand"><span className="brand-mark"><Atom size={21}/></span><span>MOCKis<span className="brand-accent">EJEE</span><small>JEE 2027 PREPARATION</small></span></Link>
        <div className="nav-links"><a href="#features">Features</a><a href="#exams">Examinations</a><ThemeToggle/><Link className="nav-login" href="/login">Sign in <ArrowRight size={15}/></Link></div>
      </nav>

      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14}/> YOUR JEE 2027 PRACTICE SPACE</div>
          <h1>Prepare smarter.<br/><span>Attempt stronger.</span></h1>
          <p className="hero-text">A focused, free preparation platform for JEE Main and JEE Advanced. Practise with structured question banks, realistic mock tests and meaningful performance reviews.</p>
          <div className="hero-actions"><Link href="/login" className="button button-primary">Get started <ArrowRight size={17}/></Link><a href="#exams" className="button button-ghost">Explore exams</a></div>
          <div className="trust-line"><ShieldCheck size={16}/> Free to use · English · Main + Advanced</div>
        </div>
        <div className="hero-visual" aria-label="Mock test preview">
          <div className="visual-glow"/>
          <div className="exam-card">
            <div className="exam-card-top"><span className="live-dot"/> MOCK TEST PREVIEW <span className="dots">•••</span></div>
            <div className="exam-title">JEE Main · Paper 1</div>
            <div className="exam-sub">Physics, Chemistry & Mathematics</div>
            <div className="stats-row"><div><strong>180</strong><small>Minutes</small></div><div><strong>300</strong><small>Max marks</small></div><div><strong>75</strong><small>Questions*</small></div></div>
            <div className="progress-label"><span>Paper structure</span><span>3 subjects</span></div>
            <div className="subject-bars"><i/><i/><i/></div>
            <div className="subject-legend"><span><b className="blue"/>Physics</span><span><b className="violet"/>Chemistry</span><span><b className="teal"/>Maths</span></div>
            <div className="preview-note">*Illustrative preview; exam configuration will follow the applicable official bulletin.</div>
          </div>
          <div className="floating-chip chip-one"><Target size={16}/> Topic-wise practice</div>
          <div className="floating-chip chip-two"><Clock3 size={16}/> Timed simulations</div>
        </div>
      </section>

      <section className="exam-strip wrap" id="exams">
        <div><span className="section-kicker">CHOOSE YOUR TRACK</span><h2>One destination. Both JEE exams.</h2></div>
        <div className="exam-options">
          <article className="exam-option"><div className="option-icon blue-bg"><GraduationCap/></div><div><h3>JEE Main 2027</h3><p>Full-length mocks, PYQs and chapter-wise practice.</p><span className="status-pill status-live">PYQ and MOCK tests Live</span></div><ArrowRight className="option-arrow"/></article>
          <article className="exam-option"><div className="option-icon violet-bg"><Atom/></div><div><h3>JEE Advanced 2027</h3><p>Two-paper simulations and varied question formats.</p><span className="status-pill">Coming Soon! Stay tuned</span></div><ArrowRight className="option-arrow"/></article>
        </div>
      </section>

      <section className="features-section" id="features"><div className="wrap"><div className="section-kicker">BUILT FOR SERIOUS PRACTICE</div><h2>More than a question collection.</h2><p className="section-intro">A reliable practice workflow, from your first question to your post-test analysis.</p><div className="feature-grid">{features.map((f) => <article className="feature-card" key={f.title}><div className="feature-icon"><f.icon size={22}/></div><h3>{f.title}</h3><p>{f.desc}</p></article>)}</div></div></section>

      <section className="good-luck-section" aria-label="JEE Main good luck message">
        <div className="good-luck-inner">
          <h2>ALL THE BEST BACCHOO!</h2>
          <p>For 2027 JEE Mains</p>
        </div>
      </section>

      <section className="cta wrap"><div><span className="section-kicker">YOUR NEXT ATTEMPT STARTS HERE</span><h2>Build consistency.<br/>Measure your progress.</h2><p>Set up your account to keep your preparation journey in one place.</p></div><Link href="/login" className="button button-primary">Create free account <ArrowRight size={17}/></Link></section>
      <footer className="footer wrap"><span>© 2026 MOCKisEJEE · Independent JEE preparation project</span><span>Not affiliated with NTA or IITs.</span></footer>
    </main>
  );
}
