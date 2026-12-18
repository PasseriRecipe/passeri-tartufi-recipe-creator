
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type ProductVariant = {
  id: string;
  product_id: string;
  sku: string | null;
  format_name: string | null;
  net_content: string | null;
  packaging_type: string | null;
  units_per_case: number | null;
  sales_channels: string[] | null;
    image_url: string | null;
};

type Product = {
  id: string;
  name: string;
  category: string | null;
  description: string | null;
    image_url: string | null;
  truffle_type: string | null;
  official_url: string | null;
  slug: string;
  variants: ProductVariant[];
};

export default function CatalogoPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("Tutte");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCatalog() {
      setLoading(true);
      setError("");

      const { data: productData, error: productError } = await supabase
        .from("products")
        .select(
  "id, name, category, description, image_url, truffle_type, official_url, slug"
)
        .eq("is_active", true)
        .order("name");

      if (productError) {
        setError(productError.message);
        setLoading(false);
        return;
      }

      const productIds = (productData ?? []).map((product) => product.id);

      let variants: ProductVariant[] = [];

      if (productIds.length > 0) {
        const { data: variantData, error: variantError } = await supabase
          .from("product_variants")
          .select(
  "id, product_id, sku, format_name, net_content, packaging_type, units_per_case, sales_channels, image_url"
)
          .eq("is_active", true)
          .in("product_id", productIds);

        if (variantError) {
          setError(variantError.message);
          setLoading(false);
          return;
        }

        variants = (variantData ?? []) as ProductVariant[];
      }

      const catalog: Product[] = (productData ?? []).map((product) => ({
        ...product,
        variants: variants.filter(
          (variant) => variant.product_id === product.id
        ),
      }));

      setProducts(catalog);
      setLoading(false);
    }

    loadCatalog();
  }, []);

  
  const categories = useMemo(() => {
    const categoryOrder = [
      "Tartufi freschi",
      "Tartufi puri conservati",
      "Salse & Creme",
      "Condimenti",
      "Pasta & Riso",
      "Aperitivi Gourmet",
      "Specialità Gourmet",
      "Dolciumi",
    ];

    const availableCategories = Array.from(
      new Set(
        products
          .map((product) => product.category)
          .filter((category): category is string => Boolean(category))
      )
    ).sort((a, b) => {
      const indexA = categoryOrder.indexOf(a);
      const indexB = categoryOrder.indexOf(b);

      if (indexA === -1) return 1;
      if (indexB === -1) return -1;

      return indexA - indexB;
    });

    return ["Tutte", ...availableCategories];
  }, [products]);


  
  const filteredProducts = useMemo(() => {
    const categoryOrder = [
      "Tartufi freschi",
      "Tartufi puri conservati",
      "Salse & Creme",
      "Condimenti",
      "Pasta & Riso",
      "Aperitivi Gourmet",
      "Specialità Gourmet",
      "Dolciumi",
    ];

    return products
      .filter((product) => {
        const matchesCategory =
          selectedCategory === "Tutte" ||
          product.category === selectedCategory;

        const term = search.toLowerCase().trim();

        const matchesSearch =
          product.name.toLowerCase().includes(term) ||
          (product.description ?? "").toLowerCase().includes(term) ||
          (product.truffle_type ?? "").toLowerCase().includes(term) ||
          product.variants.some((variant) =>
            (variant.sku ?? "").toLowerCase().includes(term)
          );

        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        const indexA = categoryOrder.indexOf(a.category ?? "");
        const indexB = categoryOrder.indexOf(b.category ?? "");

        if (indexA === -1 && indexB !== -1) return 1;
        if (indexB === -1 && indexA !== -1) return -1;
        if (indexA !== indexB) return indexA - indexB;

        return a.name.localeCompare(b.name, "it");
      });
  }, [products, selectedCategory, search]);


  return (
    <main className="min-h-screen bg-[#f8f6f1] text-[#201e1a]">
      
      <section className="bg-[#201e1a] px-6 py-16 text-center text-white md:py-24">
        <p className="text-xs tracking-[0.35em] text-[#c5a46a]">
          THE PASSERI COLLECTION
        </p>

        <h1 className="mt-5 font-serif text-4xl font-light md:text-6xl">
          Il mondo Passeri Tartufi
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-[#d0cbc2]">
          Esplora i prodotti, scopri le loro caratteristiche e trova
          l&apos;ispirazione per la tua prossima creazione gastronomica.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14">
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-xs tracking-[0.25em] text-[#a17c3c]">
              PRODUCT DISCOVERY
            </p>

            <h2 className="mt-3 font-serif text-3xl font-light">
              Esplora il catalogo
            </h2>
          </div>

          <div className="w-full md:max-w-sm">
            <label
              htmlFor="product-search"
              className="mb-2 block text-xs text-[#777168]"
            >
              Cerca un prodotto o uno SKU
            </label>

            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Es. tartufo nero, olio, PAS01..."
              className="w-full border border-[#d8d0c2] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a17c3c]"
            />
          </div>
        </div>

        {loading && (
          <div className="py-20 text-center">
            <p className="font-serif text-2xl">
              Caricamento della collezione...
            </p>
            <p className="mt-3 text-sm text-[#777168]">
              Stiamo recuperando i prodotti Passeri Tartufi.
            </p>
          </div>
        )}

        {error && (
          <div className="border border-red-200 bg-red-50 p-6 text-sm text-red-800">
            Errore nel caricamento del catalogo: {error}
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="mb-10 flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`border px-4 py-2 text-xs transition ${
                    selectedCategory === category
                      ? "border-[#201e1a] bg-[#201e1a] text-white"
                      : "border-[#d8d0c2] bg-transparent text-[#625d55] hover:border-[#a17c3c]"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-[#777168]">
                {filteredProducts.length} prodotti visualizzati
              </p>

              <p className="text-xs text-[#a17c3c]">
                PASSERI TARTUFI
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="flex min-h-[300px] flex-col border border-[#e5ded2] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <Link
                    href={`/catalogo/${product.slug}`}
                    className="group flex flex-1 flex-col"
                    aria-label={`Scopri ${product.name}`}
                  >
                    <div className="mb-5 flex h-48 items-center justify-center overflow-hidden bg-[#f1eee7]">
  {product.image_url ? (
    <img
      src={product.image_url}
      alt={product.name}
      className="h-full w-full object-contain p-3"
    />
  ) : (
    <span className="font-serif text-3xl italic text-[#a17c3c]">
      P.
    </span>
  )}
</div>

                    <p className="text-[10px] tracking-[0.16em] text-[#a17c3c]">
                      {(product.category ?? "COLLEZIONE").toUpperCase()}
                    </p>

                    <h3 className="mt-3 font-serif text-xl group-hover:text-[#a17c3c]">
                      {product.name}
                    </h3>

                    {product.description && (
                      <p className="mt-2 text-sm leading-6 text-[#777168]">
                        {product.description}
                      </p>
                    )}

                    {product.truffle_type && (
                      <p className="mt-3 text-xs text-[#777168]">
                        {product.truffle_type}
                      </p>
                    )}

                    <div className="mt-5 border-t border-[#eee8de] pt-4">
                      <p className="text-[10px] tracking-widest text-[#a17c3c]">
                        FORMATI DISPONIBILI
                      </p>

                      {product.variants.length > 0 ? (
                        <div className="mt-3 space-y-3">
  {product.variants.map((variant) => (
    <div
      key={variant.id}
      className="flex items-center gap-3 border-b border-[#f1eee7] pb-3 text-xs text-[#625d55]"
    >
      {variant.image_url && (
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden bg-[#f1eee7]">
          <img
            src={variant.image_url}
            alt={`${product.name} ${variant.format_name || ""}`}
            className="h-full w-full object-contain p-1"
          />
        </div>
      )}

      <div>
        <p className="font-medium text-[#201e1a]">
          {variant.format_name ||
            variant.net_content ||
            "Formato disponibile"}
        </p>

        {variant.sku && (
          <p className="mt-1 text-[#898277]">
            SKU: {variant.sku}
          </p>
        )}

        {variant.units_per_case && (
          <p className="mt-1 text-[#898277]">
            {variant.units_per_case} pezzi per box
          </p>
        )}
      </div>
    </div>
  ))}
</div>
                      ) : (
                        <p className="mt-3 text-xs text-[#898277]">
                          Formati in aggiornamento.
                        </p>
                      )}
                    </div>

                    <span className="mt-auto pt-6 text-xs tracking-widest text-[#a17c3c]">
                      SCOPRI IL PRODOTTO →
                    </span>
                  </Link>

                  {product.official_url && (
                    <a
                      href={product.official_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 border-t border-[#eee8de] pt-4 text-xs tracking-widest text-[#a17c3c] hover:underline"
                    >
                      SCHEDA UFFICIALE →
                    </a>
                  )}
                </article>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="py-20 text-center">
                <p className="font-serif text-2xl">
                  Nessun prodotto trovato
                </p>

                <p className="mt-3 text-sm text-[#777168]">
                  Prova a modificare la ricerca o selezionare un&apos;altra categoria.
                </p>

                <button
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("Tutte");
                  }}
                  className="mt-6 border border-[#a17c3c] px-6 py-3 text-xs tracking-widest"
                >
                  RESET FILTRI
                </button>
              </div>
            )}
          </>
        )}

        <p className="mt-14 border-t border-[#e5ded2] pt-6 text-xs leading-6 text-[#898277]">
          Catalogo collegato al database Passeri Tartufi.
          Le informazioni vengono aggiornate attraverso il database aziendale.
        </p>
      </section>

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
