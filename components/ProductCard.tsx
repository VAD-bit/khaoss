"use client";
import { useState } from "react";
import { imageFor, type Product } from "@/lib/data";
import { BcvPrice } from "@/components/BcvPrice";
import { ProductDetailsModal } from "@/components/ProductDetailsModal";
export function ProductCard({
  product,
  rate,
}: {
  product: Product;
  rate: number | null;
}) {
  const [showDetails, setShowDetails] = useState(false);
  const image = imageFor(product);
  const isNew =
    product.featured ||
    (product.created_at
      ? Date.now() - new Date(product.created_at).getTime() <
        1000 * 60 * 60 * 24 * 30
      : false);
  return (
    <>
      <article className="product-card group overflow-hidden rounded-[20px] border border-white/10 bg-black shadow-[0_18px_50px_rgba(0,0,0,.35)]">
        <div className="relative aspect-[.82] overflow-hidden bg-[var(--purple)]">
          <button
            type="button"
            aria-label="Identidad KHAOSs"
            className="absolute left-3 top-3 z-20 grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-[var(--purple)] text-[9px] font-black tracking-[-.08em] text-white shadow-lg"
          >
            KHAOSs
          </button>
          <span className="absolute right-3 top-3 z-20 rounded-full border border-white/20 bg-black/80 px-3 py-1 text-[9px] font-bold uppercase tracking-[.16em] text-white">
            {product.brand || "KHAOSS"}
          </span>
          <span className="absolute right-3 top-12 z-20 rounded-full border border-[var(--lime)]/60 bg-black/80 px-3 py-1 text-[9px] font-bold uppercase tracking-[.16em] text-white">
            {isNew ? "Nuevo" : "Disponible"}
          </span>
          <img
            src={image}
            alt={product.name}
            className="product-image h-full w-full object-cover opacity-90"
          />
          <button
            type="button"
            onClick={() => setShowDetails(true)}
            className="absolute bottom-3 right-3 z-20 flex min-h-10 items-center rounded-full bg-white px-4 text-[10px] font-bold uppercase tracking-[.12em] text-black shadow-lg transition hover:scale-105 hover:bg-[var(--lime)]"
          >
            Ver detalles
          </button>
        </div>
        <div className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="display truncate text-[24px] font-bold uppercase leading-none">
                {product.name}
              </h3>
              <p className="mt-2 line-clamp-2 text-xs leading-5 text-[var(--muted)]">
                {product.description ||
                  "Pieza original seleccionada por KHAOSS."}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="display text-[23px] font-bold">
                ${Number(product.price_usd).toFixed(2)}
              </p>
              <BcvPrice usd={Number(product.price_usd)} fallbackRate={rate} />
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[10px] font-bold uppercase tracking-[.14em] text-[var(--muted)]">
            <span>{product.category}</span>
            <span>{product.sizes.length} tallas</span>
          </div>
        </div>
      </article>
      {showDetails && (
        <ProductDetailsModal
          product={product}
          onClose={() => setShowDetails(false)}
        />
      )}
    </>
  );
}
