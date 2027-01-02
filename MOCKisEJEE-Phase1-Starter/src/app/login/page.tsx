"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Atom, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName.trim(), phone: phone.trim(), date_of_birth: dob }, emailRedirectTo: `${window.location.origin}/auth/callback` } });
        if (error) throw error;
        if (data.session) router.push("/dashboard");
        else setMessage("Account request received. Check your email for the confirmation message. Your name, phone number and date of birth will be available after confirmation.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }

  return <main className="auth-page"><Link href="/" className="back-link"><ArrowLeft size={16}/> Back to home</Link><section className="auth-card"><Link href="/" className="brand auth-brand"><span className="brand-mark"><Atom size={21}/></span><span>MOCKis<span className="brand-accent">EJEE</span><small>JEE 2027 PREPARATION</small></span></Link><div className="auth-heading"><h1>{mode === "signup" ? "Create your account" : "Welcome back"}</h1><p>{mode === "signup" ? "Save your attempts and track your preparation." : "Sign in to continue your preparation."}</p></div><div className="auth-tabs"><button className={mode === "signup" ? "active" : ""} onClick={() => { setMode("signup"); setMessage(""); setError(""); }}>Create account</button><button className={mode === "signin" ? "active" : ""} onClick={() => { setMode("signin"); setMessage(""); setError(""); }}>Sign in</button></div><form onSubmit={submit} className="auth-form">{mode === "signup" ? <><label>Full name<input type="text" autoComplete="name" required maxLength={100} value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your full name"/></label><label>Mobile number<input type="tel" autoComplete="tel" required pattern="[+]?[0-9 ()-]{8,18}" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210"/></label><label>Date of birth<input type="date" autoComplete="bday" required max={new Date().toISOString().slice(0,10)} value={dob} onChange={e => setDob(e.target.value)}/></label></> : null}<label>Email address<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<div className="password-wrap"><input type={showPassword ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} required value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters"/><button type="button" aria-label="Toggle password visibility" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label><button className="button button-primary auth-submit" disabled={busy}>{busy ? <LoaderCircle className="spin" size={17}/> : null}{mode === "signup" ? "Create free account" : "Sign in"} </button></form>{error && <p className="form-message error">{error}</p>}{message && <p className="form-message success">{message}</p>}<p className="auth-footnote">By continuing, you agree to use this platform responsibly. Your registration details are stored with your account.</p></section></main>;
}
