"use client";
import { useEffect, useState } from "react";
import { imageFor, type Product } from "@/lib/data";

export function Product3DViewer({ product, disableZoom = false }: { product: Product; disableZoom?: boolean }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    import("@google/model-viewer").then(() => setReady(true));
  }, []);

  if (!ready) return <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url(${imageFor(product)})` }} aria-label={product.name} />;

  return <model-viewer src={product.model3dUrl} poster={imageFor(product)} camera-controls auto-rotate auto-rotate-delay="0" interaction-prompt="none" disable-zoom={disableZoom || undefined} className="block h-full w-full" />;
}