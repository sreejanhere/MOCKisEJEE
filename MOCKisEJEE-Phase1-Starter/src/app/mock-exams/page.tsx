import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import MockExamClient from "./mock-exam-client";

export default async function MockExamsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return <main className="dashboard-page" style={{minHeight:"100vh",padding:"24px 0 60px"}}>
    <div className="wrap">
      <Link href="/dashboard" style={{display:"inline-flex",alignItems:"center",gap:8,color:"var(--muted)",fontSize:13,marginBottom:28}}><ArrowLeft size={16}/> Back to dashboard</Link>
      <MockExamClient />
    </div>
  </main>;
}