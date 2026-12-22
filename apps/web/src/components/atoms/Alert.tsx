import type { ReactNode } from "react";

const styles = {
  warning: "border-amber-300 bg-amber-50 text-amber-900",
  error: "mt-4 border-red-300 bg-red-50 text-red-800",
};

/** A colored box. The error one is announced by screen readers. */
export function Alert({ tone, children }: { tone: keyof typeof styles; children: ReactNode }) {
  const Box = tone === "error" ? "p" : "section";
  return (
    <Box
      role={tone === "error" ? "alert" : undefined}
      className={`rounded-lg border p-4 ${styles[tone]}`}
    >
      {children}
    </Box>
  );
}
