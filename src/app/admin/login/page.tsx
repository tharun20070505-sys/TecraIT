"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {

  Eye,
  EyeOff,

  Loader2,

} from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requested = searchParams.get("from") ?? "";
  const redirectTarget = /^\/admin(?:\/[a-zA-Z0-9_-]+)*$/.test(requested) ? requested : "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(0);
  useEffect(() => {
    if (!remaining) return;
    const timer = window.setTimeout(() => setRemaining(n => n - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining]);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (remaining || loading) return;
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();

      if (res.status === 429) {
        setRemaining(Number(res.headers.get("Retry-After")) || 60);
        return;
      }
      if (res.status === 401) throw Error("Check your email and password, then try again.");
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed. Please verify credentials.");
      }

      // Successful login
      router.push(redirectTarget);
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unable to authenticate";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return <div className="portal-login">
    <form onSubmit={handleSubmit}>
      <Image src="/favicon.ico" width={48} height={48} unoptimized alt="Rathinam"/>
      <p className="portal-label">TECRA · Department of IT</p>
      <h1>Admin sign in</h1>
      <label htmlFor="admin-email">Email address</label>
      <input id="admin-email" type="email" autoComplete="username" autoCapitalize="none"
        required value={email} onChange={e => setEmail(e.target.value)}/>
      <label htmlFor="admin-password">Password</label>
      <div className="relative">
        <input id="admin-password" type={showPassword ? "text" : "password"} autoComplete="current-password"
          required value={password} onChange={e => setPassword(e.target.value)}/>
        <button type="button" aria-label={showPassword ? "Hide password" : "Show password"}
          onClick={() => setShowPassword(!showPassword)}>
          {showPassword ? <EyeOff size={19}/> : <Eye size={19}/>}
        </button>
      </div>
      {error && <p role="alert" className="portal-warning">{error}</p>}
      <button type="submit" disabled={loading || remaining > 0}>
        {remaining ? "Try again in " + Math.floor(remaining / 60) + ":" + String(remaining % 60).padStart(2, "0") :
          loading ? "Signing in…" : "Sign in"}
      </button>
      <Link href="/">Back to website</Link>
    </form>
  </div>;
}

export default function AdminLoginPage() {
  return <Suspense fallback={<Loader2 className="animate-spin"/>}><LoginForm/></Suspense>;
}
