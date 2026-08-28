import { NextResponse } from "next/server";

export const revalidate = 3600;

export async function GET() {
	try {
		const response = await fetch("https://ve.dolarapi.com/v1/dolares/oficial", { next: { revalidate: 3600 } });
		if (!response.ok) return NextResponse.json({ error: "BCV unavailable" }, { status: 502 });
		const data = await response.json() as { promedio?: number; venta?: number };
		const rate = Number(data.promedio ?? data.venta);
		if (!Number.isFinite(rate) || rate <= 0) return NextResponse.json({ error: "Invalid BCV rate" }, { status: 502 });
		return NextResponse.json({ rate, source: "DolarAPI / Oficial", updatedAt: new Date().toISOString() }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
	} catch {
		return NextResponse.json({ error: "BCV unavailable" }, { status: 502 });
	}
}
