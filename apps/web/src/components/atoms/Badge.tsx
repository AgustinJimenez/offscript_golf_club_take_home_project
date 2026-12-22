export function Badge({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">
      {label}
    </span>
  );
}
