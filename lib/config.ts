export const STORE_CONFIG = {
  exchangeRate: 784.66,
  instagramUrl: "https://instagram.com/khaoss.ve",
  whatsappNumber: "584243669451",
};

export const formatBs = (usd: number, rate: number | null) => rate === null ? "Bs. --" : `Bs. ${(usd * rate).toLocaleString("es-VE", { minimumFractionDigits: 2 })}`;