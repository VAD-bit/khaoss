"use client";
import { createBrowserClient } from "@supabase/ssr";
export const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key", { db: { schema: "khaoss" } });
export const khaossDb = supabase.schema("khaoss");