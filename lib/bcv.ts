export const fetchBcvRate = async () => {
	const response = await fetch("/api/bcv", { cache: "no-store" });
	if (!response.ok) throw new Error("No se pudo obtener la tasa BCV");
	const payload = await response.json() as { rate?: number };
	if (!Number.isFinite(payload.rate)) throw new Error("La tasa BCV recibida no es válida");
	return payload.rate as number;
};
