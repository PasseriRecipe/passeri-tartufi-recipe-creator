
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string;
  name: string;
  category: string | null;
  slug: string;
};

export default function TestSupabasePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, category, slug")
        .eq("is_active", true)
        .order("name");

      if (error) {
        setError(error.message);
      } else {
        setProducts(data ?? []);
      }

      setLoading(false);
    }

    loadProducts();
  }, []);

  return (
    <main className="min-h-screen bg-[#f8f6f0] p-8 text-[#25231f]">
      <h1 className="mb-3 text-3xl font-semibold">
        Passeri Tartufi
      </h1>

      <p className="mb-8 text-sm text-gray-600">
        Test collegamento database Supabase
      </p>

      {loading && <p>Caricamento prodotti...</p>}

      {error && (
        <p className="text-red-700">
          Errore di collegamento: {error}
        </p>
      )}

      {!loading && !error && (
        <>
          <p className="mb-6 font-medium">
            Prodotti caricati: {products.length}
          </p>

          <div className="space-y-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="rounded-lg border border-gray-200 bg-white p-4"
              >
                <h2 className="font-semibold">{product.name}</h2>
                <p className="text-sm text-gray-500">
                  {product.category}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}