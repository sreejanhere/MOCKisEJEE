import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import MockExamClient, { type MockQuestion } from "./mock-exam-client";
import { starterMockPaper } from "./mock-paper";
import { starterMockPaper2 } from "./mock-paper-2";

export default async function MockExamsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data, error } = await supabase.from("questions").select("id, exam, year, paper, subject, chapter, topic, question_type, question_text, options, correct_answer, solution, marks_positive, marks_negative, source_label").eq("is_published", true).eq("is_verified", true).order("year", { ascending: false });
  const databaseQuestions = (data ?? []) as MockQuestion[];
  const questions = databaseQuestions.length >= 75 ? databaseQuestions : [...starterMockPaper, ...starterMockPaper2];
  return <main className="dashboard-page" style={{minHeight:"100vh",padding:"24px 0 60px"}}>
    <div className="wrap">
      <Link href="/dashboard" style={{display:"inline-flex",alignItems:"center",gap:8,color:"var(--muted)",fontSize:13,marginBottom:28}}><ArrowLeft size={16}/> Back to dashboard</Link>
      <MockExamClient questions={questions} loadError={error?.message ?? null} />
    </div>
  </main>;
}