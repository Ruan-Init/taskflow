"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { ActionResult } from "@/lib/actions";

type Props = {
  mode: "login" | "register";
  action: (
    prev: ActionResult,
    formData: FormData,
  ) => Promise<ActionResult>;
};

export default function AuthForm({ mode, action }: Props) {
  const [state, formAction, isPending] = useActionState<ActionResult, FormData>(
    action,
    { ok: true },
  );
  const isRegister = mode === "register";

  return (
    <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-16 -z-10 h-64 bg-[radial-gradient(24rem_12rem_at_50%_0rem,theme(colors.brand.100/.7),transparent_70%)] dark:bg-[radial-gradient(24rem_12rem_at_50%_0rem,theme(colors.brand.900/.45),transparent_70%)]"
      />
      <span className="mx-auto font-display text-xl font-semibold tracking-tight">
        Task<span className="text-brand-600 dark:text-brand-400">flow</span>
      </span>
      <h1 className="mt-4 text-center font-display text-3xl font-semibold tracking-tight">
        {isRegister ? "Create your account" : "Welcome back"}
      </h1>
      <p className="mt-2 text-center text-sm text-stone-600 dark:text-stone-400">
        {isRegister
          ? "Sign up to start organizing your work in boards."
          : "Log in to access your boards."}
      </p>

      <form
        action={formAction}
        className="mt-8 space-y-4 rounded-2xl border border-stone-200/80 bg-white/90 p-6 shadow-lg shadow-stone-900/5 backdrop-blur dark:border-pine-800 dark:bg-pine-900 dark:shadow-black/20"
      >
        {isRegister && (
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              placeholder="Ada Lovelace"
              className="w-full rounded-lg border border-stone-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-pine-700"
            />
          </div>
        )}
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            className="w-full rounded-lg border border-stone-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-pine-700"
          />
        </div>
        <div>
          <label
            htmlFor="password"
            className="mb-1 block text-sm font-medium"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            required
            minLength={6}
            placeholder="At least 6 characters"
            className="w-full rounded-lg border border-stone-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-pine-700"
          />
        </div>

        {!state.ok && state.error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200 dark:bg-red-950/70 dark:text-red-300 dark:ring-red-900">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-600/25 transition hover:bg-brand-500 active:scale-[0.99] disabled:opacity-60"
        >
          {isPending
            ? "Please wait…"
            : isRegister
              ? "Create account"
              : "Log in"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-stone-600 dark:text-stone-400">
        {isRegister ? (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-brand-600 hover:underline">
              Log in
            </Link>
          </>
        ) : (
          <>
            Don&apos;t have an account yet?{" "}
            <Link href="/register" className="font-medium text-brand-600 hover:underline">
              Sign up
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
