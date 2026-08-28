export const categories = ["todas", "camisetas", "pantalones", "chaquetas", "accesorios"] as const;
export type Category = (typeof categories)[number];
export type ProductImage = { id: string; product_id: string; url: string; position: number };
export type Product = { id: string; name: string; slug: string; description: string | null; price_usd: number; category: Exclude<Category, "todas">; brand: string; sizes: string[]; stock: number; stock_by_size?: Record<string, number>; video_url?: string | null; featured: boolean; created_at?: string; product_images?: ProductImage[]; model3dUrl?: string };
export const imageFor = (product: Product) => product.product_images?.sort((a, b) => a.position - b.position)[0]?.url || "/placeholder-product.svg";
export const stockForSize = (product: Product, size: string) => Math.max(0, product.stock_by_size?.[size] ?? product.stock);

export const spotlights = [
	{ category: "camisetas", title: "Camisetas que hablan", videoUrl: "/videos/spotlight-camisetas.mp4", posterImage: "/placeholder-product.svg", ctaLabel: "Explorar colección" },
	{ category: "pantalones", title: "Pantalones en movimiento", videoUrl: "/videos/spotlight-pantalones.mp4", posterImage: "/placeholder-product.svg", ctaLabel: "Explorar colección" },
	{ category: "chaquetas", title: "Capas para la calle", videoUrl: "/videos/spotlight-chaquetas.mp4", posterImage: "/placeholder-product.svg", ctaLabel: "Explorar colección" },
	{ category: "accesorios", title: "El detalle final", videoUrl: "/videos/spotlight-accesorios.mp4", posterImage: "/placeholder-product.svg", ctaLabel: "Explorar colección" },
] as const;