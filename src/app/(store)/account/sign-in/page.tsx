"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type Mode = "signin" | "signup" | "forgot";

function SignInInner() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = params.get("redirectTo") || "/account";

  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function go() {
    router.push(redirectTo);
    router.refresh();
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setNotice(null);
    setCode("");
    setNewPassword("");
    setCodeSent(false);
  }

  // The Neon Auth client throws on failure (and some methods instead return
  // { error }). Normalise both: resolve on success, throw otherwise.
  async function run(p: Promise<unknown>): Promise<unknown> {
    const res = (await p) as { error?: { message?: string } } | undefined;
    if (res && typeof res === "object" && "error" in res && res.error) throw res.error;
    return res;
  }

  function messageOf(err: unknown, fallback: string) {
    if (err && typeof err === "object" && "message" in err) {
      return String((err as { message?: string }).message) || fallback;
    }
    return fallback;
  }

  async function doSignIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await run(authClient.signIn.email({ email: email.trim(), password }));
      go();
    } catch (err) {
      setError(messageOf(err, "Email or password is incorrect."));
    } finally {
      setLoading(false);
    }
  }

  async function doSignUp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await run(authClient.signUp.email({ email: email.trim(), password, name: name.trim() }));
      // Signed up. If email confirmation is required there's no session yet.
      const session = (await authClient.getSession().catch(() => null)) as
        | { data?: { user?: unknown } }
        | null;
      if (session?.data?.user) {
        go();
        return;
      }
      setNotice("Account created. Check your email to confirm, then sign in.");
      switchMode("signin");
    } catch (err) {
      setError(messageOf(err, "Could not create your account. Try again."));
    } finally {
      setLoading(false);
    }
  }

  async function sendResetCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await run(authClient.emailOtp.sendVerificationOtp({ email: email.trim(), type: "forget-password" }));
      setCodeSent(true);
    } catch (err) {
      setError(messageOf(err, "Could not send the code. Try again."));
    } finally {
      setLoading(false);
    }
  }

  async function doReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await run(
        authClient.emailOtp.resetPassword({ email: email.trim(), otp: code.trim(), password: newPassword }),
      );
      setNotice("Password updated. Sign in with your new password.");
      switchMode("signin");
    } catch (err) {
      setError(messageOf(err, "That code didn't work. Check it and try again."));
    } finally {
      setLoading(false);
    }
  }

  const input =
    "w-full border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-3 text-sm outline-none focus:border-[var(--color-paper)]";
  const btn =
    "tracked w-full bg-[var(--color-paper)] py-3 text-xs text-[var(--color-ink)] hover:opacity-90 disabled:opacity-50";
  const label = "tracked mb-1 block text-[10px] text-[var(--color-muted)]";
  const linkBtn =
    "tracked text-[11px] text-[var(--color-muted)] hover:text-[var(--color-paper)]";

  const heading =
    mode === "signup" ? "Create Account" : mode === "forgot" ? "Reset Password" : "Sign In";
  const sub =
    mode === "signup"
      ? "Create an account to check out faster and track your orders."
      : mode === "forgot"
        ? codeSent
          ? `Enter the 6-digit code we emailed to ${email} and choose a new password.`
          : "Enter your email and we'll send you a code to reset your password."
        : "Sign in to your account.";

  return (
    <div className="mx-auto max-w-sm px-4 py-20 sm:px-6">
      <h1 className="display mb-2 text-center text-4xl">{heading}</h1>
      <p className="mb-8 text-center text-sm text-[var(--color-muted)]">{sub}</p>

      {notice && <p className="mb-4 text-center text-xs text-[var(--color-paper)]">{notice}</p>}

      {mode === "signin" && (
        <form onSubmit={doSignIn} className="space-y-4">
          <div>
            <label htmlFor="email" className={label}>Email</label>
            <input id="email" type="email" required autoFocus autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
          </div>
          <div>
            <label htmlFor="password" className={label}>Password</label>
            <input id="password" type="password" required autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <button type="submit" disabled={loading} className={btn}>
            {loading ? "Signing in…" : "Sign In"}
          </button>
          <div className="flex items-center justify-between pt-1">
            <button type="button" onClick={() => switchMode("signup")} className={linkBtn}>
              Create an account
            </button>
            <button type="button" onClick={() => switchMode("forgot")} className={linkBtn}>
              Forgot password?
            </button>
          </div>
        </form>
      )}

      {mode === "signup" && (
        <form onSubmit={doSignUp} className="space-y-4">
          <div>
            <label htmlFor="name" className={label}>Name</label>
            <input id="name" type="text" required autoFocus autoComplete="name"
              value={name} onChange={(e) => setName(e.target.value)} className={input} />
          </div>
          <div>
            <label htmlFor="email" className={label}>Email</label>
            <input id="email" type="email" required autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
          </div>
          <div>
            <label htmlFor="password" className={label}>Password</label>
            <input id="password" type="password" required minLength={8} autoComplete="new-password"
              value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
            <p className="mt-1 text-[10px] text-[var(--color-muted)]">At least 8 characters.</p>
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <button type="submit" disabled={loading} className={btn}>
            {loading ? "Creating…" : "Create Account"}
          </button>
          <button type="button" onClick={() => switchMode("signin")}
            className={`${linkBtn} block w-full text-center`}>
            Already have an account? Sign in
          </button>
        </form>
      )}

      {mode === "forgot" && (
        <form onSubmit={codeSent ? doReset : sendResetCode} className="space-y-4">
          <div>
            <label htmlFor="email" className={label}>Email</label>
            <input id="email" type="email" required autoFocus={!codeSent} autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)} className={input}
              readOnly={codeSent} />
          </div>
          {codeSent && (
            <>
              <div>
                <label htmlFor="code" className={label}>6-digit code</label>
                <input id="code" inputMode="numeric" required autoFocus
                  value={code} onChange={(e) => setCode(e.target.value)}
                  className={`${input} text-center tracking-[0.5em]`} />
              </div>
              <div>
                <label htmlFor="newPassword" className={label}>New password</label>
                <input id="newPassword" type="password" required minLength={8} autoComplete="new-password"
                  value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={input} />
              </div>
            </>
          )}
          {error && <p className="text-xs text-red-500">{error}</p>}
          <button type="submit" disabled={loading} className={btn}>
            {loading ? "Working…" : codeSent ? "Update Password" : "Send Code"}
          </button>
          <button type="button" onClick={() => switchMode("signin")}
            className={`${linkBtn} block w-full text-center`}>
            ← Back to sign in
          </button>
        </form>
      )}
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignInInner />
    </Suspense>
  );
}
