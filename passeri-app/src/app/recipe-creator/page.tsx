
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string;
  name: string;
  category: string | null;
  official_url: string | null;
};

const categories = [
  "Antipasto",
  "Primo piatto",
  "Secondo piatto",
  "Dessert",
  "Finger food",
  "Aperitivo",
  "Street food",
  "Piatto unico",
];

const styles = [
  "Casalinga",
  "Trattoria",
  "Ristorante",
  "Fine Dining",
  "Street Food",
  "Fusion",
];
type GeneratedRecipe = {
  title: string;
  description: string;
  category: string;
  culinary_style: string;
  servings: number;
  prep_minutes: number | null;
  cook_minutes: number | null;
  difficulty: string;
  chef_name: string | null;
  final_weight: number | null;
  portion_weight: number | null;
  equipment: string[];
  allergens: string[];
  storage_instructions: string;
  storage_duration: string;
  blast_chilling_instructions: string;
  regeneration_instructions: string;
  professional_notes: string;
  ingredients: {
        id?: string;
    ingredient_name: string;
    quantity: number | null;
    unit: string;
    is_optional: boolean;
    notes: string;
    source_type: "generic" | "passeri" | "other";
  }[];
  steps: {
    step_number: number;
    instruction: string;
    duration_minutes: number | null;
    temperature: number | null;
    temperature_unit: string;
    equipment: string;
    technique: string;
    speed_or_power: string;
    professional_notes: string;
    is_critical: boolean;
  }[];
  linked_products: string[];
};

function RecipeCreatorContent() {
    const searchParams = useSearchParams();
  const editRecipeId = searchParams.get("edit");
  
  const [userRole, setUserRole] = useState<
  "private" | "professional" | "admin" | null
>(null);

const [roleLoading, setRoleLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [category, setCategory] = useState("Primo piatto");
  const [servings, setServings] = useState(4);
  const [style, setStyle] = useState("Ristorante");
  const [pantry, setPantry] = useState("");
  const [pantryIngredients, setPantryIngredients] = useState<
  {
    id: string;
    name: string;
    category: string | null;
    commercial?: {
      supplier: string | null;
      purchase_format: string | null;
      purchase_quantity: number | null;
      purchase_unit: string | null;
      purchase_price: number | null;
      base_unit: string | null;
      yield_percentage: number | null;
      allergens: string[] | null;
      notes: string | null;
    } | null;
  }[]
>([]);
const [pantryLoading, setPantryLoading] = useState(true);
const [pantrySearch, setPantrySearch] = useState("");
const [selectedPantryIds, setSelectedPantryIds] = useState<string[]>([]);
const [newIngredientName, setNewIngredientName] = useState("");
const [newIngredientCategory, setNewIngredientCategory] = useState("Altro");
const [addingIngredient, setAddingIngredient] = useState(false);
const [editingIngredientId, setEditingIngredientId] = useState<string | null>(null);
const [showAddIngredient, setShowAddIngredient] = useState(false);
const [ingredientMessage, setIngredientMessage] = useState("");
const [newPurchaseFormat, setNewPurchaseFormat] = useState("");
const [newPurchaseQuantity, setNewPurchaseQuantity] = useState("1");
const [newPurchaseUnit, setNewPurchaseUnit] = useState("kg");
const [newPurchasePrice, setNewPurchasePrice] = useState("");
const [newSupplier, setNewSupplier] = useState("");
const [newBaseUnit, setNewBaseUnit] = useState("g");
const [newYieldPercentage, setNewYieldPercentage] = useState("100");
const [newAllergens, setNewAllergens] = useState("");
const [newIngredientNotes, setNewIngredientNotes] = useState("");
  const [preferences, setPreferences] = useState("");
  const [generated, setGenerated] = useState<GeneratedRecipe | null>(null);
  const [showPantryConfirmation, setShowPantryConfirmation] = useState(false);

const [missingPantryIngredients, setMissingPantryIngredients] = useState<
  GeneratedRecipe["ingredients"]
>([]);
  const [editProductsLoaded, setEditProductsLoaded] = useState(false);
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");

const [saving, setSaving] = useState(false);
const [savedRecipeId, setSavedRecipeId] = useState<string | null>(null);
const [generatingImage, setGeneratingImage] = useState(false);
const [imageMessage, setImageMessage] = useState("");
const [recipeImagePath, setRecipeImagePath] = useState<string | null>(null);
const [recipeImageUrl, setRecipeImageUrl] = useState<string | null>(null);
const [saveMessage, setSaveMessage] = useState("");

useEffect(() => {
  async function loadUserRole() {
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setUserRole(null);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

     if (error) {
  console.error("Errore caricamento ruolo:", error.message);
  console.error("Dettagli errore:", error);
  setUserRole("private");
  return;
}

      setUserRole(data.role);
    } catch (error) {
      console.error("Errore verifica ruolo:", error);
      setUserRole("private");
    } finally {
      setRoleLoading(false);
    }
  }

  loadUserRole();
}, []);


useEffect(() => {
  if (roleLoading) return;

  async function loadPantryIngredients() {
    setPantryLoading(true);

    const { data, error } = await supabase
      .from("ingredient_catalog")
      .select("id, name, category")
      .eq("is_active", true)
      .order("name");

  if (error) {
  console.error(
    "Errore caricamento dispensa:",
    error.message,
    error.code,
    error.details,
    error.hint
  );

  setPantryLoading(false);
  return;
}

    const isProfessional =
      userRole === "professional" || userRole === "admin";

    let commercialByIngredient: Record<string, {
      supplier: string | null;
      purchase_format: string | null;
      purchase_quantity: number | null;
      purchase_unit: string | null;
      purchase_price: number | null;
      base_unit: string | null;
      yield_percentage: number | null;
      allergens: string[] | null;
      notes: string | null;
    }> = {};

    if (isProfessional) {
      const { data: commercialData, error: commercialError } =
        await supabase
          .from("ingredient_commercial_data")
          .select(
            "ingredient_id, supplier, purchase_format, purchase_quantity, purchase_unit, purchase_price, base_unit, yield_percentage, allergens, notes"
          );

      if (commercialError) {
        console.error(
          "Errore caricamento dati commerciali:",
          commercialError
        );
      } else {
        (commercialData || []).forEach((item) => {
          commercialByIngredient[item.ingredient_id] = {
            supplier: item.supplier,
            purchase_format: item.purchase_format,
            purchase_quantity: item.purchase_quantity,
            purchase_unit: item.purchase_unit,
            purchase_price: item.purchase_price,
            base_unit: item.base_unit,
            yield_percentage: item.yield_percentage,
            allergens: Array.isArray(item.allergens)
              ? item.allergens
              : null,
            notes: item.notes,
          };
        });
      }
    }

    setPantryIngredients(
      (data || []).map((ingredient) => ({
        ...ingredient,
        commercial: commercialByIngredient[ingredient.id] || null,
      }))
    );

    setPantryLoading(false);
  }

  loadPantryIngredients();
}, [roleLoading, userRole]);


useEffect(() => {
    async function loadProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, category")
        .eq("is_active", true)
        .order("name");

      if (error) {
        setError("Non è stato possibile caricare il catalogo prodotti.");
        setProductsLoading(false);
        return;
      }

      const loadedProducts = (data || []) as Product[];
      setProducts(loadedProducts);

      const requestedProduct = new URLSearchParams(
        window.location.search
      ).get("product");

      if (requestedProduct) {
        const match = loadedProducts.find(
          (product) =>
            product.name.toLowerCase() === requestedProduct.toLowerCase()
        );

        if (match) {
          setSelectedProducts([match.name]);
        }
      }

      setProductsLoading(false);
    }

    loadProducts();
  }, []);

   useEffect(() => {
  if (!editRecipeId) return;

  async function loadRecipeToEdit() {
    try {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Devi effettuare l'accesso per modificare la ricetta.");
      }

      const { data: recipeData, error: recipeError } = await supabase
        .from("recipes")
        .select("*")
        .eq("id", editRecipeId)
        .eq("created_by", user.id)
        .eq("visibility", "private")
        .single();

      if (recipeError || !recipeData) {
        throw new Error("Non è stato possibile caricare la ricetta.");
      }

      const [
        { data: ingredientData, error: ingredientError },
        { data: stepData, error: stepError },
        { data: productData, error: productError },
      ] = await Promise.all([
        supabase
          .from("recipe_ingredients")
          .select("*")
          .eq("recipe_id", editRecipeId)
          .order("ingredient_name"),
        supabase
          .from("recipe_steps")
          .select("*")
          .eq("recipe_id", editRecipeId)
          .order("step_number"),
        supabase
          .from("recipe_products")
          .select("product_id, products(id, name, official_url)")
          .eq("recipe_id", editRecipeId),
      ]);

      if (ingredientError) throw ingredientError;
      if (stepError) throw stepError;
      if (productError) throw productError;

      const linkedProducts = (productData || [])
  .map((item: any) => {
    const product = Array.isArray(item.products)
      ? item.products[0]
      : item.products;

    return product ? product.name : null;
  })
  .filter((name): name is string => name !== null);

setGenerated({
  ...recipeData,
  ingredients: ingredientData || [],
  steps: stepData || [],
  linked_products: linkedProducts,
} as GeneratedRecipe);

setSelectedProducts(linkedProducts);
setSavedRecipeId(editRecipeId);
if (recipeData.image_url) {
  setRecipeImagePath(recipeData.image_url);

  const { data: imageData, error: imageError } =
    await supabase.storage
      .from("recipe-images")
      .createSignedUrl(recipeData.image_url, 3600);

  if (imageError) {
    console.error("Errore caricamento immagine:", imageError);
  } else {
    setRecipeImageUrl(imageData.signedUrl);
  }
}
setEditProductsLoaded(true);

setSaveMessage("Ricetta caricata: puoi modificarla.");
    } catch (err) {
      console.error("Errore caricamento ricetta:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Errore durante il caricamento della ricetta."
      );
    } finally {
      setLoading(false);
    }
  }

  loadRecipeToEdit();
}, [editRecipeId]);

  function toggleProduct(product: string) {
    setSelectedProducts((current) =>
      current.includes(product)
        ? current.filter((item) => item !== product)
        : [...current, product]
    );

    setGenerated(null);
    setError("");
  }

  async function generateRecipe() {
    if (selectedProducts.length === 0) {
      setError("Seleziona almeno un prodotto Passeri Tartufi.");
      return;
    }

    setLoading(true);
    setError("");
    setGenerated(null);

    try {
      const response = await fetch("/api/generate-recipe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productNames: selectedProducts,
          category,
          servings,
          culinaryStyle: style,
          pantryIngredients: pantry,
          preferences,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Errore durante la generazione della ricetta."
        );
      }

      const recipe = data.recipe as GeneratedRecipe;

const normalizeIngredientName = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const existingPantryNames = new Set(
  pantryIngredients.map((item) =>
    normalizeIngredientName(item.name)
  )
);

const missingIngredients = recipe.ingredients.filter(
  (ingredient, index, array) => {
    if (ingredient.source_type === "passeri") return false;

    const normalizedName = normalizeIngredientName(
      ingredient.ingredient_name
    );

    return (
      normalizedName &&
      !existingPantryNames.has(normalizedName) &&
      array.findIndex(
        (item) =>
          item.source_type !== "passeri" &&
          normalizeIngredientName(item.ingredient_name) === normalizedName
      ) === index
    );
  }
);

setGenerated(recipe);
setMissingPantryIngredients(missingIngredients);
setShowPantryConfirmation(missingIngredients.length > 0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Si è verificato un errore. Riprova."
      );
    } finally {
      setLoading(false);
    }
  }
async function confirmAddMissingIngredients() {
  if (missingPantryIngredients.length === 0) {
    setShowPantryConfirmation(false);
    return;
  }

  setAddingIngredient(true);
  setIngredientMessage("");

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      throw new Error("Devi effettuare l'accesso.");
    }

    const isProfessional =
      userRole === "professional" || userRole === "admin";

    const addedIngredients: typeof pantryIngredients = [];

    for (const ingredient of missingPantryIngredients) {
      const { data, error } = await supabase
        .from("ingredient_catalog")
        .insert({
          created_by: user.id,
          name: ingredient.ingredient_name.trim(),
          category: "Altro",
          is_active: true,
        })
        .select("id, name, category, official_url")
        .single();

      if (error) throw error;

      if (isProfessional) {
        const { error: commercialError } = await supabase
          .from("ingredient_commercial_data")
          .insert({
            ingredient_id: data.id,
            created_by: user.id,
            supplier: null,
            purchase_format: null,
            purchase_quantity: null,
            purchase_unit: null,
            purchase_price: null,
            base_unit: null,
            yield_percentage: 100,
            allergens: [],
            notes: null,
          });

        if (commercialError) {
          await supabase
            .from("ingredient_catalog")
            .delete()
            .eq("id", data.id);

          throw commercialError;
        }
      }

      addedIngredients.push({
        ...data,
        commercial: isProfessional
          ? {
              supplier: null,
              purchase_format: null,
              purchase_quantity: null,
              purchase_unit: null,
              purchase_price: null,
              base_unit: null,
              yield_percentage: 100,
              allergens: [],
              notes: null,
            }
          : null,
      });
    }

    setPantryIngredients((current) =>
      [...current, ...addedIngredients].sort((a, b) =>
        a.name.localeCompare(b.name)
      )
    );

    setSelectedPantryIds((current) => [
      ...current,
      ...addedIngredients.map((item) => item.id),
    ]);

    setPantry((current) =>
      [
        current,
        ...addedIngredients.map((item) => item.name),
      ]
        .filter(Boolean)
        .join(", ")
    );

    setMissingPantryIngredients([]);
    setShowPantryConfirmation(false);
    setIngredientMessage(
      "Ingredienti mancanti registrati correttamente nella tua dispensa."
    );
  } catch (error) {
    console.error("Errore registrazione ingredienti mancanti:", error);

    setIngredientMessage(
      error instanceof Error
        ? error.message
        : "Errore durante la registrazione degli ingredienti."
    );
  } finally {
    setAddingIngredient(false);
  }
}

async function saveRecipe() {
  if (!generated) {
    return;
  }

  setSaving(true);
  setSaveMessage("");

  try {
    if (editRecipeId) {
      const { error } = await supabase.rpc(
        "update_passeri_recipe_full",
        {
          p_recipe_id: editRecipeId,
          p_recipe: generated,
          p_product_names: selectedProducts,
        }
      );

      if (error) {
        throw error;
      }

      setSavedRecipeId(editRecipeId);

      setSaveMessage(
        "Ricetta modificata e aggiornata correttamente nel tuo archivio personale."
      );

      console.log("Ricetta aggiornata:", editRecipeId);
    } else {
      const { data, error } = await supabase.rpc(
        "save_passeri_recipe",
        {
          p_recipe: generated,
          p_product_names: selectedProducts,
        }
      );

      if (error) {
        throw error;
      }

      setSavedRecipeId(data);

      setSaveMessage(
        "Ricetta salvata correttamente nel tuo archivio personale."
      );

      console.log("ID ricetta salvata:", data);
    }
  } catch (err) {
    console.error("Errore salvataggio ricetta:", err);

    const errorMessage =
      err && typeof err === "object" && "message" in err
        ? String(err.message)
        : String(err);

    setSaveMessage(
      `Errore durante il salvataggio: ${errorMessage}`
    );
  } finally {
    setSaving(false);
  }
}


async function generateRecipeImage() {
  if (!savedRecipeId) {
    setImageMessage("Salva prima la ricetta.");
    return;
  }

  setGeneratingImage(true);
  setImageMessage("");

  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      throw new Error("Accedi nuovamente al tuo account.");
    }

    const response = await fetch("/api/generate-image", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        recipeId: savedRecipeId,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Errore durante la generazione.");
    }

    setRecipeImagePath(result.imagePath);

const { data: imageData, error: imageError } = await supabase.storage
  .from("recipe-images")
  .createSignedUrl(result.imagePath, 3600);

if (imageError) {
  throw imageError;
}

setRecipeImageUrl(imageData.signedUrl);
setImageMessage("Immagine generata e salvata correttamente.");

  } catch (error) {
    console.error("Errore generazione immagine:", error);

    setImageMessage(
      error instanceof Error
        ? error.message
        : "Non è stato possibile generare l'immagine."
    );
  } finally {
    setGeneratingImage(false);
  }
}

function togglePantryIngredient(ingredient: {
  id: string;
  name: string;
  category: string | null;
}) {
  setSelectedPantryIds((current) => {
    const alreadySelected = current.includes(ingredient.id);

    const updated = alreadySelected
      ? current.filter((id) => id !== ingredient.id)
      : [...current, ingredient.id];

    const selectedNames = pantryIngredients
      .filter((item) => updated.includes(item.id))
      .map((item) => item.name);

    setPantry(selectedNames.join(", "));
    resetGenerated();

    return updated;
  });
}


async function updatePantryIngredient() {
  if (!editingIngredientId) return;

  const ingredientName = newIngredientName.trim();

  if (!ingredientName) {
    setIngredientMessage("Inserisci il nome dell'ingrediente.");
    return;
  }

  setAddingIngredient(true);
  setIngredientMessage("");

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    setIngredientMessage("Devi effettuare l'accesso.");
    setAddingIngredient(false);
    return;
  }

  const { error: catalogError } = await supabase
    .from("ingredient_catalog")
    .update({
      name: ingredientName,
      category: newIngredientCategory,
    })
    .eq("id", editingIngredientId);

  if (catalogError) {
    console.error("Errore aggiornamento ingrediente:", catalogError);
    setIngredientMessage("Errore durante la modifica dell'ingrediente.");
    setAddingIngredient(false);
    return;
  }

  const isProfessional =
    userRole === "professional" || userRole === "admin";

  const commercialValues = {
    supplier: newSupplier.trim() || null,
    purchase_format: newPurchaseFormat.trim() || null,
    purchase_quantity: newPurchaseQuantity
      ? Number(newPurchaseQuantity.replace(",", "."))
      : null,
    purchase_unit: newPurchaseUnit,
    purchase_price: newPurchasePrice
      ? Number(newPurchasePrice.replace(",", "."))
      : null,
    base_unit: newBaseUnit,
    yield_percentage: newYieldPercentage
      ? Number(newYieldPercentage.replace(",", "."))
      : 100,
    allergens: newAllergens
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    notes: newIngredientNotes.trim() || null,
  };

  if (isProfessional) {
    const { data: existingCommercial, error: searchError } =
      await supabase
        .from("ingredient_commercial_data")
        .select("id")
        .eq("ingredient_id", editingIngredientId)
        .maybeSingle();

    if (searchError) {
      console.error("Errore verifica dati commerciali:", searchError);
      setIngredientMessage("Errore durante la verifica dei dati commerciali.");
      setAddingIngredient(false);
      return;
    }

    const commercialResult = existingCommercial
      ? await supabase
          .from("ingredient_commercial_data")
          .update(commercialValues)
          .eq("ingredient_id", editingIngredientId)
      : await supabase
          .from("ingredient_commercial_data")
          .insert({
            ingredient_id: editingIngredientId,
            created_by: user.id,
            ...commercialValues,
          });

    if (commercialResult.error) {
      console.error(
        "Errore aggiornamento dati commerciali:",
        commercialResult.error
      );
      setIngredientMessage("Errore durante il salvataggio dei dati commerciali.");
      setAddingIngredient(false);
      return;
    }
  }

  setPantryIngredients((current) =>
    current.map((ingredient) =>
      ingredient.id === editingIngredientId
        ? {
            ...ingredient,
            name: ingredientName,
            category: newIngredientCategory,
            ...(isProfessional
              ? { commercial: commercialValues }
              : {}),
          }
        : ingredient
    ).sort((a, b) => a.name.localeCompare(b.name))
  );

  setEditingIngredientId(null);

  setNewIngredientName("");
  setNewIngredientCategory("Altro");
  setNewSupplier("");
  setNewPurchaseFormat("");
  setNewPurchaseQuantity("1");
  setNewPurchaseUnit("kg");
  setNewPurchasePrice("");
  setNewBaseUnit("g");
  setNewYieldPercentage("100");
  setNewAllergens("");
  setNewIngredientNotes("");

  setIngredientMessage("Ingrediente aggiornato correttamente.");
  setAddingIngredient(false);
}

async function deletePantryIngredient(
  ingredient: (typeof pantryIngredients)[number]
) {
  const confirmed = window.confirm(
    `Vuoi eliminare "${ingredient.name}" dalla tua dispensa? Le ricette già salvate manterranno i propri dati storici.`
  );

  if (!confirmed) return;

  setAddingIngredient(true);
  setIngredientMessage("");

  const { error } = await supabase
    .from("ingredient_catalog")
    .delete()
    .eq("id", ingredient.id);

  if (error) {
    console.error("Errore eliminazione ingrediente:", error);
    setIngredientMessage(
      "Errore durante l'eliminazione dell'ingrediente."
    );
    setAddingIngredient(false);
    return;
  }

  setPantryIngredients((current) =>
    current.filter((item) => item.id !== ingredient.id)
  );

  setSelectedPantryIds((current) =>
    current.filter((id) => id !== ingredient.id)
  );

  setEditingIngredientId((current) =>
    current === ingredient.id ? null : current
  );

  setIngredientMessage("Ingrediente eliminato dalla dispensa.");
  setAddingIngredient(false);
}

function editPantryIngredient(ingredient: (typeof pantryIngredients)[number]) {
  setEditingIngredientId(ingredient.id);
  setShowAddIngredient(true);

  setNewIngredientName(ingredient.name);
  setNewIngredientCategory(ingredient.category || "Altro");

  const commercial = ingredient.commercial;

  setNewSupplier(commercial?.supplier || "");
  setNewPurchaseFormat(commercial?.purchase_format || "");
  setNewPurchaseQuantity(
    commercial?.purchase_quantity?.toString() || "1"
  );
  setNewPurchaseUnit(commercial?.purchase_unit || "kg");
  setNewPurchasePrice(
    commercial?.purchase_price?.toString() || ""
  );
  setNewBaseUnit(commercial?.base_unit || "g");
  setNewYieldPercentage(
    commercial?.yield_percentage?.toString() || "100"
  );
  setNewAllergens(
    commercial?.allergens?.join(", ") || ""
  );
  setNewIngredientNotes(commercial?.notes || "");

  setIngredientMessage(
    "Stai modificando: " + ingredient.name
  );
}

async function addPantryIngredient() {
  const ingredientName = newIngredientName.trim();

  if (!ingredientName) {
    setIngredientMessage("Inserisci il nome dell'ingrediente.");
    return;
  }

  if (roleLoading) {
    setIngredientMessage("Attendi il caricamento del tuo profilo.");
    return;
  }

  setAddingIngredient(true);
  setIngredientMessage("");

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    setIngredientMessage("Devi effettuare l'accesso.");
    setAddingIngredient(false);
    return;
  }

  const { data, error } = await supabase
    .from("ingredient_catalog")
    .insert({
      created_by: user.id,
      name: ingredientName,
      category: newIngredientCategory,
      is_active: true,
    })
    .select("id, name, category")
    .single();

  if (error) {
    console.error("Errore inserimento ingrediente:", error);
    setIngredientMessage("Errore durante il salvataggio. Riprova.");
    setAddingIngredient(false);
    return;
  }

  const isProfessional =
    userRole === "professional" || userRole === "admin";

  if (isProfessional) {
    const { error: commercialError } = await supabase
      .from("ingredient_commercial_data")
      .insert({
  ingredient_id: data.id,
  created_by: user.id,

  supplier: newSupplier.trim() || null,

  purchase_format: newPurchaseFormat.trim() || null,
  purchase_quantity: newPurchaseQuantity
    ? Number(newPurchaseQuantity)
    : null,
  purchase_unit: newPurchaseUnit,
  purchase_price: newPurchasePrice
    ? Number(newPurchasePrice.replace(",", "."))
    : null,

  base_unit: newBaseUnit,
  yield_percentage: newYieldPercentage
    ? Number(newYieldPercentage.replace(",", "."))
    : 100,

  allergens: newAllergens
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean),

  notes: newIngredientNotes.trim() || null,
});

    if (commercialError) {
      console.error(
        "Errore salvataggio dati commerciali:",
        commercialError
      );

      const { error: deleteError } = await supabase
        .from("ingredient_catalog")
        .delete()
        .eq("id", data.id);

      if (deleteError) {
        console.error(
          "Errore eliminazione ingrediente incompleto:",
          deleteError
        );
      }

      setIngredientMessage(
        "Errore nel salvataggio dei dati commerciali. Riprova."
      );
      setAddingIngredient(false);
      return;
    }
  }

  setPantryIngredients((current) =>
  [
    ...current,
    {
      ...data,
      commercial:
        userRole === "professional" || userRole === "admin"
          ? {
              supplier: newSupplier.trim() || null,
              purchase_format: newPurchaseFormat.trim() || null,
              purchase_quantity: newPurchaseQuantity
                ? Number(newPurchaseQuantity)
                : null,
              purchase_unit: newPurchaseUnit,
              purchase_price: newPurchasePrice
                ? Number(newPurchasePrice.replace(",", "."))
                : null,
              base_unit: newBaseUnit,
              yield_percentage: newYieldPercentage
                ? Number(newYieldPercentage.replace(",", "."))
                : 100,
              allergens: newAllergens
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean),
              notes: newIngredientNotes.trim() || null,
            }
          : null,
    },
  ].sort((a, b) => a.name.localeCompare(b.name))
);

  setSelectedPantryIds((current) => [...current, data.id]);

  setPantry((current) =>
    current ? `${current}, ${data.name}` : data.name
  );

  setNewIngredientName("");
  setNewSupplier("");
setNewPurchaseFormat("");
setNewPurchaseQuantity("1");
setNewPurchaseUnit("kg");
setNewPurchasePrice("");
setNewBaseUnit("g");
setNewYieldPercentage("100");
setNewAllergens("");
setNewIngredientNotes("");
  resetGenerated();

  setIngredientMessage("Ingrediente aggiunto alla tua dispensa.");
  setAddingIngredient(false);
}


function resetGenerated() {
  setGenerated(null);
  setError("");
}

  return (
    <main className="min-h-screen bg-[#f8f6f1] text-[#201e1a]">
      
      <section className="bg-[#201e1a] px-6 py-16 text-center text-white md:py-20">
        <p className="text-xs tracking-[0.35em] text-[#c5a46a]">
          YOUR PERSONAL AI CHEF
        </p>
        <h1 className="mt-5 font-serif text-4xl font-light md:text-6xl">
          Recipe Creator
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#d0cbc2]">
          Scegli i tuoi prodotti Passeri, raccontaci cosa hai a disposizione
          e prepara il tuo prossimo progetto gastronomico.
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-14">
        <div className="mb-10">
          <p className="text-xs tracking-[0.25em] text-[#a17c3c]">
            STEP 01
          </p>
          <h2 className="mt-3 font-serif text-3xl font-light">
            Scegli i prodotti Passeri
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#777168]">
            Puoi selezionare uno o più prodotti da utilizzare come punto
            di partenza della ricetta.
          </p>
        </div>

        {productsLoading ? (
          <p className="text-sm text-[#777168]">Caricamento catalogo...</p>
        ) : products.length === 0 ? (
          <p className="text-sm text-[#777168]">
            Nessun prodotto disponibile. Verifica il collegamento al catalogo.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
           
{products.map((product) => {
  const selected = selectedProducts.includes(product.name);

  return (
    <div
      key={product.id}
      className={`border p-4 text-sm transition ${
        selected
          ? "border-[#a17c3c] bg-[#eee8dc]"
          : "border-[#e1dbd0] bg-white"
      }`}
    >
      <button
        type="button"
        onClick={() => toggleProduct(product.name)}
        aria-pressed={selected}
        className="flex w-full items-center justify-between text-left"
      >
        <span>
          {product.name}
          {product.category && (
            <span className="mt-1 block text-xs text-[#898277]">
              {product.category}
            </span>
          )}
        </span>

        <span
          className={`ml-3 flex h-6 w-6 shrink-0 items-center justify-center border text-xs ${
            selected
              ? "border-[#a17c3c] bg-[#a17c3c] text-white"
              : "border-[#d8d0c2] text-[#777168]"
          }`}
        >
          {selected ? "✓" : "+"}
        </span>
      </button>

      {product.official_url && (
        <a
          href={product.official_url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => event.stopPropagation()}
          className="mt-4 flex w-full items-center justify-center bg-[#201e1a] px-3 py-3 text-[10px] font-medium tracking-[0.15em] text-white transition hover:bg-[#a17c3c]"
        >
          ACQUISTA SU PASSERI TARTUFI ↗
        </a>
      )}
    </div>
  );
})}

        </div>
        )}

        <p className="mt-4 text-xs text-[#a17c3c]">
          {selectedProducts.length} prodotti selezionati
        </p>

        <div className="my-12 border-t border-[#e5ded2]" />

        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <p className="text-xs tracking-[0.25em] text-[#a17c3c]">
              STEP 02
            </p>
            <h2 className="mt-3 font-serif text-3xl font-light">
              Che cosa vuoi preparare?
            </h2>

            <label className="mb-2 mt-7 block text-xs text-[#777168]">
              Categoria della ricetta
            </label>
            <select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                resetGenerated();
              }}
              className="w-full border border-[#d8d0c2] bg-white px-4 py-4 text-sm outline-none focus:border-[#a17c3c]"
            >
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>

            <label className="mb-2 mt-7 block text-xs text-[#777168]">
              Numero di persone
            </label>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => {
                  setServings(Math.max(1, servings - 1));
                  resetGenerated();
                }}
                className="h-11 w-11 border border-[#d8d0c2] bg-white text-xl"
                aria-label="Diminuisci porzioni"
              >
                −
              </button>
              <span className="min-w-8 text-center font-serif text-2xl">
                {servings}
              </span>
              <button
                type="button"
                onClick={() => {
                  setServings(Math.min(100, servings + 1));
                  resetGenerated();
                }}
                className="h-11 w-11 border border-[#d8d0c2] bg-white text-xl"
                aria-label="Aumenta porzioni"
              >
                +
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs tracking-[0.25em] text-[#a17c3c]">
              STEP 03
            </p>
            <h2 className="mt-3 font-serif text-3xl font-light">
              Scegli il tuo stile
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#777168]">
              La stessa idea può diventare un piatto casalingo,
              una proposta gourmet o una creazione fusion.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3">
              {styles.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setStyle(item);
                    resetGenerated();
                  }}
                  className={`border px-4 py-4 text-sm transition ${
                    style === item
                      ? "border-[#201e1a] bg-[#201e1a] text-white"
                      : "border-[#d8d0c2] bg-white hover:border-[#a17c3c]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="my-12 border-t border-[#e5ded2]" />

        <div>
          <p className="text-xs tracking-[0.25em] text-[#a17c3c]">
            STEP 04
          </p>
          <h2 className="mt-3 font-serif text-3xl font-light">
            La tua dispensa
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#777168]">
            Inserisci gli ingredienti che hai a disposizione.
            L'intelligenza artificiale li utilizzerà per creare la ricetta
            e indicare eventuali ingredienti mancanti.
          </p>

<div className="mt-6 border border-[#d8d0c2] bg-[#F4F0E7] p-5">
  <div className="mb-4">
    
<h3 className="text-sm font-medium tracking-wide text-[#191919]">
  LA MIA DISPENSA
</h3>

<p className="mt-1 text-xs text-[#777168]">
  Seleziona gli ingredienti che hai già a disposizione.
</p>

<p className="mt-2 text-xs font-medium text-[#B49A62]">
  {roleLoading
    ? "Verifica account..."
    : userRole === "admin"
    ? "Account: Amministratore Passeri"
    : userRole === "professional"
    ? "Account: Professionista"
    : "Account: Privato"}
</p>

    <p className="mt-1 text-xs text-[#777168]">
      Seleziona gli ingredienti che hai già a disposizione.
    </p>
  </div>

  <input
    type="text"
    value={pantrySearch}
    onChange={(event) => setPantrySearch(event.target.value)}
    placeholder="Cerca un ingrediente..."
    className="w-full border border-[#d8d0c2] bg-white p-3 text-sm outline-none focus:border-[#B49A62]"
  />
<button
  type="button"
  onClick={() => setShowAddIngredient((current) => !current)}
  className="mt-4 w-full border border-[#B49A62] bg-white px-4 py-3 text-xs font-medium tracking-widest text-[#191919] transition hover:bg-[#F4F0E7]"
>
  {showAddIngredient
    ? "CHIUDI AGGIUNTA INGREDIENTE"
    : "AGGIUNGI INGREDIENTE ALLA MIA DISPENSA"}
</button>

{showAddIngredient && (
  <div className="mt-4 border border-[#d8d0c2] bg-white p-4">
  
<p className="mb-3 text-xs font-medium tracking-wide text-[#191919]">
  AGGIUNGI UN INGREDIENTE
</p>

<input
  type="text"
  value={newIngredientName}
  onChange={(event) => setNewIngredientName(event.target.value)}
  placeholder="Nome ingrediente..."
  className="w-full border border-[#d8d0c2] p-3 text-sm outline-none focus:border-[#B49A62]"
/>

<select
  value={newIngredientCategory}
  onChange={(event) => setNewIngredientCategory(event.target.value)}
  className="mt-3 w-full border border-[#d8d0c2] bg-white p-3 text-sm outline-none focus:border-[#B49A62]"
>
  <option value="Verdura e frutta">Verdura e frutta</option>
  <option value="Carne">Carne</option>
  <option value="Pesce">Pesce</option>
  <option value="Latticini e formaggi">Latticini e formaggi</option>
  <option value="Uova">Uova</option>
  <option value="Cereali e farine">Cereali e farine</option>
  <option value="Erbe e spezie">Erbe e spezie</option>
  <option value="Condimenti e oli">Condimenti e oli</option>
  <option value="Altro">Altro</option>
</select>

{(userRole === "professional" || userRole === "admin") && (
  <div className="mt-4 grid grid-cols-2 gap-3">
    <div className="col-span-2">
      <label className="mb-1 block text-xs text-[#777168]">
        Fornitore
      </label>
      <input
        type="text"
        value={newSupplier}
        onChange={(event) => setNewSupplier(event.target.value)}
        placeholder="Nome del fornitore"
        className="w-full border border-[#d8d0c2] p-3 text-sm outline-none focus:border-[#B49A62]"
      />
    </div>

    <div className="col-span-2">
      <label className="mb-1 block text-xs text-[#777168]">
        Formato di acquisto
      </label>
      <input
        type="text"
        value={newPurchaseFormat}
        onChange={(event) => setNewPurchaseFormat(event.target.value)}
        placeholder="Es. Confezione da 1 kg"
        className="w-full border border-[#d8d0c2] p-3 text-sm outline-none focus:border-[#B49A62]"
      />
    </div>

    <div>
      <label className="mb-1 block text-xs text-[#777168]">
        Quantità
      </label>
      <input
        type="number"
        min="0.001"
        step="any"
        value={newPurchaseQuantity}
        onChange={(event) => setNewPurchaseQuantity(event.target.value)}
        className="w-full border border-[#d8d0c2] p-3 text-sm outline-none focus:border-[#B49A62]"
      />
    </div>

    <div>
      <label className="mb-1 block text-xs text-[#777168]">
        Unità di acquisto
      </label>
      <select
        value={newPurchaseUnit}
        onChange={(event) => setNewPurchaseUnit(event.target.value)}
        className="w-full border border-[#d8d0c2] bg-white p-3 text-sm outline-none focus:border-[#B49A62]"
      >
        <option value="kg">kg</option>
        <option value="g">g</option>
        <option value="l">litri</option>
        <option value="ml">ml</option>
        <option value="pz">pezzi</option>
      </select>
    </div>

    <div className="col-span-2">
      <label className="mb-1 block text-xs text-[#777168]">
        Prezzo di acquisto (€)
      </label>
      <input
        type="number"
        min="0"
        step="0.01"
        value={newPurchasePrice}
        onChange={(event) => setNewPurchasePrice(event.target.value)}
        placeholder="Es. 12,50"
        className="w-full border border-[#d8d0c2] p-3 text-sm outline-none focus:border-[#B49A62]"
      />
    </div>

    <div>
      <label className="mb-1 block text-xs text-[#777168]">
        Unità base per il calcolo
      </label>
      <select
        value={newBaseUnit}
        onChange={(event) => setNewBaseUnit(event.target.value)}
        className="w-full border border-[#d8d0c2] bg-white p-3 text-sm outline-none focus:border-[#B49A62]"
      >
        <option value="g">grammi (g)</option>
        <option value="ml">millilitri (ml)</option>
        <option value="pz">pezzi (pz)</option>
      </select>
    </div>

    <div>
      <label className="mb-1 block text-xs text-[#777168]">
        Resa utilizzabile (%)
      </label>
      <input
        type="number"
        min="0"
        max="100"
        step="0.1"
        value={newYieldPercentage}
        onChange={(event) => setNewYieldPercentage(event.target.value)}
        className="w-full border border-[#d8d0c2] p-3 text-sm outline-none focus:border-[#B49A62]"
      />
    </div>

    <div className="col-span-2">
      <label className="mb-1 block text-xs text-[#777168]">
        Allergeni
      </label>
      <input
        type="text"
        value={newAllergens}
        onChange={(event) => setNewAllergens(event.target.value)}
        placeholder="Es. Latte, glutine, frutta a guscio"
        className="w-full border border-[#d8d0c2] p-3 text-sm outline-none focus:border-[#B49A62]"
      />
      <p className="mt-1 text-xs text-[#999186]">
        Separa gli allergeni con una virgola.
      </p>
    </div>

    <div className="col-span-2">
      <label className="mb-1 block text-xs text-[#777168]">
        Note
      </label>
      <textarea
        value={newIngredientNotes}
        onChange={(event) => setNewIngredientNotes(event.target.value)}
        placeholder="Note sull'ingrediente..."
        rows={3}
        className="w-full border border-[#d8d0c2] p-3 text-sm outline-none focus:border-[#B49A62]"
      />
    </div>
  </div>
)}

<button
  type="button"
  onClick={
    editingIngredientId
      ? updatePantryIngredient
      : addPantryIngredient
  }
  disabled={addingIngredient}
  className="mt-3 w-full bg-[#191919] px-4 py-3 text-xs tracking-widest text-white transition hover:bg-[#B49A62] disabled:opacity-50"
>
  {addingIngredient
    ? "SALVATAGGIO..."
    : editingIngredientId
    ? "SALVA MODIFICHE"
    : "AGGIUNGI ALLA DISPENSA"}
</button>

{editingIngredientId && (
  <button
    type="button"
    onClick={() => {
      setEditingIngredientId(null);
      setNewIngredientName("");
      setNewIngredientCategory("Altro");
      setNewSupplier("");
      setNewPurchaseFormat("");
      setNewPurchaseQuantity("1");
      setNewPurchaseUnit("kg");
      setNewPurchasePrice("");
      setNewBaseUnit("g");
      setNewYieldPercentage("100");
      setNewAllergens("");
      setNewIngredientNotes("");
      setIngredientMessage("");
    }}
    disabled={addingIngredient}
    className="mt-2 w-full border border-[#d8d0c2] bg-white px-4 py-3 text-xs tracking-widest text-[#777168] hover:border-[#B49A62]"
  >
    ANNULLA MODIFICA
  </button>
)}


{ingredientMessage && (
  <p className="mt-3 text-xs text-[#777168]">
    {ingredientMessage}
  </p>
)}

  

  {ingredientMessage && (
    <p className="mt-3 text-xs text-[#777168]">
      {ingredientMessage}
    </p>
  )}
</div>
)}

  {pantryLoading ? (
    <p className="mt-4 text-xs text-[#777168]">
      Caricamento della dispensa...
    </p>
  ) : (
    
<div className="mt-4 space-y-5">
  {Object.entries(
    pantryIngredients
      .filter((ingredient) =>
        ingredient.name
          .toLowerCase()
          .includes(pantrySearch.toLowerCase())
      )
      .reduce<Record<string, typeof pantryIngredients>>(
        (groups, ingredient) => {
          const category = ingredient.category || "Altro";

          if (!groups[category]) {
            groups[category] = [];
          }

          groups[category].push(ingredient);
          return groups;
        },
        {}
      )
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([category, ingredients]) => (
      <div key={category}>
        <h4 className="mb-2 border-b border-[#d8d0c2] pb-2 text-xs font-semibold uppercase tracking-widest text-[#B49A62]">
          {category}
        </h4>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          
{ingredients.map((ingredient) => {
  const commercial = ingredient.commercial;

  const isProfessional =
    userRole === "professional" || userRole === "admin";

  let conversionFactor: number | null = null;

  if (commercial?.purchase_unit === "kg" && commercial.base_unit === "g") {
    conversionFactor = 1000;
  } else if (
    commercial?.purchase_unit === "g" &&
    commercial.base_unit === "g"
  ) {
    conversionFactor = 1;
  } else if (
    commercial?.purchase_unit === "l" &&
    commercial.base_unit === "ml"
  ) {
    conversionFactor = 1000;
  } else if (
    commercial?.purchase_unit === "ml" &&
    commercial.base_unit === "ml"
  ) {
    conversionFactor = 1;
  } else if (
    commercial?.purchase_unit === "pz" &&
    commercial.base_unit === "pz"
  ) {
    conversionFactor = 1;
  }

  const usableQuantity =
    commercial?.purchase_quantity != null &&
    conversionFactor !== null
      ? commercial.purchase_quantity *
        conversionFactor *
        ((commercial.yield_percentage ?? 100) / 100)
      : null;

  const costPerUnit =
    commercial?.purchase_price != null &&
    usableQuantity != null &&
    usableQuantity > 0
      ? commercial.purchase_price / usableQuantity
      : null;

  return (
    <div
      key={ingredient.id}
      className="flex items-start gap-3 border border-[#e5ded2] bg-white p-3 text-sm"
    >
      <input
        type="checkbox"
        checked={selectedPantryIds.includes(ingredient.id)}
        onChange={() => togglePantryIngredient(ingredient)}
        className="mt-1 accent-[#B49A62]"
      />

      <div className="min-w-0 flex-1">
        <span className="font-medium text-[#191919]">
          {ingredient.name}
        </span>

        {isProfessional && (
          <div className="mt-2 space-y-1 text-xs text-[#777168]">
            {commercial ? (
              <>
                {commercial.supplier && (
                  <p>
                    Fornitore: {commercial.supplier}
                  </p>
                )}

                {commercial.purchase_format && (
                  <p>
                    Formato: {commercial.purchase_format}
                  </p>
                )}

                {commercial.purchase_price != null && (
                  <p>
                    Prezzo: €{" "}
                    {commercial.purchase_price.toFixed(2)}
                  </p>
                )}

                {commercial.yield_percentage != null && (
                  <p>
                    Resa: {commercial.yield_percentage}%
                  </p>
                )}

                {costPerUnit != null && (
                  <p className="font-semibold text-[#B49A62]">
                    Costo effettivo: €{" "}
                    {costPerUnit.toFixed(4)}/
                    {commercial.base_unit}
                  </p>
                )}

                {commercial.purchase_price != null &&
                  conversionFactor === null && (
                    <p className="text-amber-700">
                      Verificare la compatibilità delle unità
                      di acquisto e di calcolo.
                    </p>
                  )}

                {commercial.allergens &&
                  commercial.allergens.length > 0 && (
                    <p>
                      Allergeni: {commercial.allergens.join(", ")}
                    </p>
                  )}

                {commercial.notes && (
                  <p>Note: {commercial.notes}</p>
                )}
              </>
            ) : (
              <p className="italic">
                Dati commerciali non inseriti.
              </p>
            )}
          </div>
        )}
      </div>

      
<div className="flex shrink-0 items-center gap-3">
  <button
    type="button"
    onClick={() => editPantryIngredient(ingredient)}
    className="text-[10px] font-semibold tracking-wider text-[#B49A62] hover:text-[#191919]"
  >
    MODIFICA
  </button>

  <button
    type="button"
    onClick={() => deletePantryIngredient(ingredient)}
    disabled={addingIngredient}
    className="text-[10px] font-semibold tracking-wider text-red-600 hover:text-red-800 disabled:opacity-50"
  >
    ELIMINA
  </button>
</div>

    </div>
  );
})}

        </div>
      </div>
    ))}
    
  {!pantryLoading &&
    pantryIngredients.filter((ingredient) =>
      ingredient.name
        .toLowerCase()
        .includes(pantrySearch.toLowerCase())
    ).length === 0 && (
      <p className="text-xs text-[#777168]">
        Nessun ingrediente trovato.
      </p>
    )}
</div>

  )}

  {!pantryLoading && pantryIngredients.length === 0 && (
    <p className="mt-4 text-xs text-[#777168]">
      Non hai ancora ingredienti salvati nella tua dispensa.
    </p>
  )}

  <p className="mt-4 text-xs text-[#777168]">
    Ingredienti selezionati: {selectedPantryIds.length}
  </p>
</div>

          <label htmlFor="pantry" className="mb-2 mt-6 block text-xs text-[#777168]">
            Ingredienti disponibili
          </label>
          <textarea
            id="pantry"
            value={pantry}
            onChange={(event) => {
              setPantry(event.target.value);
              resetGenerated();
            }}
            placeholder="Es. uova, burro, parmigiano, patate, funghi, panna..."
            rows={4}
            className="w-full border border-[#d8d0c2] bg-white p-4 text-sm outline-none focus:border-[#a17c3c]"
          />

          <label htmlFor="preferences" className="mb-2 mt-6 block text-xs text-[#777168]">
            Preferenze o indicazioni aggiuntive (facoltativo)
          </label>
          <textarea
            id="preferences"
            value={preferences}
            onChange={(event) => {
              setPreferences(event.target.value);
              resetGenerated();
            }}
            placeholder="Es. vegetariana, senza glutine, elegante ma semplice da preparare..."
            rows={3}
            className="w-full border border-[#d8d0c2] bg-white p-4 text-sm outline-none focus:border-[#a17c3c]"
          />
        </div>

        <div className="mt-12 border-t border-[#e5ded2] pt-9">
          <button
            type="button"
            onClick={generateRecipe}
            disabled={loading || productsLoading || products.length === 0}
            className="w-full bg-[#201e1a] px-8 py-5 text-xs tracking-[0.2em] text-white transition hover:bg-[#a17c3c] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "L'AI STA CREANDO LA RICETTA..." : "GENERA LA MIA RICETTA →"}
          </button>
          <p className="mt-4 text-center text-xs text-[#898277]">
            La tua ricetta verrà elaborata dall'intelligenza artificiale.
          </p>
        </div>

        {error && (
          <div className="mt-8 border border-red-200 bg-red-50 p-5 text-sm text-red-800">
            {error}
          </div>
        )}

        {loading && (
          <div className="mt-10 border border-[#c9b58f] bg-white p-8 text-center">
            <p className="font-serif text-2xl">Il tuo chef AI è al lavoro</p>
            <p className="mt-3 text-sm text-[#777168]">
              Stiamo elaborando gli ingredienti e creando la tua ricetta.
            </p>
          </div>
        )}

        
{generated && (
  <section className="mt-12 border border-[#c9b58f] bg-white p-6 md:p-9">
    <p className="text-xs tracking-[0.25em] text-[#a17c3c]">
      PASSERI AI CHEF
    </p>

    <h2 className="mt-3 font-serif text-3xl font-light">
      {generated.title}
    </h2>

    <p className="mt-4 text-sm leading-7 text-[#625d53]">
      {generated.description}
    </p>

    <div className="mt-6 grid grid-cols-2 gap-4 border-y border-[#e5ded2] py-5 md:grid-cols-4">
      <div>
        <p className="text-xs text-gray-500">PORZIONI</p>
        <p className="mt-1 font-semibold">{generated.servings}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">PREPARAZIONE</p>
        <p className="mt-1 font-semibold">
          {generated.prep_minutes ?? "—"} min
        </p>
      </div>
      <div>
        <p className="text-xs text-gray-500">COTTURA</p>
        <p className="mt-1 font-semibold">
          {generated.cook_minutes ?? "—"} min
        </p>
      </div>
      <div>
        <p className="text-xs text-gray-500">DIFFICOLTÀ</p>
        <p className="mt-1 font-semibold">{generated.difficulty}</p>
      </div>
    </div>
{showPantryConfirmation && (
  <div className="mt-8 border border-[#c9b58f] bg-[#faf8f3] p-6">
    <h3 className="font-serif text-xl text-[#201e1a]">
      Ingredienti mancanti nella tua dispensa
    </h3>

    <p className="mt-3 text-sm leading-6 text-[#5c574e]">
      Vuoi registrare gli ingredienti mancanti nella tua dispensa?
    </p>

    <ul className="mt-4 space-y-2 text-sm">
      {missingPantryIngredients.map((ingredient, index) => (
        <li key={index} className="text-[#403d37]">
          • {ingredient.ingredient_name}
        </li>
      ))}
    </ul>

    <div className="mt-6 flex flex-wrap gap-3">
      <button
        type="button"
        onClick={confirmAddMissingIngredients}
        disabled={addingIngredient}
        className="bg-[#201e1a] px-6 py-3 text-xs tracking-widest text-white transition hover:bg-[#a17c3c] disabled:opacity-50"
      >
        {addingIngredient ? "REGISTRAZIONE..." : "SÌ, REGISTRA"}
      </button>

      <button
        type="button"
        onClick={() => {
          setShowPantryConfirmation(false);
          setMissingPantryIngredients([]);
        }}
        disabled={addingIngredient}
        className="border border-[#c9c0b1] px-6 py-3 text-xs tracking-widest text-[#201e1a] transition hover:border-[#a17c3c] disabled:opacity-50"
      >
        NO, GRAZIE
      </button>
    </div>
  </div>
)}
    <div className="mt-9">
      <h3 className="font-serif text-2xl">Ingredienti</h3>
      <ul className="mt-4 space-y-3">
        {generated.ingredients.map((item, index) => (
          <li key={index} className="flex justify-between gap-4 border-b border-[#eee9e0] pb-3 text-sm">
            <span>
              {item.ingredient_name}
              {item.is_optional && (
                <span className="ml-2 text-xs text-gray-400">(facoltativo)</span>
              )}
              {item.source_type === "passeri" && (
                <span className="ml-2 text-xs text-[#a17c3c]">PASSERI</span>
              )}
            </span>
            <span className="whitespace-nowrap font-medium">
              {item.quantity ?? "q.b."} {item.unit}
            </span>
          </li>
        ))}
      </ul>
    </div>

    <div className="mt-10">
      <h3 className="font-serif text-2xl">Procedimento</h3>
      <div className="mt-5 space-y-6">
        {generated.steps.map((step) => (
          <div key={step.step_number} className="border-l-2 border-[#c9b58f] pl-5">
            <p className="text-xs tracking-widest text-[#a17c3c]">
              FASE {step.step_number}
            </p>
            <p className="mt-2 text-sm leading-7 text-[#403d37]">
              {step.instruction}
            </p>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
              {step.duration_minutes !== null && (
                <span>{step.duration_minutes} min</span>
              )}
              {step.temperature !== null && (
                <span>{step.temperature}° {step.temperature_unit}</span>
              )}
              {step.technique && <span>{step.technique}</span>}
            </div>
            {step.professional_notes && (
              <p className="mt-2 text-xs italic text-gray-500">
                {step.professional_notes}
              </p>
            )}
            {step.is_critical && (
              <p className="mt-2 text-xs font-semibold text-[#a17c3c]">
                FASE CRITICA
              </p>
            )}
          </div>
        ))}
      </div>
    </div>

    <div className="mt-10 grid gap-8 border-t border-[#e5ded2] pt-8 md:grid-cols-2">
      <div>
        <h3 className="font-serif text-xl">Attrezzatura</h3>
        <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-gray-600">
          {generated.equipment.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-serif text-xl">Allergeni</h3>
        <p className="mt-3 text-sm text-gray-600">
          {generated.allergens.length > 0
            ? generated.allergens.join(", ")
            : "Da verificare in base agli ingredienti e alle schede tecniche."}
        </p>
      </div>
    </div>

    <div className="mt-10 border-t border-[#e5ded2] pt-8">
      <h3 className="font-serif text-xl">Scheda tecnica professionale</h3>
      <div className="mt-4 grid gap-4 text-sm md:grid-cols-2">
        <p>Peso finale: {generated.final_weight ?? "Da definire"} g</p>
        <p>Peso porzione: {generated.portion_weight ?? "Da definire"} g</p>
        <p>Conservazione: {generated.storage_duration || "Da validare"}</p>
        <p>Chef: {generated.chef_name || "Non indicato"}</p>
      </div>

      {generated.storage_instructions && (
        <p className="mt-5 text-sm leading-7 text-gray-600">
          <strong>Conservazione:</strong> {generated.storage_instructions}
        </p>
      )}

      {generated.blast_chilling_instructions && (
        <p className="mt-3 text-sm leading-7 text-gray-600">
          <strong>Abbattimento:</strong> {generated.blast_chilling_instructions}
        </p>
      )}

      {generated.regeneration_instructions && (
        <p className="mt-3 text-sm leading-7 text-gray-600">
          <strong>Rigenerazione:</strong> {generated.regeneration_instructions}
        </p>
      )}

      {generated.professional_notes && (
        <p className="mt-5 border-l-2 border-[#c9b58f] pl-4 text-sm italic leading-7 text-gray-600">
          {generated.professional_notes}
        </p>
      )}
    </div>

    <div className="mt-8 border-t border-[#e5ded2] pt-6">
  <div className="flex flex-wrap gap-3">
    <button
      type="button"
      onClick={saveRecipe}
      disabled={saving}
      className="bg-[#a17c3c] px-6 py-3 text-xs tracking-[0.15em] text-white transition hover:bg-[#87652f] disabled:opacity-50"
    >
      {saving ? "SALVATAGGIO..." : "SALVA RICETTA"}
    </button>

    <button
  type="button"
  onClick={generateRecipeImage}
  disabled={!savedRecipeId || generatingImage || saving}
  className="border border-[#a17c3c] px-6 py-3 text-xs tracking-[0.15em] text-[#8b6b34] transition hover:bg-[#a17c3c] hover:text-white disabled:opacity-50"
>
  {generatingImage ? "GENERAZIONE IMMAGINE..." : "GENERA IMMAGINE"}
</button>

    <button
      type="button"
      onClick={generateRecipe}
      disabled={loading || saving}
      className="border border-[#a17c3c] px-6 py-3 text-xs tracking-[0.15em] text-[#8b6b34] transition hover:bg-[#a17c3c] hover:text-white disabled:opacity-50"
    >
      GENERA UNA NUOVA VERSIONE
    </button>
  </div>

  {saveMessage && (
    <p className="mt-4 text-sm text-[#8b6b34]">
      {saveMessage}
    </p>
  )}
  {imageMessage && (
  <p className="mt-3 text-sm text-[#8b6b34]">
    {imageMessage}
  </p>
)}
{recipeImageUrl && (
  <div className="mt-6">
    <img
      src={recipeImageUrl}
      alt="Immagine della ricetta"
      className="w-full max-w-xl rounded-sm object-cover"
    />
  </div>
)}
</div>
  </section>
)}

      </section>

      <footer className="bg-[#201e1a] px-6 py-10 text-center text-white">
        <p className="text-lg tracking-[0.2em]">PASSERI TARTUFI</p>
        <p className="mt-3 text-xs text-[#aaa49a]">
          The art of truffle cuisine.
        </p>
      </footer>
    </main>
  );
}
export default function RecipeCreatorPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Caricamento...</div>}>
      <RecipeCreatorContent />
    </Suspense>
  );
}