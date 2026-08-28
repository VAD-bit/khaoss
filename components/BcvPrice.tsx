"use client";

import { useEffect, useState } from "react";
import { fetchBcvRate } from "@/lib/bcv";
import { formatBs, STORE_CONFIG } from "@/lib/config";

export function BcvPrice({ usd, fallbackRate }: { usd: number; fallbackRate: number | null }) {
	const [rate, setRate] = useState<number | null>(fallbackRate ?? STORE_CONFIG.exchangeRate);
	const [live, setLive] = useState(false);

	useEffect(() => {
		let mounted = true;
		fetchBcvRate().then((value) => { if (mounted) { setRate(value); setLive(true); } }).catch(() => undefined);
		return () => { mounted = false; };
	}, []);

	return <p className="mt-1 text-[10px] text-[var(--muted)]" title={live ? "Tasa BCV oficial actualizada" : "Tasa de respaldo guardada en la tienda"}>{formatBs(usd, rate)}{live && <span className="ml-1 text-[var(--lime)]">· BCV</span>}</p>;
}
