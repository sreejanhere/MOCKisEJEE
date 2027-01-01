import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BookOpen, FileText, Download, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import PyqLibrary, { type Question } from "./pyq-library";
import styles from "./pyq.module.css";

export const dynamic = "force-dynamic";

type PaperFile = { name: string; url: string; size: number | null; updatedAt: string | null };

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

  const { data: files, error: storageError } = await supabase.storage
    .from("JEE 2026 PYQ")
    .list("", { limit: 100, sortBy: { column: "name", order: "asc" } });

  const papers: PaperFile[] = (files ?? [])
    .filter(file => file.name.toLowerCase().endsWith(".pdf"))
    .map(file => ({
      name: file.name,
      url: supabase.storage.from("JEE 2026 PYQ").getPublicUrl(file.name).data.publicUrl,
      size: file.metadata?.size ?? null,
      updatedAt: file.updated_at ?? null,
    }));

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
        <p>Browse official paper PDFs and practice verified JEE Main and JEE Advanced questions.</p>
        <div className={styles.stats}><strong>{questions.length}</strong><span>verified questions available</span></div>
      </section>

      <section style={{margin:"0 0 36px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap",marginBottom:14}}>
          <div><p className={styles.kicker}>OFFICIAL PAPER ARCHIVE</p><h2 style={{fontSize:24,margin:"5px 0"}}>JEE Main 2026 · Question papers</h2></div>
          <span style={{color:"var(--muted)",fontSize:13}}>{papers.length} PDFs uploaded</span>
        </div>
        {storageError ? <section className={styles.notice}><strong>Paper list could not be loaded.</strong><p>Check the public storage listing policy and refresh this page.</p><small>{storageError.message}</small></section> : papers.length ? (
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:12}}>
            {papers.map(paper => <article key={paper.name} style={{border:"1px solid #2b3b56",background:"#111d30",color:"#f4f6ff",borderRadius:13,padding:16,display:"flex",gap:12,alignItems:"center"}}>
              <div style={{width:42,height:46,borderRadius:9,background:"#1d2c48",color:"#9eb1ff",display:"grid",placeItems:"center",flexShrink:0}}><FileText size={21}/></div>
              <div style={{minWidth:0,flex:1}}>
                <strong style={{display:"block",fontSize:13,lineHeight:1.45,overflowWrap:"anywhere",color:"#f4f6ff"}}>{paper.name.replace(/\.pdf$/i,"")}</strong>
                <small style={{color:"var(--muted)"}}>{paper.size ? (paper.size/1024/1024).toFixed(2)+" MB" : "PDF document"}</small>
                <div style={{display:"flex",gap:14,marginTop:9,fontSize:13}}>
                  <a href={paper.url} target="_blank" rel="noreferrer" style={{display:"inline-flex",alignItems:"center",gap:5,color:"#9eb1ff",fontWeight:700}}>Open PDF <ExternalLink size={13}/></a>
                  <a href={paper.url} download style={{display:"inline-flex",alignItems:"center",gap:5,color:"#a9b8d8"}}>Download <Download size={13}/></a>
                </div>
              </div>
            </article>)}
          </div>
        ) : <div className={styles.empty}><h2>No PDF files found</h2><p>Upload the papers to the “JEE 2026 PYQ” bucket and refresh.</p></div>}
      </section>

      {error ? (
        <section className={styles.notice}><strong>Question database could not be loaded.</strong><p>Refresh after checking the Phase 2 SQL setup.</p><small>{error.message}</small></section>
      ) : <PyqLibrary questions={questions} />}
      <footer className={styles.footer}>MOCKisEJEE · Questions are published only after source and answer verification.</footer>
    </main>
  );
}
