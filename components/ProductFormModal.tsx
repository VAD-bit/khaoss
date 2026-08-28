"use client";

import { useState } from "react";
import { LoaderCircle, Minus, Plus, X } from "lucide-react";
import { BcvPrice } from "@/components/BcvPrice";
import { imageFor, stockForSize, type Product } from "@/lib/data";
import { useCart } from "@/store/cart";

export function ProductDetailsModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const image = imageFor(product);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [size, setSize] = useState(product.sizes[0] || "Única");
  const [quantity, setQuantity] = useState(1);
  const addItem = useCart((state) => state.addItem);
  const available = stockForSize(product, size);
  const [notice, setNotice] = useState("");

  const addToCart = () => {
    for (let index = 0; index < quantity; index += 1)
      if (!addItem(product, size, image)) {
        setNotice("Alcanzaste el stock máximo para esta talla.");
        window.setTimeout(() => setNotice(""), 2500);
        return;
      }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/85 p-3 sm:p-4 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/20 bg-gradient-to-br from-black via-black to-[var(--purple)] shadow-[0_24px_80px_rgba(0,0,0,.6)] sm:rounded-[22px]">
        <button
          type="button"
          aria-label="Cerrar detalles"
          onClick={onClose}
          className="absolute right-3 top-3 z-30 grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-black/80 text-white sm:right-4 sm:top-4 hover:bg-black transition-colors"
        >
          <X size={18} />
        </button>
        
        <div className="grid md:grid-cols-[.9fr_1.1fr]">
          {/* Contenedor Multimedia optimizado para eliminar el parpadeo de 1ms y escalar fluidamente */}
          <div className="relative aspect-[.9] overflow-hidden bg-black sm:aspect-[.82] md:aspect-auto md:min-h-[540px] flex items-center justify-center">
            {product.video_url ? (
              <>
                <img
                  src={image}
                  alt=""
                  aria-hidden="true"
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${videoLoaded ? "opacity-0" : "opacity-100"}`}
                />
                <video
                  src={product.video_url}
                  autoPlay
                  muted
                  loop
                  playsInline
                  onLoadedData={() => setVideoLoaded(true)}
                  className={`relative h-full w-full object-cover transition-opacity duration-300 ${videoLoaded ? "opacity-100" : "opacity-0"}`}
                />
                {!videoLoaded && (
                  <div className="absolute inset-0 z-10 grid place-items-center bg-black/40 text-[10px] font-bold uppercase tracking-[.16em] text-white">
                    <span className="flex items-center gap-2">
                      <LoaderCircle size={16} className="animate-spin" />
                      Cargando video...
                    </span>
                  </div>
                )}
              </>
            ) : (
              <img
                src={image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          {/* Panel de Detalles adaptado responsivamente para evitar desbordamientos en móvil */}
          <div className="flex flex-col justify-center p-4 sm:p-6 md:p-10">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[var(--lime)]">
              {product.brand || "KHAOSS"} / {product.category}
            </p>
            <h2
              id="product-detail-title"
              className="display mt-3 text-3xl font-black uppercase leading-[.9] sm:text-4xl md:text-5xl"
            >
              {product.name}
            </h2>
            <p className="mt-4 text-xs sm:text-sm leading-6 sm:leading-7 text-white/75">
              {product.description || "Pieza original seleccionada por KHAOSS."}
            </p>
            <div className="mt-5 border-y border-white/15 py-3 sm:mt-6 sm:py-4">
              <p className="display text-2xl font-bold sm:text-3xl md:text-4xl">
                ${Number(product.price_usd).toFixed(2)}
              </p>
              <BcvPrice usd={Number(product.price_usd)} fallbackRate={null} />
            </div>
            
            {/* Tallas */}
            <div className="mt-5 sm:mt-6">
              <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[.18em] text-white/70">
                Talla
              </p>
              <div className="flex flex-wrap gap-2 sm:gap-3">
                {product.sizes.map((itemSize) => {
                  const itemStock = stockForSize(product, itemSize);
                  return (
                    <button
                      type="button"
                      key={itemSize}
                      disabled={!itemStock}
                      onClick={() => {
                        setSize(itemSize);
                        setQuantity(1);
                      }}
                      className={`grid h-10 sm:h-12 min-w-12 sm:min-w-14 place-items-center border px-2.5 sm:px-3 text-xs font-bold transition-all ${
                        size === itemSize 
                          ? "border-white bg-white text-black shadow-md" 
                          : "border-white/25 text-white/70 hover:border-white/50"
                      } disabled:cursor-not-allowed disabled:opacity-35`}
                    >
                      {itemSize}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs text-white/60">
                {available > 0
                  ? `${available} disponibles en talla ${size}`
                  : "Agotado"}
              </p>
            </div>

            {/* Controles de cantidad y botón de acción */}
            <div className="mt-5 flex flex-col gap-3 sm:mt-6 sm:flex-row">
              <div className="flex items-center justify-center rounded-full border border-white/25 bg-black/30">
                <button
                  type="button"
                  aria-label="Disminuir cantidad"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="grid h-11 w-10 place-items-center text-white hover:text-white/80 transition-colors"
                >
                  <Minus size={14} />
                </button>
                <span className="w-8 text-center text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  aria-label="Aumentar cantidad"
                  disabled={quantity >= available}
                  onClick={() => {
                    if (quantity >= available) {
                      setNotice("Alcanzaste el stock máximo para esta talla.");
                      window.setTimeout(() => setNotice(""), 2500);
                    } else setQuantity(quantity + 1);
                  }}
                  className="grid h-11 w-10 place-items-center text-white hover:text-white/80 transition-colors disabled:opacity-35"
                >
                  <Plus size={14} />
                </button>
              </div>
              
              <button
                type="button"
                disabled={!available}
                onClick={addToCart}
                className="flex min-h-12 flex-1 items-center justify-center rounded-full bg-white px-4 text-[10px] font-bold uppercase tracking-[.1em] text-black shadow-lg hover:bg-gray-200 transition-colors disabled:opacity-40 sm:px-5 sm:text-xs sm:tracking-[.12em]"
              >
                Agregar al carrito
              </button>
            </div>

            {notice && (
              <p
                role="alert"
                className="mt-3 border border-white bg-black p-3 text-xs text-white"
              >
                {notice}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}