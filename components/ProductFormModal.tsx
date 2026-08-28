"use client";

import { useEffect, useState } from "react";
import { ImagePlus, Plus, X } from "lucide-react";
import { categories, type Category } from "@/lib/data";
import { khaossDb, supabase } from "@/lib/supabase/client";

const imageBucket = "products";
const videoTypes = ["video/mp4", "video/webm", "video/quicktime"];
const initialForm = {
  name: "",
  slug: "",
  description: "",
  price_usd: "",
  category: "camisetas" as Exclude<Category, "todas">,
  sizes: ["S", "M", "L", "XL"],
  stock: "",
  featured: false,
  brand: "KHAOSS",
  video_url: "",
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export function ProductFormModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState(initialForm);
  const [stockBySize, setStockBySize] = useState<Record<string, number>>({
    S: 0,
    M: 0,
    L: 0,
    XL: 0,
  });
  const [slugEdited, setSlugEdited] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !loading) onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [loading, onClose]);

  const update = <Key extends keyof typeof form>(
    key: Key,
    value: (typeof form)[Key],
  ) => setForm((current) => ({ ...current, [key]: value }));
  const toggleSize = (size: string) => {
    if (form.sizes.includes(size)) {
      update(
        "sizes",
        form.sizes.filter((item) => item !== size),
      );
      setStockBySize((current) => {
        const next = { ...current };
        delete next[size];
        return next;
      });
    } else {
      update("sizes", [...form.sizes, size]);
      setStockBySize((current) => ({ ...current, [size]: 0 }));
    }
  };
  const handleName = (name: string) =>
    setForm((current) => ({
      ...current,
      name,
      slug: slugEdited ? current.slug : slugify(name),
    }));
  const handleFiles = (event: React.ChangeEvent<HTMLInputElement>) =>
    setImages(
      Array.from(event.target.files || []).filter(
        (file) =>
          ["image/png", "image/svg+xml"].includes(file.type) ||
          /\.(png|svg)$/i.test(file.name),
      ),
    );
  const handleVideo = (event: React.ChangeEvent<HTMLInputElement>) =>
    setVideoFile(
      event.target.files?.[0] &&
        (videoTypes.includes(event.target.files[0].type) ||
          /\.(mp4|webm|mov)$/i.test(event.target.files[0].name))
        ? event.target.files[0]
        : null,
    );

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setFeedback(null);
    const price = Number(form.price_usd);
    const stock = Number(form.stock);
    const distributedStock = form.sizes.reduce(
      (total, size) => total + (stockBySize[size] || 0),
      0,
    );
    if (
      !form.name.trim() ||
      !form.slug.trim() ||
      !form.sizes.length ||
      !Number.isFinite(price) ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      distributedStock !== stock
    ) {
      setFeedback({
        type: "error",
        text: "Completa los campos requeridos con valores válidos.",
      });
      setLoading(false);
      return;
    }

    const productId = crypto.randomUUID();
    let videoUrl = form.video_url.trim() || null;
    if (videoFile) {
      setFeedback({ type: "success", text: "Subiendo video..." });
      const videoPath = `${productId}/video-${Date.now()}-${slugify(videoFile.name)}`;
      const { data: uploadData, error: videoError } = await supabase.storage
        .from(imageBucket)
        .upload(videoPath, videoFile, {
          contentType: videoFile.type,
          upsert: false,
        });
      if (videoError || !uploadData?.path) {
        setFeedback({
          type: "error",
          text: `No se pudo subir el video: ${videoError?.message || "Ruta de archivo no disponible."}`,
        });
        setLoading(false);
        return;
      }
      const { data: publicUrl } = supabase.storage
        .from(imageBucket)
        .getPublicUrl(uploadData.path);
      videoUrl = publicUrl.publicUrl;
    }

    const { data: product, error: productError } = await khaossDb
      .from("products")
      .insert({
        id: productId,
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim() || null,
        price_usd: price,
        category: form.category,
        sizes: form.sizes,
        stock,
        stock_by_size: stockBySize,
        video_url: videoUrl,
        featured: form.featured,
        brand: form.brand.trim() || "KHAOSS",
      })
      .select("id")
      .single();
    if (productError || !product) {
      setFeedback({
        type: "error",
        text: productError?.message || "No pudimos crear el producto.",
      });
      setLoading(false);
      return;
    }

    const imageRows: { product_id: string; url: string; position: number }[] =
      [];
    for (const [index, image] of images.entries()) {
      const path = `${product.id}/${Date.now()}-${index}-${slugify(image.name)}`;
      const { error: uploadError } = await supabase.storage
        .from(imageBucket)
        .upload(path, image, { contentType: image.type, upsert: false });
      if (uploadError) {
        setFeedback({
          type: "error",
          text: `Producto creado, pero no se pudo subir ${image.name}: ${uploadError.message}`,
        });
        setLoading(false);
        return;
      }
      const { data: publicUrl } = supabase.storage
        .from(imageBucket)
        .getPublicUrl(path);
      imageRows.push({
        product_id: product.id,
        url: publicUrl.publicUrl,
        position: index,
      });
    }

    if (imageRows.length) {
      const { error: imageError } = await khaossDb
        .from("product_images")
        .insert(imageRows);
      if (imageError) {
        setFeedback({
          type: "error",
          text: `Producto creado, pero no se pudieron registrar las imágenes: ${imageError.message}`,
        });
        setLoading(false);
        return;
      }
    }
    setFeedback({ type: "success", text: "Producto guardado correctamente." });
    setForm(initialForm);
    setStockBySize({ S: 0, M: 0, L: 0, XL: 0 });
    setImages([]);
    setVideoFile(null);
    setSlugEdited(false);
    setLoading(false);
  }

  const distributedStock = form.sizes.reduce(
    (total, size) => total + (stockBySize[size] || 0),
    0,
  );
  const stockReady =
    Number.isInteger(Number(form.stock)) &&
    Number(form.stock) >= 0 &&
    distributedStock === Number(form.stock);
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-product-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-white/20 bg-[var(--purple)] p-6 shadow-2xl md:p-8">
        <div className="mb-7 flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-white/60">
              Acceso demo · catálogo
            </p>
            <h2
              id="new-product-title"
              className="display mt-2 text-4xl font-bold uppercase"
            >
              Nuevo producto
            </h2>
          </div>
          <button
            type="button"
            aria-label="Cerrar formulario"
            onClick={onClose}
            disabled={loading}
            className="grid h-9 w-9 place-items-center border border-white/30 text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={17} />
          </button>
        </div>
        <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
          <label className="text-xs text-white/70">
            Nombre
            <input
              required
              value={form.name}
              onChange={(event) => handleName(event.target.value)}
              className="field mt-2"
              placeholder="Nombre del producto"
            />
          </label>
          <label className="text-xs text-white/70">
            Slug
            <input
              required
              value={form.slug}
              onChange={(event) => {
                setSlugEdited(true);
                update("slug", slugify(event.target.value));
              }}
              className="field mt-2"
              placeholder="nombre-del-producto"
            />
          </label>
          <label className="text-xs text-white/70 md:col-span-2">
            Descripción
            <textarea
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              className="field mt-2 min-h-24"
              placeholder="Describe la pieza"
            />
          </label>
          <label className="text-xs text-white/70">
            Precio USD
            <input
              required
              min="0"
              step="0.01"
              type="number"
              value={form.price_usd}
              onChange={(event) => update("price_usd", event.target.value)}
              className="field mt-2"
              placeholder="0.00"
            />
          </label>
          <label className="text-xs text-white/70">
            Categoría
            <select
              value={form.category}
              onChange={(event) =>
                update(
                  "category",
                  event.target.value as Exclude<Category, "todas">,
                )
              }
              className="field mt-2"
            >
              {categories
                .filter((category) => category !== "todas")
                .map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
            </select>
          </label>
          <label className="text-xs text-white/70">
            Stock total
            <input
              required
              min="0"
              step="1"
              type="number"
              value={form.stock}
              onChange={(event) => update("stock", event.target.value)}
              className="field mt-2"
              placeholder="0"
            />
          </label>
          <label className="text-xs text-white/70">
            Marca
            <input
              value={form.brand}
              onChange={(event) => update("brand", event.target.value)}
              className="field mt-2"
              placeholder="KHAOSS"
            />
          </label>
          <fieldset className="md:col-span-2">
            <legend className="mb-2 text-xs text-white/70">
              Tallas disponibles
            </legend>
            <div className="flex flex-wrap gap-2">
              {["XS", "S", "M", "L", "XL", "XXL"].map((size) => (
                <button
                  type="button"
                  key={size}
                  onClick={() => toggleSize(size)}
                  className={`border px-4 py-2 text-[11px] font-bold uppercase tracking-[.12em] ${form.sizes.includes(size) ? "border-white bg-white text-black" : "border-white/25 text-white/60"}`}
                >
                  {size}
                </button>
              ))}
            </div>
            {form.sizes.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {form.sizes.map((size) => (
                  <label key={size} className="text-xs text-white/70">
                    Stock {size}
                    <input
                      min="0"
                      step="1"
                      type="number"
                      value={stockBySize[size] || 0}
                      onChange={(event) =>
                        setStockBySize((current) => ({
                          ...current,
                          [size]: Math.max(0, Number(event.target.value) || 0),
                        }))
                      }
                      className="field mt-2"
                    />
                  </label>
                ))}
              </div>
            )}
            <p
              className={`mt-3 text-xs ${stockReady ? "text-white/70" : "text-white"}`}
            >
              Distribuido: {distributedStock} / {form.stock || 0}
              {!stockReady && " · La suma debe coincidir con el stock total."}
            </p>
          </fieldset>
          <label className="md:col-span-2 flex cursor-pointer items-center gap-3 text-xs text-white/80">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) => update("featured", event.target.checked)}
              className="h-4 w-4 accent-white"
            />{" "}
            Producto destacado
          </label>
          <label className="md:col-span-2 flex cursor-pointer items-center gap-3 border border-dashed border-white/25 p-4 text-xs text-white/70">
            <ImagePlus size={19} />
            <span className="flex-1">
              Imágenes PNG o SVG
              <input
                type="file"
                accept="image/png,image/svg+xml,.png,.svg"
                multiple
                onChange={handleFiles}
                className="mt-2 block w-full text-xs text-white file:mr-3 file:border-0 file:bg-white file:px-3 file:py-2 file:text-xs file:font-bold file:text-black"
              />
            </span>
          </label>
          <label className="md:col-span-2 flex cursor-pointer items-center gap-3 border border-dashed border-white/25 p-4 text-xs text-white/70">
            <span className="flex-1">
              Video del producto
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                onChange={handleVideo}
                className="mt-2 block w-full text-xs text-white file:mr-3 file:border-0 file:bg-white file:px-3 file:py-2 file:text-xs file:font-bold file:text-black"
              />
              <input
                type="url"
                value={form.video_url}
                onChange={(event) => update("video_url", event.target.value)}
                className="field mt-2"
                placeholder="https://.../video.mp4 (opcional)"
              />
            </span>
          </label>
          {images.length > 0 && (
            <p className="md:col-span-2 text-xs text-white/60">
              {images.length} imagen(es) seleccionada(s):{" "}
              {images.map((image) => image.name).join(", ")}
            </p>
          )}
          {feedback && (
            <p
              className={`md:col-span-2 border p-3 text-sm ${feedback.type === "success" ? "border-white text-white" : "border-white bg-black text-white"}`}
            >
              {feedback.text}
            </p>
          )}
          <button
            disabled={loading || !stockReady}
            className="md:col-span-2 mt-2 flex items-center justify-center gap-2 bg-white py-4 text-xs font-bold uppercase tracking-[.14em] text-black disabled:opacity-50"
          >
            <Plus size={16} />
            {loading ? (videoFile ? "Subiendo video..." : "Guardando...") : "Guardar producto"}
          </button>
        </form>
      </div>
    </div>
  );
}
