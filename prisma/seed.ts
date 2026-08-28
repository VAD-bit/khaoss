import { PrismaClient } from "@prisma/client";

type Category = "RETRO" | "FAN" | "JUGADOR" | "NINOS" | "FORMULA";
const prisma = new PrismaClient();
const products: Array<{ slug: string; name: string; category: Category; priceUSD: number }> = [
  { slug: "boca-juniors-2000-01", name: "Boca Juniors 2000-01", category: "RETRO", priceUSD: 26 },
  { slug: "argentina-albiceleste", name: "Argentina Albiceleste", category: "FAN", priceUSD: 29 },
  { slug: "messi-10-icon", name: "Messi 10 Icon", category: "JUGADOR", priceUSD: 32 },
  { slug: "venezuela-vinotinto", name: "Venezuela Vinotinto", category: "FAN", priceUSD: 28 },
  { slug: "real-madrid-kids", name: "Real Madrid Kids", category: "NINOS", priceUSD: 22 },
  { slug: "scuderia-speed", name: "Scuderia Speed", category: "FORMULA", priceUSD: 30 },
  { slug: "barcelona-1999", name: "Barcelona 1999-00", category: "RETRO", priceUSD: 27 },
  { slug: "venom-racing", name: "Venom Racing", category: "FORMULA", priceUSD: 25 },
];

async function main() {
  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: { ...product, description: "Camiseta Kasaca Sport", images: "[]", sizes: '["S","M","L","XL"]', stock: 12, featured: true },
    });
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());