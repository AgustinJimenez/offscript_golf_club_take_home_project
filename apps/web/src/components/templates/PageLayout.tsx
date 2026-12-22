import type { ReactNode } from "react";

export function PageLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      {children}
    </main>
  );
}
