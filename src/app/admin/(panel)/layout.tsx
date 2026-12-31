import Link from "next/link";
import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/auth";
import { logoutAction } from "@/lib/auth-actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAuthed())) redirect("/admin/login");

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-[var(--color-line)] bg-[var(--color-ink)]">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link href="/admin" className="wordmark text-xl">
              SIXSEVEN <span className="font-sans text-xs tracking-normal text-[var(--color-muted)]">· Admin</span>
            </Link>
            <nav className="hidden gap-6 sm:flex">
              <Link href="/admin" className="tracked text-[11px] text-[var(--color-muted)] hover:text-[var(--color-paper)]">
                Products
              </Link>
              <Link href="/admin/orders" className="tracked text-[11px] text-[var(--color-muted)] hover:text-[var(--color-paper)]">
                Orders
              </Link>
              <Link href="/admin/analytics" className="tracked text-[11px] text-[var(--color-muted)] hover:text-[var(--color-paper)]">
                Analytics
              </Link>
              <Link href="/admin/subscribers" className="tracked text-[11px] text-[var(--color-muted)] hover:text-[var(--color-paper)]">
                Subscribers
              </Link>
              <Link href="/admin/logs" className="tracked text-[11px] text-[var(--color-muted)] hover:text-[var(--color-paper)]">
                Logs
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/" target="_blank" className="tracked text-[11px] text-[var(--color-muted)] hover:text-[var(--color-paper)]">
              View Store ↗
            </Link>
            <form action={logoutAction}>
              <button className="tracked text-[11px] text-[var(--color-muted)] hover:text-[var(--color-paper)]">
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">{children}</div>
    </div>
  );
}
