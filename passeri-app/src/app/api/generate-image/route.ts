
import OpenAI from "openai";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createHash } from "crypto";



export async function POST(request: Request) {
  let supabase: ReturnType<typeof createClient> | null = null;
  let usageId: string | null = null;
  let storagePath: string | null = null;
  let recipeId: string | null = null;
  let userId: string | null = null;

  try {
    // 1. Verifica autenticazione
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Devi accedere al tuo account." },
        { status: 401 }
      );
    }

    const accessToken = authorization.slice(7);

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const openaiApiKey = process.env.OPENAI_API_KEY;

if (!supabaseUrl || !supabaseKey || !openaiApiKey) {
  throw new Error("Configurazione server incompleta.");
}

const openai = new OpenAI({
  apiKey: openaiApiKey,
});

    // Client server autenticato con il token dell'utente
    supabase = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return NextResponse.json(
        { error: "Sessione non valida. Accedi nuovamente." },
        { status: 401 }
      );
    }

    userId = user.id;

    // 2. Verifica ricetta richiesta
    const body = await request.json();

    if (
      typeof body.recipeId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        body.recipeId
      )
    ) {
      return NextResponse.json(
        { error: "ID ricetta non valido." },
        { status: 400 }
      );
    }

    
    const validatedRecipeId: string = body.recipeId;
    recipeId = validatedRecipeId;

    const { data: recipeData, error: recipeError } = await supabase
      .from("recipes")
      .select("id, title, description, category, culinary_style")
      .eq("id", validatedRecipeId)
      .eq("created_by", user.id)
      .maybeSingle();

    if (recipeError || !recipeData) {
      return NextResponse.json(
        { error: "Ricetta non trovata o non autorizzata." },
        { status: 404 }
      );
    }

    const recipe = recipeData as {
      id: string;
      title: string;
      description: string | null;
      category: string | null;
      culinary_style: string | null;
    };

    // Prenotazione del credito
    const { data: reservationData, error: reservationError } =
      await (supabase as any).rpc("reserve_image_generation", {
        p_recipe_id: validatedRecipeId,
      });

    if (reservationError) {
      throw reservationError;
    }

    const reservation = reservationData as {
      allowed: boolean;
      unlimited?: boolean;
      usage_id?: string;
      limit?: number;
      used?: number;
      remaining?: number;
      plan_code?: string;
    } | null;

    if (!reservation || !reservation.allowed) {
      return NextResponse.json(
        {
          error: "Hai esaurito le immagini disponibili per questo periodo.",
          limit: reservation?.limit,
          used: reservation?.used,
          remaining: reservation?.remaining,
        },
        { status: 429 }
      );
    }

    usageId = reservation.usage_id ?? null;

    if (!usageId) {
      throw new Error("Prenotazione del credito non valida.");
    }


    // 4. Crea il prompt fotografico Passeri
    const prompt = `
Create a premium luxury gourmet food photograph for an
Italian truffle brand.

DISH: ${recipe.title}
DESCRIPTION: ${recipe.description || ""}
CATEGORY: ${recipe.category || ""}
CULINARY STYLE: ${recipe.culinary_style || ""}

VISUAL DIRECTION:
- High-end editorial food photography.
- Refined Italian fine dining presentation.
- Sophisticated, natural and appetizing composition.
- Elegant plating with realistic food textures.
- Soft directional studio lighting.
- Warm ivory, neutral and subtle golden tones.
- Premium restaurant photography.
- Beautifully styled but believable food.
- Carefully controlled depth of field.
- Professional art direction.

IMPORTANT:
- The dish must be the main subject.
- Represent the actual dish described.
- Do not add unrelated ingredients or decorations.
- No people, hands, packaging or bottles.
- No text, typography, logos or watermarks.
- No borders or graphic layouts.
- Photorealistic result, not illustration.
- Square composition, suitable for a luxury recipe archive.
`;

    // 5. Genera una sola immagine
    const safetyIdentifier = createHash("sha256")
      .update(user.id)
      .digest("hex");

    const imageResponse = await openai.images.generate({
      model: "gpt-image-2.6-flare",
      prompt,
      size: "1024x1024",
      quality: "medium",
      output_format: "png",
      n: 1,
      safety_identifier: safetyIdentifier,
    });

    const imageBase64 = imageResponse.data?.[0]?.b64_json;

    if (!imageBase64) {
      throw new Error("L'intelligenza artificiale non ha restituito l'immagine.");
    }

    // 6. Salva l'immagine nel bucket privato
    const imageBuffer = Buffer.from(imageBase64, "base64");

    storagePath = `${user.id}/${recipeId}/${Date.now()}.png`;

    const { error: uploadError } = await supabase.storage
      .from("recipe-images")
      .upload(storagePath, imageBuffer, {
        contentType: "image/png",
        upsert: false,
        cacheControl: "31536000",
      });

    if (uploadError) {
      throw uploadError;
    }

    // 7. Salva il percorso nella ricetta
    const { error: updateError } = await (supabase as any)
      .from("recipes")
      .update({  image_url: storagePath,})
      .eq("id", recipeId)
      .eq("created_by", user.id);

    if (updateError) {
      throw updateError;
    }

    // 8. Conferma il consumo del credito
    const { error: finishError } = await (supabase as any).rpc("finish_image_generation", {
        p_usage_id: usageId,
        p_success: true,
        p_storage_path: storagePath,
      }
    );

    if (finishError) {
      throw finishError;
    }

    return NextResponse.json({
      success: true,
      imagePath: storagePath,
      unlimited: reservation.unlimited,
      remaining: reservation.remaining ?? null,
    });

  } catch (error) {
    console.error("Errore generazione immagine:", error);

    // Ripristina la ricetta se l'immagine non è stata completata
if (supabase && recipeId && userId) {
  await (supabase as any)
    .from("recipes")
    .update({ image_url: null })
    .eq("id", recipeId)
    .eq("created_by", userId);
}

    // Elimina un eventuale file caricato ma non completato
    if (supabase && storagePath) {
      await supabase.storage
        .from("recipe-images")
        .remove([storagePath])
        .catch(() => {});
    }

    // Restituisce il credito se la generazione non è riuscita
    if (supabase && usageId) {
      await (supabase as any).rpc("finish_image_generation", {
        p_usage_id: usageId,
        p_success: false,
        p_storage_path: null,
      });
    }

return NextResponse.json(
  { error: "Non è stato possibile generare l'immagine. Riprova." },
  { status: 500 }
);
  }
}
