
import OpenAI from "openai";
import { NextResponse } from "next/server";



const recipeSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string" },
    description: { type: "string" },
    category: { type: "string" },
    culinary_style: { type: "string" },
    servings: { type: "integer" },
    prep_minutes: { type: ["integer", "null"] },
    cook_minutes: { type: ["integer", "null"] },
    difficulty: { type: "string" },
    chef_name: { type: ["string", "null"] },
    final_weight: { type: ["number", "null"] },
    portion_weight: { type: ["number", "null"] },
    equipment: {
      type: "array",
      items: { type: "string" },
    },
    allergens: {
      type: "array",
      items: { type: "string" },
    },
    storage_instructions: { type: "string" },
    storage_duration: { type: "string" },
    blast_chilling_instructions: { type: "string" },
    regeneration_instructions: { type: "string" },
    professional_notes: { type: "string" },
    ingredients: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          ingredient_name: { type: "string" },
          quantity: { type: ["number", "null"] },
          unit: { type: "string" },
          is_optional: { type: "boolean" },
          notes: { type: "string" },
          source_type: {
            type: "string",
            enum: ["generic", "passeri", "other"],
          },
        },
        required: [
          "ingredient_name",
          "quantity",
          "unit",
          "is_optional",
          "notes",
          "source_type",
        ],
      },
    },
    steps: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          step_number: { type: "integer" },
          instruction: { type: "string" },
          duration_minutes: { type: ["integer", "null"] },
          temperature: { type: ["number", "null"] },
          temperature_unit: { type: "string" },
          equipment: { type: "string" },
          technique: { type: "string" },
          speed_or_power: { type: "string" },
          professional_notes: { type: "string" },
          is_critical: { type: "boolean" },
        },
        required: [
          "step_number",
          "instruction",
          "duration_minutes",
          "temperature",
          "temperature_unit",
          "equipment",
          "technique",
          "speed_or_power",
          "professional_notes",
          "is_critical",
        ],
      },
    },
    linked_products: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: [
    "title",
    "description",
    "category",
    "culinary_style",
    "servings",
    "prep_minutes",
    "cook_minutes",
    "difficulty",
    "chef_name",
    "final_weight",
    "portion_weight",
    "equipment",
    "allergens",
    "storage_instructions",
    "storage_duration",
    "blast_chilling_instructions",
    "regeneration_instructions",
    "professional_notes",
    "ingredients",
    "steps",
    "linked_products",
  ],
};

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      productNames,
      category,
      servings,
      culinaryStyle,
      pantryIngredients,
      preferences,
    } = body;

    if (
      !Array.isArray(productNames) ||
      productNames.length === 0 ||
      !productNames.every(
        (item: unknown) =>
          typeof item === "string" &&
          item.length > 0 &&
          item.length <= 120
      )
    ) {
      return NextResponse.json(
        { error: "Seleziona almeno un prodotto Passeri." },
        { status: 400 }
      );
    }

    if (
      typeof servings !== "number" ||
      !Number.isInteger(servings) ||
      servings < 1 ||
      servings > 100
    ) {
      return NextResponse.json(
        { error: "Numero di porzioni non valido." },
        { status: 400 }
      );
    }

    const safeCategory =
      typeof category === "string" ? category.slice(0, 100) : "";

    const safeStyle =
      typeof culinaryStyle === "string"
        ? culinaryStyle.slice(0, 100)
        : "";

    const safeIngredients =
      typeof pantryIngredients === "string"
        ? pantryIngredients.slice(0, 2000)
        : "";

    const safePreferences =
      typeof preferences === "string"
        ? preferences.slice(0, 1000)
        : "";

    const openaiApiKey = process.env.OPENAI_API_KEY;

if (!openaiApiKey) {
  throw new Error("Configurazione OpenAI mancante.");
}

const openai = new OpenAI({
  apiKey: openaiApiKey,
});

const response = await openai.responses.create({
      model: "gpt-5.4-mini",
      instructions: `
Sei uno chef professionista e consulente gastronomico
specializzato nell'utilizzo del tartufo.

Crea ricette originali, tecnicamente corrette e realizzabili.
Valorizza i prodotti Passeri Tartufi senza forzare
abbinamenti gastronomici non coerenti.

Restituisci una ricetta completa seguendo esattamente
la struttura JSON richiesta.

Regole:
- Rispondi in italiano.
- Usa quantità precise e unità di misura coerenti.
- Distingui gli ingredienti Passeri dagli altri ingredienti.
- Non inventare caratteristiche tecniche dei prodotti.
- Non inventare allergeni: indica quelli riconoscibili
  dagli ingredienti e segnala eventuali verifiche necessarie
  nelle note professionali.
- Se un dato non è noto, usa null o una stringa vuota
  secondo il tipo previsto.
- Non inventare pesi finali o temperature non giustificate.

- Il procedimento deve essere dettagliato e numerato.
- Inserisci consigli professionali sull'utilizzo del tartufo.

COERENZA TRA INGREDIENTI E PROCEDIMENTO:
- Ogni ingrediente presente nell'elenco deve essere utilizzato concretamente in almeno una fase del procedimento.
- Non inserire ingredienti decorativi, superflui o non utilizzati.
- Ogni ingrediente deve essere riconoscibile nel testo di almeno una fase del procedimento.
- Le quantità e le unità di misura indicate nell'elenco devono essere coerenti con il loro utilizzo nel procedimento.
- Se un ingrediente non è necessario per realizzare la ricetta, non inserirlo nell'elenco.
- Gli ingredienti facoltativi devono essere realmente opzionali e il loro eventuale utilizzo deve essere descritto nel procedimento.
- Non aggiungere ingredienti soltanto per arricchire la ricetta o completare artificialmente il piatto.
- Prima di restituire il JSON, verifica che tutti gli ingredienti siano utilizzati e che tutte le fasi del procedimento siano coerenti con l'elenco.
- Se individui un ingrediente non utilizzato, correggi la ricetta eliminandolo oppure integrandolo in una fase tecnicamente e gastronomicamente coerente.

- Le istruzioni di conservazione devono essere prudenti
  e indicare quando serve una validazione professionale.
      `,
      input: `
Crea una ricetta utilizzando queste indicazioni:

Prodotti Passeri Tartufi: ${productNames.join(", ")}
Categoria: ${safeCategory}
Numero di porzioni: ${servings}
Stile culinario: ${safeStyle}
Ingredienti disponibili: ${safeIngredients}
Preferenze e richieste: ${safePreferences}
      `,
      text: {
        format: {
          type: "json_schema",
          name: "passeri_recipe",
          strict: true,
          schema: recipeSchema,
        },
      },
      max_output_tokens: 4000,
    });

    if (!response.output_text) {
      throw new Error("La risposta dell'intelligenza artificiale è vuota.");
    }

    const recipe = JSON.parse(response.output_text);
    
    return NextResponse.json({
  success: true,
  recipe,
});

  } catch (error) {
    console.error("Errore generazione ricetta:", error);

    const details =
      error instanceof Error ? error.message : String(error);

    console.error("Dettaglio errore OpenAI:", details);

    return NextResponse.json(
      {
        error: "Non è stato possibile generare la ricetta.",
        details,
      },
      { status: 500 }
    );
  }
}
