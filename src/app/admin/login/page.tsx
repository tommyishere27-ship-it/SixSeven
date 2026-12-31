import Link from "next/link";
import { loginAction } from "@/lib/auth-actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Link href="/" className="wordmark mb-10 block text-center text-4xl">
          SIXSEVEN
        </Link>
        <h1 className="tracked mb-6 text-center text-xs text-[var(--color-muted)]">
          Admin Access
        </h1>
        <form action={loginAction} className="space-y-4">
          <input
            name="password"
            type="password"
            required
            autoFocus
            placeholder="Password"
            className="w-full border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-3 text-sm outline-none focus:border-[var(--color-paper)]"
          />
          {error === "locked" ? (
            <p className="text-xs text-red-400">Too many attempts. Try again in 15 minutes.</p>
          ) : (
            error && <p className="text-xs text-red-400">Incorrect password.</p>
          )}
          <button
            type="submit"
            className="tracked w-full bg-[var(--color-paper)] py-3 text-xs text-[var(--color-ink)] hover:opacity-90"
          >
            Enter
          </button>
        </form>
        <Link href="/" className="mt-6 block text-center text-xs text-[var(--color-muted)] hover:text-[var(--color-paper)]">
          ← Back to store
        </Link>
      </div>
    </div>
  );
}
