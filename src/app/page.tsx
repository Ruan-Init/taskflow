import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default async function Home() {
  const user = await getCurrentUser();
  if (user) redirect("/boards");

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-4 sm:px-10">
        <span className="text-xl font-bold tracking-tight">
          Task<span className="text-indigo-600">flow</span>
        </span>
        <nav className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-200/70 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Sign up free
          </Link>
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          Your work, flowing.
          <span className="block text-indigo-600">One board at a time.</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
          Taskflow is a full-stack Kanban app. Create boards, organize work in
          columns, drag cards around, and filter by priority or assignee — all
          with your own account.
        </p>
        <div className="mt-8 flex gap-3">
          <Link
            href="/register"
            className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Create your first board
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-zinc-300 px-6 py-3 text-sm font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            I already have an account
          </Link>
        </div>

        <ul className="mt-14 grid w-full gap-4 text-left sm:grid-cols-3">
          {[
            {
              title: "Drag & drop",
              text: "Move cards between columns — and reorder them — with a smooth drag and drop.",
            },
            {
              title: "Filters that help",
              text: "Find any card by text, priority (Low / Medium / High) or assignee.",
            },
            {
              title: "Private by default",
              text: "Email + password sign up, bcrypt password hashing and DB-backed sessions.",
            },
          ].map((f) => (
            <li
              key={f.title}
              className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <h2 className="font-semibold">{f.title}</h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {f.text}
              </p>
            </li>
          ))}
        </ul>
      </main>

      <footer className="px-6 py-6 text-center text-xs text-zinc-500">
        Built with Next.js, TypeScript, Tailwind CSS, Prisma and SQLite.
      </footer>
    </div>
  );
}
