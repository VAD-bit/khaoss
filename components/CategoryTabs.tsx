"use client";
import { categories, type Category } from "@/lib/data";
export function CategoryTabs({ active, onChange }: { active: Category; onChange: (value: Category) => void }) { return <div className="hide-scrollbar flex gap-7 overflow-x-auto border-b border-[var(--line)]">{categories.map((category) => <button key={category} onClick={() => onChange(category)} className={`whitespace-nowrap pb-3 text-[11px] font-bold uppercase tracking-[.16em] transition ${active === category ? "border-b-2 border-white text-white" : "text-[var(--muted)] hover:text-white"}`}>{category}</button>)}</div>; }
