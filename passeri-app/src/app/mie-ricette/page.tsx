
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Recipe = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  culinary_style: string | null;
  servings: number;
  prep_minutes: number | null;
  cook_minutes: number | null;
  created_at: string;
  image_url: string | null;
};

export default function MyRecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generatingRecipeId, setGeneratingRecipeId] = useState<string | null>(null);
const [imageMessages, setImageMessages] = useState<Record<string, string>>({});

  async function deleteRecipe(recipeId: string) {
  const confirmed = window.confirm(
    "Vuoi davvero eliminare questa ricetta? L'operazione non può essere annullata."
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from("recipes")
    .delete()
    .eq("id", recipeId);

  if (error) {
    alert("Non è stato possibile eliminare la ricetta: " + error.message);
    return;
  }

  setRecipes((currentRecipes) =>
    currentRecipes.filter((recipe) => recipe.id !== recipeId)
  );
}
async function generateRecipeImage(recipeId: string) {
  setGeneratingRecipeId(recipeId);

  setImageMessages((current) => ({
    ...current,
    [recipeId]: "",
  }));

  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      throw new Error("Accedi al tuo account per generare l'immagine.");
    }

    const response = await fetch("/api/generate-image", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ recipeId }),
    });

    const result = await response.json();

    if (!response.ok || !result.success || !result.imagePath) {
      throw new Error(
        result.error || "Non è stato possibile generare l'immagine."
      );
    }

    setRecipes((currentRecipes) =>
      currentRecipes.map((recipe) =>
        recipe.id === recipeId
          ? { ...recipe, image_url: result.imagePath }
          : recipe
      )
    );

    setImageMessages((current) => ({
      ...current,
      [recipeId]: "Immagine generata correttamente.",
    }));
  } catch (error) {
    setImageMessages((current) => ({
      ...current,
      [recipeId]:
        error instanceof Error
          ? error.message
          : "Errore durante la generazione dell'immagine.",
    }));
  } finally {
    setGeneratingRecipeId(null);
  }
}
  useEffect(() => {
    async function loadRecipes() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Accedi al tuo account per visualizzare le ricette.");
        setLoading(false);
        return;
      }

      const { data, error: recipesError } = await supabase
        .from("recipes")
        .select(
         "id, title, description, category, culinary_style, servings, prep_minutes, cook_minutes, created_at, image_url"
        )
        .eq("created_by", user.id)
        .eq("visibility", "private")
        .order("created_at", { ascending: false });

      if (recipesError) {
        setError("Non è stato possibile caricare le tue ricette.");
        setLoading(false);
        return;
      }

      setRecipes(data ?? []);
      setLoading(false);
    }

    loadRecipes();
  }, []);

  return (
    <main className="min-h-screen bg-[#f8f6f1] text-[#201e1a]">
      

      <div className="mx-auto max-w-7xl px-6 py-14 md:py-20">
        <p className="text-xs tracking-[0.3em] text-[#a17c3c]">
          PASSERI AI CHEF
        </p>

        <h1 className="mt-3 font-serif text-4xl font-light md:text-5xl">
          Le mie ricette
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#625d53]">
          Il tuo archivio gastronomico personale.
          Ritrova le ricette create con i prodotti Passeri Tartufi.
        </p>

        <div className="mt-10 border-t border-[#c9b58f] pt-8">
          {loading ? (
            <p className="text-sm text-gray-500">
              Caricamento delle tue ricette...
            </p>
          ) : error ? (
            <div className="border border-[#e5ded2] bg-white p-6">
              <p className="text-sm text-red-700">{error}</p>
              <Link
                href="/accedi"
                className="mt-4 inline-block text-xs font-semibold tracking-widest text-[#a17c3c] hover:underline"
              >
                ACCEDI AL TUO ACCOUNT
              </Link>
            </div>
          ) : recipes.length === 0 ? (
            <div className="border border-[#e5ded2] bg-white px-6 py-16 text-center">
              <p className="font-serif text-2xl font-light">
                Il tuo archivio è ancora vuoto
              </p>
              <p className="mt-3 text-sm text-gray-500">
                Crea la tua prima ricetta e salvala nel tuo archivio personale.
              </p>
              <Link
                href="/recipe-creator"
                className="mt-7 inline-block bg-[#a17c3c] px-7 py-4 text-xs tracking-widest text-white transition hover:bg-[#87652f]"
              >
                CREA LA PRIMA RICETTA
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-6 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  {recipes.length}{" "}
                  {recipes.length === 1 ? "ricetta salvata" : "ricette salvate"}
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {recipes.map((recipe) => (
                  <article
                    key={recipe.id}
                    className="flex flex-col border border-[#e5ded2] bg-white p-6 transition hover:border-[#c9b58f]"
                  >
                    <p className="text-[10px] tracking-[0.2em] text-[#a17c3c]">
                      {recipe.category || "RICETTA"}
                    </p>

                    <h2 className="mt-3 font-serif text-2xl font-light">
                      {recipe.title}
                    </h2>

                    <p className="mt-3 line-clamp-3 text-sm leading-7 text-gray-500">
                      {recipe.description || "Nessuna descrizione disponibile."}
                    </p>

                    <div className="mt-6 border-t border-[#eee9e0] pt-4 text-xs text-gray-500">
                      <p>
                        Stile: {recipe.culinary_style || "Non specificato"}
                      </p>
                      <p className="mt-2">
                        Porzioni: {recipe.servings}
                      </p>
                      <p className="mt-2">
                        Preparazione: {recipe.prep_minutes ?? "—"} min
                      </p>
                      <p className="mt-2">
                        Creata il:{" "}
                        {new Date(recipe.created_at).toLocaleDateString("it-IT")}
                      </p>
                    </div>

                   <div className="mt-auto pt-6">
  <div className="flex flex-wrap gap-3">
    <Link
      href={`/mie-ricette/${recipe.id}`}
      className="inline-block border border-[#c9b58f] px-4 py-3 text-[10px] tracking-widest text-[#8b6b34] transition hover:bg-[#a17c3c] hover:text-white"
    >
      APRI RICETTA →
    </Link>

    {!recipe.image_url && (
      <button
        type="button"
        onClick={() => generateRecipeImage(recipe.id)}
        disabled={generatingRecipeId !== null}
        className="inline-block border border-[#a17c3c] px-4 py-3 text-[10px] tracking-widest text-[#8b6b34] transition hover:bg-[#a17c3c] hover:text-white disabled:opacity-50"
      >
        {generatingRecipeId === recipe.id
          ? "GENERAZIONE IMMAGINE..."
          : "GENERA IMMAGINE"}
      </button>
    )}

    <button
      type="button"
      onClick={() => deleteRecipe(recipe.id)}
      className="inline-block border border-red-200 px-4 py-3 text-[10px] tracking-widest text-red-700 transition hover:bg-red-700 hover:text-white"
    >
      ELIMINA
    </button>

      {imageMessages[recipe.id] && (
    <p className="mt-3 text-xs text-[#8b6b34]">
      {imageMessages[recipe.id]}
    </p>
  )}
  
  </div>

  <p className="mt-3 text-[10px] tracking-widest text-gray-400">
    BOZZA PRIVATA
  </p>
</div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
