import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import PyqLibrary, { type Question } from "./pyq-library";
import styles from "./pyq.module.css";

export const dynamic = "force-dynamic";

export default async function PyqPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("questions")
    .select("id, exam, year, paper, subject, chapter, topic, question_type, question_text, options, correct_answer, solution, marks_positive, marks_negative, source_label")
    .eq("is_published", true)
    .eq("is_verified", true)
    .order("year", { ascending: false });

  const questions = (data ?? []) as Question[];

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link href="/dashboard" className={styles.back}><ArrowLeft size={17}/> Dashboard</Link>
        <div className={styles.brand}><BookOpen size={21}/> MOCKis<span>EJEE</span></div>
        <span className={styles.topLabel}>PYQ LIBRARY</span>
      </header>
      <section className={styles.hero}>
        <p className={styles.kicker}>PHASE 2 · QUESTION BANK</p>
        <h1>Previous Year Questions</h1>
        <p>Practice verified JEE Main and JEE Advanced questions. Filter by exam, year, subject and chapter.</p>
        <div className={styles.stats}><strong>{questions.length}</strong><span>verified questions available</span></div>
      </section>
      {error ? (
        <section className={styles.notice}><strong>Database setup is not complete yet.</strong><p>Run the Phase 2 SQL setup in your Supabase project, then refresh this page.</p><small>Technical detail: {error.message}</small></section>
      ) : (
        <PyqLibrary questions={questions} />
      )}
      <footer className={styles.footer}>MOCKisEJEE · Questions are published only after source and answer verification.</footer>
    </main>
  );
}
