import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Taskflow — Kanban boards for your team",
  description:
    "Taskflow is a full-stack Kanban app: boards, columns and cards with drag & drop, filters and credential-based authentication.",
  openGraph: {
    title: "Taskflow — Kanban boards for your team",
    description:
      "Taskflow is a full-stack Kanban app: boards, columns and cards with drag & drop, filters and credential-based authentication.",
    type: "website",
    url: "https://taskflow-dusky-alpha.vercel.app",
    images: [
      {
        url: "https://taskflow-dusky-alpha.vercel.app/og-image.png",
        width: 1200,
        height: 630,
        alt: "Taskflow — Kanban boards for your team",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Taskflow — Kanban boards for your team",
    description:
      "Taskflow is a full-stack Kanban app: boards, columns and cards with drag & drop, filters and credential-based authentication.",
    images: ["https://taskflow-dusky-alpha.vercel.app/og-image.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cream-50 font-sans text-stone-900 dark:bg-pine-950 dark:text-stone-100">
        {children}
      </body>
    </html>
  );
}
