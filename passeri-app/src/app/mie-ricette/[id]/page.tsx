
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import jsPDF from "jspdf";

type Recipe = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  culinary_style: string | null;
  servings: number;
  prep_minutes: number | null;
  cook_minutes: number | null;
  difficulty: string | null;
  chef_name: string | null;
  final_weight: number | null;
  portion_weight: number | null;
  equipment: string[] | null;
  storage_instructions: string | null;
  storage_duration: string | null;
  blast_chilling_instructions: string | null;
  regeneration_instructions: string | null;
  allergens: string[] | null;
  professional_notes: string | null;
  created_at: string;
};

type Ingredient = {
  id: string;
  ingredient_name: string;
  quantity: number | null;
  unit: string | null;
  is_optional: boolean;
  notes: string | null;
  source_type: string | null;
  gross_quantity?: number | null;
  net_quantity?: number | null;
  unit_cost?: number | null;
  total_cost?: number | null;
  cost_currency?: string | null;
  supplier_snapshot?: string | null;
};

type Step = {
  id: string;
  step_number: number;
  instruction: string;
  duration_minutes: number | null;
  temperature: number | null;
  temperature_unit: string | null;
  equipment: string | null;
  technique: string | null;
  speed_or_power: string | null;
  professional_notes: string | null;
  is_critical: boolean;
};

type Product = {
  id: string;
  name: string;
  official_url: string | null;
};

function RecipeDetailContent() {
  const params = useParams();
  const recipeId = params.id as string;

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [recipeImageUrl, setRecipeImageUrl] = useState<string | null>(null);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [steps, setSteps] = useState<Step[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string>("private");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [openEditSection, setOpenEditSection] = useState("main");
const [editTitle, setEditTitle] = useState("");
const [editDescription, setEditDescription] = useState("");
const [editServings, setEditServings] = useState(1);
const [editCategory, setEditCategory] = useState("");
const [editCulinaryStyle, setEditCulinaryStyle] = useState("");
const [editPrepMinutes, setEditPrepMinutes] = useState<number | null>(null);
const [editCookMinutes, setEditCookMinutes] = useState<number | null>(null);
const [editDifficulty, setEditDifficulty] = useState("");
const [editChefName, setEditChefName] = useState("");
const [editFinalWeight, setEditFinalWeight] = useState<number | null>(null);
const [editPortionWeight, setEditPortionWeight] = useState<number | null>(null);
const [editEquipment, setEditEquipment] = useState<string[]>([]);
const [editStorageInstructions, setEditStorageInstructions] = useState("");
const [editStorageDuration, setEditStorageDuration] = useState("");
const [editBlastChilling, setEditBlastChilling] = useState("");
const [editRegeneration, setEditRegeneration] = useState("");
const [editAllergens, setEditAllergens] = useState<string[]>([]);
const [editProfessionalNotes, setEditProfessionalNotes] = useState("");
const [editIngredients, setEditIngredients] = useState<Ingredient[]>([]);
const [productIngredientIds, setProductIngredientIds] = useState<Record<string, string>>({});
const [editSteps, setEditSteps] = useState<Step[]>([]);
const [savingChanges, setSavingChanges] = useState(false);
const [editMessage, setEditMessage] = useState("");

  useEffect(() => {
    async function loadRecipe() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Accedi al tuo account per visualizzare questa ricetta.");
        setLoading(false);
        return;
      }

      const { data: profileData, error: profileError } = await supabase
  .from("profiles")
  .select("role")
  .eq("id", user.id)
  .maybeSingle();

if (profileError) {
  console.error("Errore caricamento ruolo:", profileError);
}

setUserRole(profileData?.role || "private");

      const { data: recipeData, error: recipeError } = await supabase
        .from("recipes")
        .select("*")
        .eq("id", recipeId)
        .eq("created_by", user.id)
        .eq("visibility", "private")
        .single();

      if (recipeError || !recipeData) {
        setError("Ricetta non trovata o non accessibile.");
        setLoading(false);
        return;
      }

      setRecipe(recipeData);
      // Recupera l'immagine della ricetta dal bucket privato
if (recipeData.image_url) {
  const { data: imageData, error: imageError } = await supabase.storage
    .from("recipe-images")
    .createSignedUrl(recipeData.image_url, 3600);

  if (imageError) {
    console.error("Errore caricamento immagine:", imageError);
  } else {
    setRecipeImageUrl(imageData.signedUrl);
  }
}
     
setEditTitle(recipeData.title || "");
setEditDescription(recipeData.description || "");
setEditServings(recipeData.servings || 1);

setEditCategory(recipeData.category || "");
setEditCulinaryStyle(recipeData.culinary_style || "");
setEditPrepMinutes(recipeData.prep_minutes ?? null);
setEditCookMinutes(recipeData.cook_minutes ?? null);
setEditDifficulty(recipeData.difficulty || "");
setEditChefName(recipeData.chef_name || "");
setEditFinalWeight(recipeData.final_weight ?? null);
setEditPortionWeight(recipeData.portion_weight ?? null);
setEditEquipment(recipeData.equipment ?? []);
setEditStorageInstructions(recipeData.storage_instructions || "");
setEditStorageDuration(recipeData.storage_duration || "");
setEditBlastChilling(recipeData.blast_chilling_instructions || "");
setEditRegeneration(recipeData.regeneration_instructions || "");
setEditAllergens(recipeData.allergens ?? []);
setEditProfessionalNotes(recipeData.professional_notes || "");


      const [
        { data: ingredientData, error: ingredientError },
        { data: stepData, error: stepError },
        { data: productData, error: productError },
      ] = await Promise.all([
        supabase
          .from("recipe_ingredients")
          .select("*")
          .eq("recipe_id", recipeId)
          .order("ingredient_name"),
        supabase
          .from("recipe_steps")
          .select("*")
          .eq("recipe_id", recipeId)
          .order("step_number"),
        supabase
          .from("recipe_products")
          .select("product_id, products(id, name, official_url)")
          .eq("recipe_id", recipeId),
      ]);

      if (ingredientError || stepError || productError) {
        setError("Non è stato possibile caricare tutti i dettagli della ricetta.");
        setLoading(false);
        return;
      }

setIngredients(ingredientData ?? []);
setSteps(stepData ?? []);

setEditIngredients(ingredientData ?? []);
setEditSteps(stepData ?? []);

     const linkedProducts = (productData ?? [])
  .map((item: any) => {
    const product = Array.isArray(item.products)
      ? item.products[0]
      : item.products;

    return product
      ? {
          id: product.id,
          name: product.name,
          official_url: product.official_url ?? null,
        }
      : null;
  })
  .filter((item): item is Product => item !== null);



setProducts(linkedProducts);
      const { data: availableProductData, error: availableProductError } =
  await supabase
    .from("products")
    .select("id, name, official_url")
    .eq("is_active", true)
    .order("name");

if (availableProductError) {
  setError("Non è stato possibile caricare il catalogo prodotti.");
  setLoading(false);
  return;
}

setAvailableProducts(availableProductData ?? []);
      setLoading(false);
    }

    loadRecipe();
  }, [recipeId]);

  


async function saveChanges() {
  if (!recipe) return;

  if (!editTitle.trim()) {
    setEditMessage("Inserisci il titolo della ricetta.");
    return;
  }

  if (editServings < 1) {
    setEditMessage("Il numero di porzioni deve essere almeno 1.");
    return;
  }

  setSavingChanges(true);
  setEditMessage("");

  try {
    const { error: saveError } = await supabase.rpc(
      "update_passeri_recipe_full",
      {
        p_recipe_id: recipeId,
        p_recipe: {
          title: editTitle.trim(),
          description: editDescription,
          servings: editServings,
          category: editCategory || null,
          culinary_style: editCulinaryStyle || null,
          prep_minutes: editPrepMinutes,
          cook_minutes: editCookMinutes,
          difficulty: editDifficulty || null,
          chef_name: editChefName || null,
          final_weight: editFinalWeight,
          portion_weight: editPortionWeight,
          equipment: editEquipment,
          allergens: editAllergens,
          storage_instructions: editStorageInstructions || null,
          storage_duration: editStorageDuration || null,
          blast_chilling_instructions: editBlastChilling || null,
          regeneration_instructions: editRegeneration || null,
          professional_notes: editProfessionalNotes || null,
          ingredients: editIngredients,
          steps: editSteps,
        },
        p_product_names: products.map((product) => product.name),
      }
    );

    if (saveError) {
      throw saveError;
    }

    setRecipe({
      ...recipe,
      title: editTitle.trim(),
      description: editDescription,
      servings: editServings,
      category: editCategory || null,
      culinary_style: editCulinaryStyle || null,
      prep_minutes: editPrepMinutes,
      cook_minutes: editCookMinutes,
      difficulty: editDifficulty || null,
      chef_name: editChefName || null,
      final_weight: editFinalWeight,
      portion_weight: editPortionWeight,
      equipment: editEquipment,
      allergens: editAllergens,
      storage_instructions: editStorageInstructions || null,
      storage_duration: editStorageDuration || null,
      blast_chilling_instructions: editBlastChilling || null,
      regeneration_instructions: editRegeneration || null,
      professional_notes: editProfessionalNotes || null,
    });

    setIngredients(editIngredients);
    setSteps(editSteps);
    setEditMessage("Ricetta aggiornata correttamente.");

  } catch (err: any) {
    console.log("DETTAGLIO ERRORE:", err?.message, err?.details, err?.hint, err?.code);

    const errorMessage =
      err?.message ||
      err?.details ||
      err?.hint ||
      JSON.stringify(err);

    setEditMessage("Errore durante il salvataggio: " + errorMessage);

  } finally {
    setSavingChanges(false);
  }
}


async function exportRecipePDF() {
  if (!recipe) return;

  const doc = new jsPDF();
const pageWidth = doc.internal.pageSize.getWidth();
const pageHeight = doc.internal.pageSize.getHeight();

// Caricamento del logo ufficiale Passeri
const logoResponse = await fetch("/passeri-logo.png");

if (!logoResponse.ok) {
  throw new Error("Impossibile caricare il logo Passeri.");
}

const logoBlob = await logoResponse.blob();

const logoData = await new Promise<string>((resolve, reject) => {
  const reader = new FileReader();

  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => reject(new Error("Errore lettura logo."));

  reader.readAsDataURL(logoBlob);
});

const logoProperties = doc.getImageProperties(logoData);
const logoWidth = 42;
const logoHeight =
  (logoWidth * logoProperties.height) / logoProperties.width;

const logoX = (pageWidth - logoWidth) / 2;

doc.addImage(
  logoData,
  "PNG",
  logoX,
  12,
  logoWidth,
  logoHeight
);

let y = Math.max(38, 20 + logoHeight);

  function addText(
    content: string,
    size = 10,
    bold = false,
    color = "#403d37"
  ) {
    doc.setFont("times", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(color);

    const lines = doc.splitTextToSize(content, pageWidth - 40);

    if (y + lines.length * 6 > pageHeight - 20) {
      doc.addPage();
      y = 22;
    }

    doc.text(lines, 20, y);
    y += lines.length * 6 + 3;
  }

  function addSection(title: string) {
  y += 6;

  // Titolo della sezione in oro Passeri
  addText(title.toUpperCase(), 12, true, "#B49A62");

  // Linea divisoria sottile in oro
  doc.setDrawColor(180, 154, 98);
  doc.setLineWidth(0.3);
  doc.line(20, y, pageWidth - 20, y);

  y += 8;
}

  // Intestazione editoriale Passeri
doc.setDrawColor(180, 154, 98);
doc.setLineWidth(0.6);
doc.line(20, y, pageWidth - 20, y);

y += 12;

// Titolo centrato
doc.setFont("times", "bold");
doc.setFontSize(10);
doc.setTextColor("#B49A62");
doc.text("SCHEDA TECNICA", pageWidth / 2, y, {
  align: "center",
});

y += 6;

// Sottotitolo centrato
doc.setFont("times", "normal");
doc.setFontSize(8);
doc.setTextColor("#777777");
doc.text(
  "PASSERI TARTUFI  |  LUXURY MEETS INNOVATION",
  pageWidth / 2,
  y,
  { align: "center" }
);

y += 8;

  // Titolo della ricetta
addText(recipe.title, 22, true, "#201e1a");

// Fotografia della ricetta
if (recipeImageUrl) {
  const imageResponse = await fetch(recipeImageUrl);

  if (imageResponse.ok) {
    const imageBlob = await imageResponse.blob();

    const imageData = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Errore lettura immagine."));
      reader.readAsDataURL(imageBlob);
    });

    const imageProperties = doc.getImageProperties(imageData);
    const imageWidth = 120;
    const imageHeight =
      (imageWidth * imageProperties.height) / imageProperties.width;

    if (y + imageHeight > pageHeight - 25) {
      doc.addPage();
      y = 22;
    }

    const imageX = (pageWidth - imageWidth) / 2;

    doc.addImage(
      imageData,
      "PNG",
      imageX,
      y,
      imageWidth,
      imageHeight
    );

    y += imageHeight + 8;
  }
}

// Descrizione
if (recipe.description) {
  addText(recipe.description, 11);

  }

  y += 4;

    // Dettagli ricetta: sei colonne
  if (y + 35 > pageHeight - 20) {
    doc.addPage();
    y = 22;
  }

  addSection("Dettagli ricetta");

  const recipeDetails = [
    { label: "CATEGORIA", value: recipe.category || "—" },
    { label: "STILE", value: recipe.culinary_style || "—" },
    { label: "PORZIONI", value: String(recipe.servings ?? "—") },
    { label: "PREPARAZIONE", value: `${recipe.prep_minutes ?? "—"} min` },
    { label: "COTTURA", value: `${recipe.cook_minutes ?? "—"} min` },
    { label: "DIFFICOLTÀ", value: recipe.difficulty || "—" },
  ];

  const detailsX = 20;
  const detailsWidth = pageWidth - 40;
  const columnWidth = detailsWidth / 6;

  const labelLines = recipeDetails.map((item) => {
    doc.setFont("times", "normal");
    doc.setFontSize(6.5);
    return doc.splitTextToSize(item.label, columnWidth - 3);
  });

  const valueLines = recipeDetails.map((item) => {
    doc.setFont("times", "bold");
    doc.setFontSize(8);
    return doc.splitTextToSize(item.value, columnWidth - 3);
  });

  const labelHeight = Math.max(...labelLines.map((lines) => lines.length)) * 3;
  const valueHeight = Math.max(...valueLines.map((lines) => lines.length)) * 4;

  recipeDetails.forEach((item, index) => {
    const x = detailsX + index * columnWidth;

    doc.setFont("times", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor("#8b7654");
    doc.text(labelLines[index], x + 1, y);

    doc.setFont("times", "bold");
    doc.setFontSize(8);
    doc.setTextColor("#191919");
    doc.text(valueLines[index], x + 1, y + labelHeight + 4);
  });

  y += labelHeight + valueHeight + 10;

  // Prodotti Passeri
  if (products.length > 0) {
    addSection("Prodotti Passeri utilizzati");
    products.forEach((product) => addText(product.name));
  }

  // Ingredienti
  addSection("Ingredienti");

  const ingredientX = 20;
  const quantityX = pageWidth - 72;
  const notesX = pageWidth - 62;
  const tableWidth = pageWidth - 40;

  const drawIngredientHeader = () => {
    doc.setFillColor(248, 246, 241);
    doc.rect(ingredientX, y, tableWidth, 8, "F");

    doc.setFont("times", "bold");
    doc.setFontSize(8);
    doc.setTextColor("#B49A62");

    doc.text("INGREDIENTE", ingredientX + 2, y + 5.5);
    doc.text("QUANTITÀ", quantityX, y + 5.5, { align: "right" });
    doc.text("NOTE", notesX, y + 5.5);

    y += 10;
  };

  drawIngredientHeader();

  ingredients.forEach((item) => {
    const quantity =
      item.quantity !== null
        ? `${item.quantity} ${item.unit || ""}`
        : "q.b.";

    const optional = item.is_optional ? " (facoltativo)" : "";
    const nameText = item.ingredient_name + optional;
    const notesText = item.notes || "";

    doc.setFont("times", "normal");
    doc.setFontSize(9);

    const nameLines = doc.splitTextToSize(
      nameText,
      quantityX - ingredientX - 12
    );

    const notesLines = notesText
      ? doc.splitTextToSize(notesText, 40)
      : [""];

    const rowHeight =
      Math.max(nameLines.length, notesLines.length, 1) * 4.5 + 4;

    if (y + rowHeight > pageHeight - 20) {
      doc.addPage();
      y = 22;
      drawIngredientHeader();
    }

    doc.setFont("times", "normal");
    doc.setFontSize(9);
    doc.setTextColor("#191919");
    doc.text(nameLines, ingredientX + 2, y + 4);

    doc.setFont("times", "bold");
    doc.setFontSize(9);
    doc.setTextColor("#B49A62");
    doc.text(quantity, quantityX, y + 4, { align: "right" });

    if (notesText) {
      doc.setFont("times", "normal");
      doc.setFontSize(8);
      doc.setTextColor("#777777");
      doc.text(notesLines, notesX, y + 4);
    }

    y += rowHeight;

    doc.setDrawColor(229, 222, 210);
    doc.setLineWidth(0.2);
    doc.line(ingredientX, y, ingredientX + tableWidth, y);
  });

  y += 5;

  // Procedimento
  addSection("Procedimento");

  steps.forEach((step) => {
    addText(`FASE ${step.step_number}`, 11, true, "#a17c3c");
    addText(step.instruction);

    if (step.duration_minutes !== null) {
      addText(`Durata: ${step.duration_minutes} minuti`, 9);
    }

    if (step.temperature !== null) {
      addText(
        `Temperatura: ${step.temperature}° ${step.temperature_unit || "C"}`,
        9
      );
    }

    if (step.technique) {
      addText(`Tecnica: ${step.technique}`, 9);
    }

    if (step.equipment) {
      addText(`Attrezzatura: ${step.equipment}`, 9);
    }

    if (step.professional_notes) {
      addText(`Nota professionale: ${step.professional_notes}`, 9);
    }

    y += 3;
  });

  // Scheda tecnica
  addSection("Scheda tecnica professionale");

  addText(`Chef: ${recipe.chef_name || "Non indicato"}`);
  addText(`Peso finale: ${recipe.final_weight ?? "—"} g`);
  addText(`Peso porzione: ${recipe.portion_weight ?? "—"} g`);
  addText(`Conservazione: ${recipe.storage_duration || "Da validare"}`);

  if (recipe.storage_instructions) {
    addText(`Istruzioni: ${recipe.storage_instructions}`);
  }

  if (recipe.blast_chilling_instructions) {
    addText(`Abbattimento: ${recipe.blast_chilling_instructions}`);
  }

  if (recipe.regeneration_instructions) {
    addText(`Rigenerazione: ${recipe.regeneration_instructions}`);
  }

  if (recipe.equipment?.length) {
    addText(`Attrezzatura: ${recipe.equipment.join(", ")}`);
  }

  if (recipe.allergens?.length) {
    addText(`Allergeni: ${recipe.allergens.join(", ")}`);
  } else {
    addText("Allergeni: Da verificare.");
  }

  if (recipe.professional_notes) {
    addText(`Note professionali: ${recipe.professional_notes}`);
  }

  // Data e numerazione pagine
  const totalPages = doc.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("times", "normal");
    doc.setFontSize(8);
    doc.setTextColor("#999999");
    doc.text(
      `PASSERI TARTUFI | Pagina ${i} di ${totalPages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: "center" }
    );
  }

  const filename = recipe.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  doc.save(`${filename || "ricetta-passeri"}.pdf`);
}

const isProfessional =
  userRole === "professional" || userRole === "admin";

const allIngredientsCosted =
  ingredients.length > 0 &&
  ingredients.every(
    (item) =>
      item.total_cost !== null &&
      item.total_cost !== undefined
  );

const totalFoodCost = allIngredientsCosted
  ? ingredients.reduce(
      (total, item) => total + Number(item.total_cost),
      0
    )
  : null;

  const foodCostPerPortion =
  totalFoodCost !== null && recipe && recipe.servings > 0
    ? totalFoodCost / recipe.servings
    : null;


  return (
    <main className="min-h-screen bg-[#f8f6f1] text-[#201e1a]">
     
      <div className="mx-auto max-w-5xl px-6 py-14 md:py-20">
        {loading ? (
          <p className="text-sm text-gray-500">Caricamento ricetta...</p>
        ) : error ? (
          <div className="border border-[#e5ded2] bg-white p-8">
            <p className="text-sm text-red-700">{error}</p>
            <Link
              href="/accedi"
              className="mt-5 inline-block text-xs tracking-widest text-[#a17c3c]"
            >
              ACCEDI
            </Link>
          </div>
        ) : recipe ? (
          <>
            <p className="text-xs tracking-[0.3em] text-[#a17c3c]">
              PASSERI AI CHEF · RICETTA PRIVATA
            </p>


<div className="mt-6">
  <button
    type="button"
    onClick={() => setEditing(true)}
    className="inline-block border border-[#a17c3c] px-5 py-3 text-xs tracking-widest text-[#8b6b34] hover:bg-[#a17c3c] hover:text-white"
  >
    MODIFICA RICETTA
  </button>
</div>

{editing && (
  <section className="mt-8 border border-[#c9b58f] bg-white p-6 md:p-9">
    <h2 className="font-serif text-3xl font-light">
      Modifica la tua ricetta
    </h2>

    <div className="mt-7 space-y-6">
    <button
  type="button"
  onClick={() =>
    setOpenEditSection(openEditSection === "main" ? "" : "main")
  }
  className={`group flex w-full items-center justify-between border-b py-5 text-left transition-colors duration-300 ${
    openEditSection === "main"
      ? "border-[#a17c3c]"
      : "border-[#e5ded2] hover:border-[#a17c3c]"
  }`}
>
  <span className="flex items-center gap-4">
    <span className="text-[10px] tracking-[0.18em] text-[#a17c3c]">
      01
    </span>
    <span className="text-xs font-medium tracking-[0.2em] text-[#201e1a]">
      INFORMAZIONI PRINCIPALI
    </span>
  </span>

  <span
    className={`flex h-7 w-7 items-center justify-center rounded-full border text-sm transition-all duration-300 ${
      openEditSection === "main"
        ? "rotate-180 border-[#a17c3c] text-[#a17c3c]"
        : "border-[#e5ded2] text-[#8b6b34] group-hover:border-[#a17c3c]"
    }`}
  >
    {openEditSection === "main" ? "−" : "+"}
  </span>
</button>

{openEditSection === "main" && (
  <div className="space-y-6">
      <div>
        <label className="block text-xs tracking-widest text-gray-500">
          TITOLO
        </label>
        <input
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          className="mt-2 w-full border border-[#e5ded2] p-3 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs tracking-widest text-gray-500">
          DESCRIZIONE
        </label>
        <textarea
          value={editDescription}
          onChange={(e) => setEditDescription(e.target.value)}
          rows={4}
          className="mt-2 w-full border border-[#e5ded2] p-3 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs tracking-widest text-gray-500">
          PORZIONI
        </label>
        <input
          type="number"
          min="1"
          value={editServings}
          onChange={(e) => setEditServings(Number(e.target.value))}
          className="mt-2 w-full border border-[#e5ded2] p-3 text-sm"
        />
      </div>
        </div>
)}
     <button
  type="button"
  onClick={() =>
    setOpenEditSection(openEditSection === "details" ? "" : "details")
  }
  className={`group mt-5 flex w-full items-center justify-between border-b py-5 text-left transition-colors duration-300 ${
    openEditSection === "details"
      ? "border-[#a17c3c]"
      : "border-[#e5ded2] hover:border-[#a17c3c]"
  }`}
>
  <span className="flex items-center gap-4">
    <span className="text-[10px] tracking-[0.18em] text-[#a17c3c]">
      02
    </span>
    <span className="text-xs font-medium tracking-[0.2em] text-[#201e1a]">
      DETTAGLI DELLA RICETTA
    </span>
  </span>

  <span
    className={`flex h-7 w-7 items-center justify-center rounded-full border text-sm transition-all duration-300 ${
      openEditSection === "details"
        ? "rotate-180 border-[#a17c3c] text-[#a17c3c]"
        : "border-[#e5ded2] text-[#8b6b34] group-hover:border-[#a17c3c]"
    }`}
  >
    {openEditSection === "details" ? "−" : "+"}
  </span>
</button>

{openEditSection === "details" && (
  <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">

  <div>
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      CATEGORIA
    </label>
    <input
      type="text"
      value={editCategory}
      onChange={(e) => setEditCategory(e.target.value)}
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
    />
  </div>

  <div>
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      STILE CULINARIO
    </label>
    <input
      type="text"
      value={editCulinaryStyle}
      onChange={(e) => setEditCulinaryStyle(e.target.value)}
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
    />
  </div>

  <div>
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      TEMPO DI PREPARAZIONE (MINUTI)
    </label>
    <input
      type="number"
      value={editPrepMinutes ?? ""}
      onChange={(e) =>
        setEditPrepMinutes(e.target.value === "" ? null : Number(e.target.value))
      }
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
    />
  </div>

  <div>
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      TEMPO DI COTTURA (MINUTI)
    </label>
    <input
      type="number"
      value={editCookMinutes ?? ""}
      onChange={(e) =>
        setEditCookMinutes(e.target.value === "" ? null : Number(e.target.value))
      }
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
    />
  </div>

  <div>
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      DIFFICOLTÀ
    </label>
    <input
      type="text"
      value={editDifficulty}
      onChange={(e) => setEditDifficulty(e.target.value)}
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
    />
  </div>

  <div>
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      CHEF
    </label>
    <input
      type="text"
      value={editChefName}
      onChange={(e) => setEditChefName(e.target.value)}
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
    />
  </div>

  <div>
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      PESO FINALE (G)
    </label>
    <input
      type="number"
      value={editFinalWeight ?? ""}
      onChange={(e) =>
        setEditFinalWeight(e.target.value === "" ? null : Number(e.target.value))
      }
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
    />
  </div>

  <div>
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      PESO POR PORZIONE (G)
    </label>
    <input
      type="number"
      value={editPortionWeight ?? ""}
      onChange={(e) =>
        setEditPortionWeight(e.target.value === "" ? null : Number(e.target.value))
      }
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
    />
  </div>
  </div>
)}  

<button
  type="button"
  onClick={() =>
    setOpenEditSection(openEditSection === "technical" ? "" : "technical")
  }
  className={`group mt-5 flex w-full items-center justify-between border-b py-5 text-left transition-colors duration-300 ${
    openEditSection === "technical"
      ? "border-[#a17c3c]"
      : "border-[#e5ded2] hover:border-[#a17c3c]"
  }`}
>
  <span className="flex items-center gap-4">
    <span className="text-[10px] tracking-[0.18em] text-[#a17c3c]">
      03
    </span>
    <span className="text-xs font-medium tracking-[0.2em] text-[#201e1a]">
      SCHEDA TECNICA
    </span>
  </span>

  <span
    className={`flex h-7 w-7 items-center justify-center rounded-full border text-sm transition-all duration-300 ${
      openEditSection === "technical"
        ? "rotate-180 border-[#a17c3c] text-[#a17c3c]"
        : "border-[#e5ded2] text-[#8b6b34] group-hover:border-[#a17c3c]"
    }`}
  >
    {openEditSection === "technical" ? "−" : "+"}
  </span>
</button>

{openEditSection === "technical" && (
  <div className="space-y-5">

  <div className="md:col-span-2">
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      ATTREZZATURA
    </label>
    <textarea
      value={editEquipment.join("\n")}
      onChange={(e) =>
        setEditEquipment(e.target.value.split("\n").filter((item) => item.trim() !== ""))
      }
      rows={3}
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
      placeholder="Un'attrezzatura per riga"
    />
  </div>

  <div className="md:col-span-2">
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      ALLERGENI
    </label>
    <textarea
      value={editAllergens.join("\n")}
      onChange={(e) =>
        setEditAllergens(e.target.value.split("\n").filter((item) => item.trim() !== ""))
      }
      rows={3}
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
      placeholder="Un allergene per riga"
    />
  </div>

  <div className="md:col-span-2">
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      ISTRUZIONI DI CONSERVAZIONE
    </label>
    <textarea
      value={editStorageInstructions}
      onChange={(e) => setEditStorageInstructions(e.target.value)}
      rows={3}
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
    />
  </div>

  <div className="md:col-span-2">
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      DURATA DI CONSERVAZIONE
    </label>
    <input
      type="text"
      value={editStorageDuration}
      onChange={(e) => setEditStorageDuration(e.target.value)}
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
    />
  </div>

  <div className="md:col-span-2">
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      ABBATTIMENTO
    </label>
    <textarea
      value={editBlastChilling}
      onChange={(e) => setEditBlastChilling(e.target.value)}
      rows={3}
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
    />
  </div>

  <div className="md:col-span-2">
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      RIGENERAZIONE
    </label>
    <textarea
      value={editRegeneration}
      onChange={(e) => setEditRegeneration(e.target.value)}
      rows={3}
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
    />
  </div>

  <div className="md:col-span-2">
    <label className="mb-2 block text-xs tracking-widest text-[#8b6b34]">
      NOTE PROFESSIONALI
    </label>
    <textarea
      value={editProfessionalNotes}
      onChange={(e) => setEditProfessionalNotes(e.target.value)}
      rows={4}
      className="w-full border border-[#d8d0c2] bg-white p-3 text-sm"
    />
    </div>
  </div>
)}

<button
  type="button"
  onClick={() =>
    setOpenEditSection(openEditSection === "products" ? "" : "products")
  }
  className="mt-5 flex w-full items-center justify-between border-b border-[#e5ded2] py-4 text-left"
>
  <span className="text-xs tracking-[0.2em] text-[#8b6b34]">
    04 — PRODOTTI PASSERI ASSOCIATI
  </span>
  <span className="text-xl text-[#8b6b34]">
    {openEditSection === "products" ? "−" : "+"}
  </span>
</button>

{openEditSection === "products" && (
  <div className="mt-5">

  <p className="mt-2 text-sm text-gray-500">
    Seleziona i prodotti Passeri utilizzati nella ricetta.
  </p>

  <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
    {availableProducts.map((product) => (
      <label
        key={product.id}
        className="flex items-center gap-3 border border-[#eee9e0] p-3 text-sm"
      >
        <input
          type="checkbox"
          checked={products.some((item) => item.id === product.id)}
          onChange={(e) => {
  if (e.target.checked) {
    const newIngredientId = `new-${Date.now()}`;

    setProducts((current) =>
      current.some((item) => item.id === product.id)
        ? current
        : [...current, product]
    );

    setEditIngredients((current) => [
      ...current,
      {
        id: newIngredientId,
        ingredient_name: product.name,
        quantity: null,
        unit: null,
        is_optional: false,
        notes: null,
        source_type: "generic",
      },
    ]);

    setProductIngredientIds((current) => ({
      ...current,
      [product.id]: newIngredientId,
    }));
  } else {
    setProducts((current) =>
      current.filter((item) => item.id !== product.id)
    );

    const ingredientId = productIngredientIds[product.id];

    if (ingredientId) {
      setEditIngredients((current) =>
        current.filter((item) => item.id !== ingredientId)
      );

      setProductIngredientIds((current) => {
        const updated = { ...current };
        delete updated[product.id];
        return updated;
      });
    }
  }
}}
        />

        <span>{product.name}</span>
      </label>
    ))}
  </div>
  </div>
)}

      <button
  type="button"
  onClick={() =>
    setOpenEditSection(openEditSection === "ingredients" ? "" : "ingredients")
  }
  className={`group mt-5 flex w-full items-center justify-between border-b py-5 text-left transition-colors duration-300 ${
    openEditSection === "ingredients"
      ? "border-[#a17c3c]"
      : "border-[#e5ded2] hover:border-[#a17c3c]"
  }`}
>
  <span className="flex items-center gap-4">
    <span className="text-[10px] tracking-[0.18em] text-[#a17c3c]">
      05
    </span>
    <span className="text-xs font-medium tracking-[0.2em] text-[#201e1a]">
      INGREDIENTI
    </span>
  </span>

  <span
    className={`flex h-7 w-7 items-center justify-center rounded-full border text-sm transition-all duration-300 ${
      openEditSection === "ingredients"
        ? "rotate-180 border-[#a17c3c] text-[#a17c3c]"
        : "border-[#e5ded2] text-[#8b6b34] group-hover:border-[#a17c3c]"
    }`}
  >
    {openEditSection === "ingredients" ? "−" : "+"}
  </span>
</button>


{openEditSection === "ingredients" && (
  <div className="mt-4 space-y-3">
    {editIngredients.map((item, index) => (
  <div
    key={item.id}
    className="grid grid-cols-1 items-center gap-2 rounded-sm border border-[#eee9e0] bg-[#faf9f6] p-3 md:grid-cols-[minmax(0,1fr)_110px_150px_90px]"
  >
    {/* NOME INGREDIENTE */}
    <input
      value={item.ingredient_name}
      onChange={(e) =>
        setEditIngredients((current) =>
          current.map((ingredient, i) =>
            i === index
              ? { ...ingredient, ingredient_name: e.target.value }
              : ingredient
          )
        )
      }
      placeholder="Nome ingrediente"
      className="min-w-0 border border-[#e5ded2] bg-white px-3 py-2 text-sm"
    />

    {/* QUANTITÀ NUMERICA */}
    <input
      type="number"
      step="any"
      value={item.quantity ?? ""}
      onChange={(e) =>
        setEditIngredients((current) =>
          current.map((ingredient, i) =>
            i === index
              ? {
                  ...ingredient,
                  quantity: e.target.value === "" ? null : Number(e.target.value),
                }
              : ingredient
          )
        )
      }
      placeholder="Quantità"
      className="w-full border border-[#e5ded2] bg-white px-3 py-2 text-sm"
    />

    {/* UNITÀ DI MISURA */}
    <select
      value={item.unit ?? ""}
      onChange={(e) =>
        setEditIngredients((current) =>
          current.map((ingredient, i) =>
            i === index
              ? { ...ingredient, unit: e.target.value }
              : ingredient
          )
        )
      }
      className="w-full border border-[#e5ded2] bg-white px-3 py-2 text-sm"
    >
      <option value="">Seleziona unità</option>
      <option value="g">g</option>
      <option value="kg">kg</option>
      <option value="mg">mg</option>
      <option value="ml">ml</option>
      <option value="cl">cl</option>
      <option value="dl">dl</option>
      <option value="l">l</option>
      <option value="pz">pz (pezzi)</option>
      <option value="cucchiaio">cucchiaio</option>
      <option value="cucchiaino">cucchiaino</option>
      <option value="spicchio">spicchio</option>
      <option value="fetta">fetta</option>
      <option value="rametto">rametto</option>
      <option value="q.b.">q.b.</option>
    </select>

    {/* ELIMINA */}
    <button
      type="button"
      onClick={() =>
        setEditIngredients((current) =>
          current.filter((_, i) => i !== index)
        )
      }
      className="py-2 text-left text-xs tracking-wider text-red-700 hover:text-red-900"
    >
      ELIMINA
    </button>
  </div>
))}



    <button
      type="button"
      onClick={() =>
        setEditIngredients((current) => [
          ...current,
          {
            id: `new-${Date.now()}`,
            ingredient_name: "",
            quantity: null,
            unit: "g",
            is_optional: false,
            notes: null,
            source_type: "generic",
          },
        ])
      }
      className="pt-2 text-xs tracking-widest text-[#a17c3c] hover:text-[#87652f]"
    >
      + AGGIUNGI INGREDIENTE
    </button>
  </div>
)}
      
<button
  type="button"
  onClick={() =>
    setOpenEditSection(openEditSection === "steps" ? "" : "steps")
  }
  className={`group mt-5 flex w-full items-center justify-between border-b py-5 text-left transition-colors duration-300 ${
    openEditSection === "steps"
      ? "border-[#a17c3c]"
      : "border-[#e5ded2] hover:border-[#a17c3c]"
  }`}
>
  <span className="flex items-center gap-4">
    <span className="text-[10px] tracking-[0.18em] text-[#a17c3c]">
      06
    </span>
    <span className="text-xs font-medium tracking-[0.2em] text-[#201e1a]">
      PROCEDIMENTO
    </span>
  </span>

  <span
    className={`flex h-7 w-7 items-center justify-center rounded-full border text-sm transition-all duration-300 ${
      openEditSection === "steps"
        ? "rotate-180 border-[#a17c3c] text-[#a17c3c]"
        : "border-[#e5ded2] text-[#8b6b34] group-hover:border-[#a17c3c]"
    }`}
  >
    {openEditSection === "steps" ? "−" : "+"}
  </span>
</button>

{openEditSection === "steps" && (
  <div className="mt-5">
    {editSteps.map((step, index) => (
      <div key={step.id} className="mt-5 border-b border-[#eee9e0] pb-5">
        <p className="mb-3 text-xs tracking-widest text-[#a17c3c]">
          FASE {index + 1}
        </p>

        <textarea
          value={step.instruction}
          onChange={(e) =>
            setEditSteps((current) =>
              current.map((item, i) =>
                i === index
                  ? {
                      ...item,
                      instruction: e.target.value,
                      step_number: index + 1,
                    }
                  : item
              )
            )
          }
          rows={4}
          className="w-full border border-[#e5ded2] p-3 text-sm"
        />

        <button
          type="button"
          onClick={() =>
            setEditSteps((current) =>
              current
                .filter((_, i) => i !== index)
                .map((item, i) => ({ ...item, step_number: i + 1 }))
            )
          }
          className="mt-3 text-xs tracking-widest text-red-700"
        >
          ELIMINA FASE
        </button>
      </div>
    ))}

    <button
      type="button"
      onClick={() =>
        setEditSteps((current) => [
          ...current,
          {
            id: `new-${Date.now()}`,
            step_number: current.length + 1,
            instruction: "",
            duration_minutes: null,
            temperature: null,
            temperature_unit: "C",
            equipment: null,
            technique: null,
            speed_or_power: null,
            professional_notes: null,
            is_critical: false,
          },
        ])
      }
      className="mt-5 text-xs tracking-widest text-[#a17c3c]"
    >
      + AGGIUNGI FASE
    </button>
  </div>
)}

<div className="sticky bottom-0 z-30 -mx-6 mt-6 border-t border-[#e5ded2] bg-[#f8f6f1]/95 px-6 py-3 shadow-[0_-6px_20px_rgba(32,30,26,0.06)] backdrop-blur-md md:-mx-9 md:px-9">
        <button
          type="button"
          onClick={saveChanges}
          disabled={savingChanges}
          className="bg-[#a17c3c] px-7 py-4 text-xs tracking-widest text-white hover:bg-[#87652f] disabled:opacity-50"
        >
          {savingChanges ? "SALVATAGGIO..." : "SALVA MODIFICHE"}
        </button>

        {editMessage && (
          <p className="mt-4 text-sm text-[#8b6b34]">
            {editMessage}
          </p>
        )}
      </div>
    </div>
  </section>
)}
{!editing && (
  <>
            <h1 className="mt-4 font-serif text-4xl font-light md:text-5xl">
              {recipe.title}
            </h1>
{recipeImageUrl && (
  <div className="mt-8 overflow-hidden">
    <img
      src={recipeImageUrl}
      alt={recipe.title}
      className="w-full max-h-[520px] object-contain"
    />
  </div>
)}
            <p className="mt-5 max-w-3xl text-sm leading-8 text-[#625d53]">
              {recipe.description}
            </p>

            <div className="mt-8 grid grid-cols-2 gap-5 border-y border-[#c9b58f] py-6 md:grid-cols-4">
              <div>
                <p className="text-xs text-gray-500">PORZIONI</p>
                <p className="mt-2 font-semibold">{recipe.servings}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">PREPARAZIONE</p>
                <p className="mt-2 font-semibold">
                  {recipe.prep_minutes ?? "—"} min
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">COTTURA</p>
                <p className="mt-2 font-semibold">
                  {recipe.cook_minutes ?? "—"} min
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">DIFFICOLTÀ</p>
                <p className="mt-2 font-semibold">
                  {recipe.difficulty || "—"}
                </p>
              </div>
            </div>

            {products.length > 0 && (
  <section className="mt-10">
    <h2 className="font-serif text-2xl">
      Prodotti Passeri utilizzati
    </h2>

    <div className="mt-4 flex flex-wrap gap-3">
      {products.map((product) => (
        <div
          key={product.id}
          className="border border-[#c9b58f] bg-white px-4 py-3"
        >
          <p className="text-sm text-[#8b6b34]">
            {product.name}
          </p>

          {product.official_url?.trim() && (
            <a
              href={product.official_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center justify-center bg-[#201e1a] px-4 py-3 text-[10px] font-medium tracking-[0.15em] text-white transition hover:bg-[#a17c3c]"
            >
              ACQUISTA SU PASSERI TARTUFI ↗
            </a>
          )}
        </div>
      ))}
    </div>
  </section>
)}
                

            <section className="mt-12 border border-[#e5ded2] bg-white p-6 md:p-9">
              <h2 className="font-serif text-3xl font-light">Ingredienti</h2>

              <div className="mt-6 space-y-4">
                {ingredients.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between gap-4 border-b border-[#eee9e0] pb-3 text-sm"
                  >
                    <div>
                      <span>{item.ingredient_name}</span>
                      {item.source_type === "passeri" && (
                        <span className="ml-2 text-xs text-[#a17c3c]">PASSERI</span>
                      )}
                      {item.is_optional && (
                        <span className="ml-2 text-xs text-gray-400">Facoltativo</span>
                      )}
                      {item.notes && (
                        <p className="mt-1 text-xs text-gray-500">{item.notes}</p>
                      )}
                    </div>
                    <span className="whitespace-nowrap font-medium">
                      {item.quantity ?? "q.b."} {item.unit || ""}
                    </span>
                  </div>
                ))}
              </div>
  
            </section>

            {isProfessional && (
              <section className="mt-10 border border-[#c9b58f] bg-[#191919] p-6 text-white md:p-9">
                <p className="text-xs tracking-[0.25em] text-[#c9b58f]">
                  ANALISI ECONOMICA
                </p>

                <h2 className="mt-3 font-serif text-3xl font-light">
                  Food Cost
                </h2>

                <div className="mt-7 grid gap-6 md:grid-cols-2">
                  <div>
                    <p className="text-xs tracking-widest text-gray-400">
                      COSTO TOTALE INGREDIENTI
                    </p>
                    <p className="mt-2 text-2xl font-light">
                      {totalFoodCost !== null
                        ? `${totalFoodCost.toFixed(2)} ${ingredients.find((item) => item.cost_currency)?.cost_currency || "EUR"}`
                        : "Costo incompleto"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs tracking-widest text-gray-400">
                      COSTO PER PORZIONE
                    </p>
                    <p className="mt-2 text-2xl font-light">
                      {foodCostPerPortion !== null
                        ? `${foodCostPerPortion.toFixed(2)} ${ingredients.find((item) => item.cost_currency)?.cost_currency || "EUR"}`
                        : "Non disponibile"}
                    </p>
                  </div>
                </div>

                {!allIngredientsCosted && (
                  <p className="mt-5 border-t border-[#49443a] pt-4 text-sm text-[#d6b879]">
                    Attenzione: uno o più ingredienti non hanno un costo storico disponibile. Il totale non è quindi completo.
                  </p>
                )}

                <div className="mt-8 border-t border-[#49443a] pt-6">
                  <h3 className="font-serif text-xl">
                    Dettaglio costi ingredienti
                  </h3>

                  <div className="mt-5 space-y-3">
                    {ingredients.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between gap-4 border-b border-[#49443a] pb-3 text-sm"
                      >
                        <div>
                          <p>{item.ingredient_name}</p>
                          {item.supplier_snapshot && (
                            <p className="mt-1 text-xs text-gray-400">
                              Fornitore: {item.supplier_snapshot}
                            </p>
                          )}
                        </div>

                        <div className="whitespace-nowrap text-right">
                          {item.total_cost !== null &&
                          item.total_cost !== undefined ? (
                            <span>
                              {Number(item.total_cost).toFixed(2)}{" "}
                              {item.cost_currency || "EUR"}
                            </span>
                          ) : (
                            <span className="text-[#d6b879]">
                              Costo non disponibile
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            <section className="mt-10 border border-[#e5ded2] bg-white p-6 md:p-9">
              <h2 className="font-serif text-3xl font-light">Procedimento</h2>


              <div className="mt-7 space-y-8">
                {steps.map((step) => (
                  <div
                    key={step.id}
                    className="border-l-2 border-[#c9b58f] pl-5"
                  >
                    <p className="text-xs tracking-widest text-[#a17c3c]">
                      FASE {step.step_number}
                    </p>

                    <p className="mt-3 text-sm leading-8 text-[#403d37]">
                      {step.instruction}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
                      {step.duration_minutes !== null && (
                        <span>{step.duration_minutes} min</span>
                      )}
                      {step.temperature !== null && (
                        <span>
                          {step.temperature}° {step.temperature_unit || "C"}
                        </span>
                      )}
                      {step.technique && <span>{step.technique}</span>}
                      {step.equipment && <span>{step.equipment}</span>}
                    </div>

                    {step.professional_notes && (
                      <p className="mt-3 text-xs italic text-gray-500">
                        {step.professional_notes}
                      </p>
                    )}

                    {step.is_critical && (
                      <p className="mt-3 text-xs font-semibold text-[#a17c3c]">
                        FASE CRITICA
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-10 border border-[#e5ded2] bg-white p-6 md:p-9">
              <h2 className="font-serif text-2xl">Scheda tecnica professionale</h2>

              <div className="mt-5 grid gap-4 text-sm md:grid-cols-2">
                <p>Peso finale: {recipe.final_weight ?? "—"} g</p>
                <p>Peso porzione: {recipe.portion_weight ?? "—"} g</p>
                <p>Chef: {recipe.chef_name || "Non indicato"}</p>
                <p>Conservazione: {recipe.storage_duration || "Da validare"}</p>
              </div>

              {recipe.equipment && recipe.equipment.length > 0 && (
                <div className="mt-7">
                  <h3 className="font-serif text-xl">Attrezzatura</h3>
                  <ul className="mt-3 list-inside list-disc space-y-2 text-sm text-gray-600">
                    {recipe.equipment.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-7 space-y-4 text-sm leading-7 text-gray-600">
                {recipe.storage_instructions && (
                  <p><strong>Conservazione:</strong> {recipe.storage_instructions}</p>
                )}
                {recipe.blast_chilling_instructions && (
                  <p><strong>Abbattimento:</strong> {recipe.blast_chilling_instructions}</p>
                )}
                {recipe.regeneration_instructions && (
                  <p><strong>Rigenerazione:</strong> {recipe.regeneration_instructions}</p>
                )}
                {recipe.professional_notes && (
                  <p><strong>Note professionali:</strong> {recipe.professional_notes}</p>
                )}
              </div>

              <div className="mt-7 border-t border-[#eee9e0] pt-5">
                <h3 className="font-serif text-xl">Allergeni</h3>
                <p className="mt-3 text-sm text-gray-600">
                  {recipe.allergens && recipe.allergens.length > 0
                    ? recipe.allergens.join(", ")
                    : "Da verificare in base agli ingredienti e alle schede tecniche."}
                </p>
              </div>
            </section>

<div className="mt-10 border-t border-[#c9b58f] pt-8">
  <button
    type="button"
    onClick={exportRecipePDF}
    className="bg-[#a17c3c] px-8 py-4 text-xs tracking-[0.2em] text-white transition hover:bg-[#87652f]"
  >
    <span className="mr-2">↓</span>
    SCARICA SCHEDA TECNICA PDF
  </button>

  <p className="mt-3 text-xs text-gray-500">
    Esporta la ricetta completa in formato PDF.
  </p>
</div>

            <div className="mt-8 text-xs text-gray-400">
              Ricetta creata il{" "}
              {new Date(recipe.created_at).toLocaleDateString("it-IT")}
              <span className="ml-3 tracking-widest text-[#a17c3c]">
                BOZZA PRIVATA
              </span>
            </div>
              </>
)}
          </>
        ) : null}
      </div>
    </main>
  );
}
export default function RecipeDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f8f6f1] p-10">
          <p className="text-sm text-gray-500">
            Caricamento della ricetta...
          </p>
        </main>
      }
    >
      <RecipeDetailContent />
    </Suspense>
  );
}