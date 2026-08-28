"use client";
import { Search } from "lucide-react";
export function SearchBar({ value, onChange }: { value: string; onChange: (value: string) => void }) { return <label className="flex items-center gap-3 border-b border-[var(--line)] py-3 text-[var(--muted)]"><Search size={18} /><input value={value} onChange={(event) => onChange(event.target.value)} placeholder="Buscar prenda..." className="w-full bg-transparent text-sm text-white outline-none placeholder:text-[var(--muted)]" /></label>; }
