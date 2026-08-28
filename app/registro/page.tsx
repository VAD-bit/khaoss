import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AuthForm } from "@/components/AuthForm";
export default function RegistroPage() { return <><Header /><main className="mx-auto min-h-[70vh] max-w-[1000px] px-5 pb-20 pt-40"><p className="text-center text-[10px] font-bold uppercase tracking-[.22em] text-[var(--lime)]">Únete a la comunidad</p><h1 className="display mt-3 text-center text-7xl font-black uppercase leading-[.8] md:text-9xl">Crear cuenta</h1><AuthForm mode="registro" /></main><Footer /></>; }
