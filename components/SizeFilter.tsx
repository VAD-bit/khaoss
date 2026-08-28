"use client";

export function SizeFilter({ sizes, selected, onChange }: { sizes: string[]; selected: string[]; onChange: (size: string) => void }) {
  return <div className="hide-scrollbar flex gap-5 overflow-x-auto pt-5">{sizes.map((size) => <button key={size} onClick={() => onChange(size)} className={`whitespace-nowrap border-b pb-2 text-[11px] font-bold uppercase tracking-[.16em] transition ${selected.includes(size) ? "border-white text-white" : "border-transparent text-[var(--muted)] hover:text-white"}`}>{size}</button>)}</div>;
}