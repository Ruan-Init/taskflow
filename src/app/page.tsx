import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default async function Home() {
  const user = await getCurrentUser();
  if (user) redirect("/boards");

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      {/* Soft ambient wash — calm spruce light, no images */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(52rem_30rem_at_50%_-8rem,theme(colors.brand.100/.55),transparent_65%)] dark:bg-[radial-gradient(52rem_30rem_at_50%_-8rem,theme(colors.brand.900/.5),transparent_65%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-64 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-800/25"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 top-96 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl dark:bg-amber-900/20"
      />

      <header className="relative flex items-center justify-between px-6 py-4 sm:px-10">
        <span className="font-display text-xl font-semibold tracking-tight">
          Task<span className="text-brand-600 dark:text-brand-400">flow</span>
        </span>
        <nav className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-full px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-900/5 dark:text-stone-200 dark:hover:bg-white/10"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-brand-600/30 transition hover:bg-brand-500 active:scale-[0.98]"
          >
            Sign up free
          </Link>
        </nav>
      </header>

      <main className="relative mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="mt-6 animate-fade-up font-display text-5xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-6xl">
          Your work, flowing.
          <span className="block bg-gradient-to-r from-brand-700 via-brand-500 to-brand-400 bg-clip-text text-transparent dark:from-brand-300 dark:via-brand-400 dark:to-brand-200">
            One board at a time.
          </span>
        </h1>
        <p className="mt-5 max-w-xl animate-fade-up text-lg leading-relaxed text-stone-600 dark:text-stone-400">
          Taskflow is a full-stack Kanban app. Create boards, organize work in
          columns, drag cards around, and filter by priority or assignee — all
          with your own account.
        </p>
        <div className="mt-8 flex animate-fade-up flex-wrap items-center justify-center gap-3">
          <Link
            href="/register"
            className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-500 hover:shadow-brand-500/30 active:scale-[0.98]"
          >
            Create your first board
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-stone-300 bg-white/70 px-6 py-3 text-sm font-semibold shadow-sm transition hover:bg-white dark:border-pine-700 dark:bg-pine-900/70 dark:hover:bg-pine-800"
          >
            I already have an account
          </Link>
        </div>

        <ul className="mt-14 grid w-full animate-fade-up gap-4 text-left sm:grid-cols-3">
          {[
            {
              title: "Drag & drop",
              text: "Move cards between columns — and reorder them — with a smooth drag and drop.",
              icon: (
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" stroke="currentColor" className="h-5 w-5" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h11M7 16h11" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 4.5 12 2l3 2.5M9 19.5 12 22l3-2.5" />
                </svg>
              ),
            },
            {
              title: "Filters that help",
              text: "Find any card by text, priority (Low / Medium / High) or assignee.",
              icon: (
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" stroke="currentColor" className="h-5 w-5" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5h18l-7 8v5.5L10 21v-8L3 5Z" />
                </svg>
              ),
            },
            {
              title: "Private by default",
              text: "Email + password sign up, bcrypt password hashing and DB-backed sessions.",
              icon: (
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" stroke="currentColor" className="h-5 w-5" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6l-7-3Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="m9 12 2 2 4-4.5" />
                </svg>
              ),
            },
          ].map((f) => (
            <li
              key={f.title}
              className="rounded-2xl border border-stone-200/80 bg-white/80 p-5 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:shadow-md dark:border-pine-800 dark:bg-pine-900/80"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 dark:bg-brand-900/50 dark:text-brand-300 dark:ring-brand-800">
                {f.icon}
              </span>
              <h2 className="mt-3 font-display text-base font-semibold">{f.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                {f.text}
              </p>
            </li>
          ))}
        </ul>
      </main>

      <footer className="relative px-6 py-6 text-center text-xs text-stone-500 dark:text-stone-400">
        Built with Next.js, TypeScript, Tailwind CSS, Prisma and SQLite.
      </footer>
    </div>
  );
}
