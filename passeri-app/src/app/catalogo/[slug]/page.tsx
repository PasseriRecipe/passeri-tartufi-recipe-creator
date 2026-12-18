
"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string;
  name: string;
  category: string | null;
  description: string | null;
  truffle_type: string | null;
  official_url: string | null;
  image_url: string | null;
  ingredients: unknown;
  technical_data: unknown;
  allergens: unknown;
  nutritional_values: unknown;
  storage_conditions: string | null;
  shelf_life: string | null;
  truffle_percentage: number | null;
  origin: string | null;
};

type Variant = {
  id: string;
  sku: string | null;
  format_name: string | null;
  net_content: string | null;
  packaging_type: string | null;
  units_per_case: number | null;
  sales_channels: string[] | null;
};

function formatValue(value: unknown): string | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    return value
      .map((item) =>
        typeof item === "string" ? item : JSON.stringify(item)
      )
      .join("\n");
  }

  if (typeof value === "object") {
    return JSON.stringify(value, null, 2);
  }

  return String(value);
}

function ProductDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      setError("");

      const { data: productData, error: productError } =
        await supabase
          .from("products")
          .select("*")
          .eq("slug", slug)
          .eq("is_active", true)
          .single();

      if (productError || !productData) {
        setError("Prodotto non trovato.");
        setLoading(false);
        return;
      }

      setProduct(productData as Product);

      const { data: variantData, error: variantError } =
        await supabase
          .from("product_variants")
          .select("*")
          .eq("product_id", productData.id)
          .eq("is_active", true)
          .order("format_name");

      if (variantError) {
        setError("Impossibile caricare i formati del prodotto.");
      } else {
        setVariants((variantData ?? []) as Variant[]);
      }

      setLoading(false);
    }

    if (slug) {
      loadProduct();
    }
  }, [slug]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f6f1]">
        <p className="text-xs tracking-[0.3em] text-[#9b793c]">
          CARICAMENTO PRODOTTO...
        </p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#f8f6f1] px-6 text-center">
        <h1 className="font-serif text-3xl text-[#222]">
          {error || "Prodotto non trovato"}
        </h1>

        <Link
          href="/catalogo"
          className="mt-6 text-sm text-[#9b793c] hover:underline"
        >
          ← Torna al catalogo
        </Link>
      </main>
    );
  }

  const technicalSections = [
    { label: "Ingredienti", value: product.ingredients },
    { label: "Allergeni", value: product.allergens },
    {
      label: "Valori nutrizionali",
      value: product.nutritional_values,
    },
    { label: "Dati tecnici", value: product.technical_data },
  ];

  return (
    <main className="min-h-screen bg-[#f8f6f1] text-[#24221e]">

      {/* HEADER */}

      <header className="border-b border-[#e6dfd1] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="leading-none">
            <span className="block text-xl font-semibold tracking-[0.22em]">
              PASSERI
            </span>
            <span className="mt-1 block text-[9px] tracking-[0.48em] text-[#a17c3c]">
              TARTUFI
            </span>
          </Link>

          <Link
            href="/catalogo"
            className="text-sm text-[#777168] transition hover:text-[#a17c3c]"
          >
            ← Torna al catalogo
          </Link>
        </div>
      </header>

      {/* PRODOTTO */}

      <section className="mx-auto max-w-7xl px-6 py-12 md:py-16">
        <div className="grid gap-12 md:grid-cols-2 md:items-center">

          {/* IMMAGINE */}

          <div className="flex min-h-[360px] items-center justify-center border border-[#e6dfd1] bg-white md:min-h-[520px]">
            {product.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.image_url}
                alt={product.name}
                className="max-h-[500px] w-full object-contain p-8"
              />
            ) : (
              <span className="font-serif text-7xl italic text-[#c5ad7b]">
                P.
              </span>
            )}
          </div>

          {/* INFORMAZIONI PRINCIPALI */}

          <div className="flex flex-col">
            <p className="mb-5 text-xs uppercase tracking-[0.3em] text-[#9b793c]">
              {product.category || "PASSERI TARTUFI"}
            </p>

            <h1 className="font-serif text-4xl font-light leading-tight md:text-5xl">
              {product.name}
            </h1>

            {product.description && (
              <p className="mt-7 text-base leading-8 text-[#68645c]">
                {product.description}
              </p>
            )}

            <div className="mt-8 space-y-4 border-t border-[#ded6c7] pt-7">

              {product.truffle_type && (
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-[#9b793c]">
                    Tipologia di tartufo
                  </p>
                  <p className="mt-1 text-sm">
                    {product.truffle_type}
                  </p>
                </div>
              )}

              {product.truffle_percentage !== null &&
                product.truffle_percentage !== undefined && (
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-[#9b793c]">
                      Percentuale di tartufo
                    </p>
                    <p className="mt-1 text-sm">
                      {product.truffle_percentage}%
                    </p>
                  </div>
                )}

              {product.origin && (
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-[#9b793c]">
                    Origine
                  </p>
                  <p className="mt-1 text-sm">
                    {product.origin}
                  </p>
                </div>
              )}

              {product.shelf_life && (
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-[#9b793c]">
                    Shelf life
                  </p>
                  <p className="mt-1 text-sm">
                    {product.shelf_life}
                  </p>
                </div>
              )}

              {product.storage_conditions && (
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-[#9b793c]">
                    Conservazione
                  </p>
                  <p className="mt-1 text-sm leading-6">
                    {product.storage_conditions}
                  </p>
                </div>
              )}

            </div>

            {/* PULSANTE RECIPE CREATOR */}

            <Link
              href={`/recipe-creator?product=${encodeURIComponent(product.name)}`}
              className="mt-9 inline-flex items-center justify-center bg-[#201e1a] px-8 py-5 text-center text-xs tracking-[0.2em] text-white transition hover:bg-[#9b793c]"
            >
              CREA UNA RICETTA CON QUESTO PRODOTTO →
            </Link>

          </div>
        </div>
      </section>

      {/* FORMATI */}

      <section className="border-t border-[#ded6c7] bg-white">
        <div className="mx-auto max-w-7xl px-6 py-14">

          <p className="text-xs tracking-[0.3em] text-[#9b793c]">
            PRODUCT FORMATS
          </p>

          <h2 className="mt-3 font-serif text-3xl font-light">
            Formati disponibili
          </h2>

          {variants.length === 0 ? (
            <p className="mt-8 text-sm text-[#777]">
              Nessun formato disponibile.
            </p>
          ) : (
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

              {variants.map((variant) => (
                <div
                  key={variant.id}
                  className="border border-[#e4dccd] bg-[#f8f6f1] p-7 transition hover:border-[#c5ad7b]"
                >
                  <p className="font-serif text-2xl">
                    {variant.format_name || "Formato disponibile"}
                  </p>

                  {variant.net_content && (
                    <p className="mt-3 text-sm text-[#68645c]">
                      Contenuto: {variant.net_content}
                    </p>
                  )}

                  {variant.sku && (
                    <p className="mt-5 text-xs tracking-wider text-[#9b793c]">
                      SKU: {variant.sku}
                    </p>
                  )}

                  {variant.packaging_type && (
                    <p className="mt-3 text-sm text-[#68645c]">
                      Packaging: {variant.packaging_type}
                    </p>
                  )}

                  {variant.units_per_case !== null &&
                    variant.units_per_case !== undefined && (
                      <p className="mt-2 text-sm text-[#68645c]">
                        Pezzi per cartone: {variant.units_per_case}
                      </p>
                    )}

                  {variant.sales_channels?.length ? (
                    <div className="mt-5 border-t border-[#e4dccd] pt-4">
                      <p className="text-[10px] uppercase tracking-widest text-[#9b793c]">
                        Canali di vendita
                      </p>
                      <p className="mt-2 text-xs leading-6 text-[#68645c]">
                        {variant.sales_channels.join(", ")}
                      </p>
                    </div>
                  ) : null}

                </div>
              ))}

            </div>
          )}
        </div>
      </section>

      {/* INFORMAZIONI TECNICHE */}

      <section className="mx-auto max-w-7xl px-6 py-14">

        <p className="text-xs tracking-[0.3em] text-[#9b793c]">
          PRODUCT INFORMATION
        </p>

        <h2 className="mt-3 font-serif text-3xl font-light">
          Informazioni tecniche
        </h2>

        <div className="mt-9 grid gap-5 md:grid-cols-2">

          {technicalSections.map((section) => {
            const value = formatValue(section.value);

            if (!value) return null;

            return (
              <div
                key={section.label}
                className="border border-[#e4dccd] bg-white p-7"
              >
                <h3 className="mb-5 text-xs uppercase tracking-[0.2em] text-[#9b793c]">
                  {section.label}
                </h3>

                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-[#68645c]">
                  {value}
                </p>
              </div>
            );
          })}

        </div>
      </section>

      {/* SITO UFFICIALE */}

      {product.official_url && (
        <section className="border-t border-[#ded6c7] bg-white px-6 py-12 text-center">
          <p className="font-serif text-2xl">
            Vuoi saperne di più?
          </p>

          <a
            href={product.official_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-block text-sm tracking-wider text-[#9b793c] hover:underline"
          >
            VISITA IL SITO PASSERI TARTUFI →
          </a>
        </section>
      )}

      {/* FOOTER */}

      <footer className="bg-[#201e1a] px-6 py-10 text-center text-white">
        <p className="text-lg tracking-[0.2em]">
          PASSERI TARTUFI
        </p>

        <p className="mt-3 text-xs text-[#aaa49a]">
          The art of truffle cuisine.
        </p>
      </footer>

    </main>
  );
}
export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f8f6f1]">
          <p className="text-xs tracking-[0.3em] text-[#9b793c]">
            CARICAMENTO PRODOTTO...
          </p>
        </main>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}