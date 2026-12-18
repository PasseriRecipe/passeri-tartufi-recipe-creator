
import nextEnv from "@next/env";
const { loadEnvConfig } = nextEnv;
import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

loadEnvConfig(process.cwd());

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Configurazione Supabase non trovata.");
}

const supabase = createClient(supabaseUrl, supabaseKey);

const BASE_URL = "https://www.passeritartufi.it";
const PAGE_SIZE = 9;

const categories = [
  "categoria-1",
  "categoria-2",
  "condimenti",
  "olio",
  "sale",
  "pasta-riso",
  "aperitivo-gourmet",
  "specialita-gourmet",
  "tartufi-conservati",
];

const manualMatches = {
  "INTERO NERO": "Tartufo nero estivo intero",
  "LAMELLA NERA": "Lamelle di tartufo nero estivo",
  "PATE NERO ESTIVO": "Paté di tartufo nero estivo",
  "CREMOSA": "Cremosa (crema di formaggi e tartufi bianchi)",
  "GNOCCHI AL NERO": "Gnocchi al tartufo",
  "BURROBIANCO": "Burro al tartufo bianco",
  "BURRONERO": "Burro al tartufo nero",
  "TRUFLER GIN": "Trufler GIN con botanica tartufo bianco pregiato",

  "TARTUFATA NERA VEGGIE 5%": "Salsa tartufata vegetariana 5%",
  "TARTUFATA BIANCA": "Salsa tartufata bianca",
  "CARCIOFO NERO": "Crema di carciofi al tartufo",

  "HIMALAYA AL NERO": "Sale Himalaya al tartufo nero",
  "HIMALAYA AL NERO - GRINDER": "Sale Himalaya al tartufo nero  GRINDER",
  "SALE AL BIANCO": "Sale marino al tartufo bianco",
  "SALE AL NERO": "Sale marino al tartufo nero",
  "SALE AL NERO - GRINDER": "Sale marino al tartufo nero GRINDER",
  "BALSAMICO AL BIANCO": "Crema Aceto Balsamico al tartufo bianco",

  "TRUFLER DUST CHILI & TARTUFO": "Spolverata al chili e  tartufo",
  "TRUFLER DUST CURRY & TARTUFO": "Spolverata al curry e tartufo",
  "TRUFLER DUST KIMCHI & TARTUFO": "Spolverata al kimchi e tartufo",
  "TRUFLER DUST PESTO & TARTUFO": "Spolverata al pesto e tartufo",
  "TRUFLER DUST SOIA & TARTUFO": "Spolverata alla soia e tartufo",
  "TRUFLER DUST TARTUFO NERO": "Spolverata al tartufo nero",
  "TRUFLER DUST BURRO & TARTUFO BIANCO": "Spolverata al burro e  tartufo bianco",
  "TRUFLER DUST CIOCCOLATO & TARTUFO": "Spolverata al cioccolato e tartufo",
  "TRUFLER DUST MIELE & TARTUFO": "Spolverata al miele e tartufo",
  "TRUFLER DUST VANIGLIA DEL MADAGASCAR & TARTUFO": "Spolverata alla vaniglia Madagascar e tartufo",

  "TAGLIOLINI AL TARTUFOBIANCO": "Tagliolini al tartufo bianco - nido",
  "TAGLIOLINI AL TARTUFONERO": "Tagliolini al tartufo nero - nido",
  "RISO AL TARTUFOBIANCO": "Riso Carnaroli al tartufo bianco pregiato",
  "RISO AL TARTUFONERO": "Riso Carnaroli al tartufo nero",
  "POLENTA AL NERO": "Polenta al tartufo nero",

  "TARTULARDO": "Crema di lardo tartufato",
  "PERLANERA": "Perle di tartufo nero pregiato",
    "PESTONERO": "Pesto al tartufo",
      "TARTUFATA NERA": "Salsa tartufata 5%",
  "GOCCE DI NERO": "Olio Extra Vergine al tartufo nero",
  "GOCCE DI BIANCO": "Olio Extra Vergine al tartufo bianco",
  "RINASCIMENTO DEL GUSTO - Burri di arachidi al tartufo  (Aroma Naturale)": "Box Rinascimento (Burro arachidi e tartufo 55 g, Burro arachidi cioccolato e tartufo 55 g, Burro arachidi cocco e tartufo 55 g)",
  "POTRUFFLE - Burro & Tartufo bianco": "Patatine al burro & tartufo bianco",
  "POTRUFFLE - Kimchi & Tartufo nero": "Patatine al kimchi & tartufo nero",
  "POTRUFFLE - Tartufo nero": "Patatine al tartufo nero",
  "NEROLIVA": "Peté di olive nere al tartufo",
  "NOCENERO": "Crema di noci al tartufo"
};

function decodeHtml(value = "") {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function normalize(value = "") {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function extractProducts(html, category) {
  const starts = [
    ...html.matchAll(
      /<div class="product-item"[^>]*data-productid="(\d+)"[^>]*>/g
    ),
  ];

  return starts.map((match, index) => {
    const start = match.index;
    const end =
      index + 1 < starts.length
        ? starts[index + 1].index
        : html.length;

    const block = html.slice(start, end);

    const titleMatch = block.match(
      /<h2 class="product-title">\s*<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i
    );

    const imageMatch = block.match(
      /<div class="picture">[\s\S]*?<img[^>]*src="([^"]+)"/i
    );

    if (!titleMatch || !imageMatch) return null;

    return {
      website_id: match[1],
      name: decodeHtml(titleMatch[2].replace(/<[^>]*>/g, "")),
      product_url: new URL(titleMatch[1], BASE_URL).href,
      image_url: decodeHtml(imageMatch[1]),
      category,
    };
  }).filter(Boolean);
}

async function fetchCategory(category) {
  const products = [];

  for (let page = 1; page <= 50; page++) {
    const url = new URL(`/it/${category}`, BASE_URL);
    url.searchParams.set("pagesize", String(PAGE_SIZE));
    url.searchParams.set("pagenumber", String(page));

    console.log(`Lettura ${category}, pagina ${page}...`);

   const { execFileSync } = await import("node:child_process");

const html = execFileSync(
  "curl",
  ["-L", "-s", "--max-time", "90", "--retry", "2", "--retry-delay", "2", url.href],
  { encoding: "utf8" }
);

if (!html || !html.includes("product-item")) {
  console.log(`Nessun prodotto trovato in ${url.href}`);
  break;
}


        const pageProducts = extractProducts(html, category);

    if (pageProducts.length === 0) break;

    products.push(...pageProducts);

    if (pageProducts.length < PAGE_SIZE) break;

    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  return products;
}

async function main() {
  console.log("Lettura prodotti Supabase...");

  const { data: databaseProducts, error } = await supabase
    .from("products")
    .select("id, name, image_url")
    .eq("is_active", true);

  if (error) throw error;

  console.log(`Prodotti Supabase: ${databaseProducts.length}`);

  const websiteProducts = [];

  for (const category of categories) {
    const products = await fetchCategory(category);
    websiteProducts.push(...products);
  }

  // Elimina eventuali duplicati dello stesso prodotto del sito.
  const uniqueWebsiteProducts = [
    ...new Map(
      websiteProducts.map((product) => [
        product.website_id,
        product,
      ])
    ).values(),
  ];

  const databaseByName = new Map();

  for (const product of databaseProducts) {
    const key = normalize(product.name);

    if (!databaseByName.has(key)) {
      databaseByName.set(key, []);
    }

    databaseByName.get(key).push(product);
  }

  const matches = [];
  const unmatched = [];
  const ambiguous = [];
  const alreadyHasImage = [];

  for (const websiteProduct of uniqueWebsiteProducts) {
  const manualDatabaseName = manualMatches[websiteProduct.name];

  const key = normalize(
    manualDatabaseName || websiteProduct.name
  );

  const candidates = databaseByName.get(key) || [];

    if (candidates.length === 0) {
      unmatched.push(websiteProduct);
      continue;
    }

    if (candidates.length > 1) {
      ambiguous.push({
        website: websiteProduct,
        database_candidates: candidates,
      });
      continue;
    }

    const databaseProduct = candidates[0];

    if (databaseProduct.image_url) {
      alreadyHasImage.push({
        name: databaseProduct.name,
        image_url: databaseProduct.image_url,
      });
      continue;
    }

    matches.push({
      id: databaseProduct.id,
      name: databaseProduct.name,
      website_name: websiteProduct.name,
      image_url: websiteProduct.image_url,
      product_url: websiteProduct.product_url,
      category: websiteProduct.category,
      website_id: websiteProduct.website_id,
    });
  }

  const report = {
    generated_at: new Date().toISOString(),
    database_products: databaseProducts.length,
    website_products: uniqueWebsiteProducts.length,
    verified_matches: matches.length,
    unmatched: unmatched.length,
    ambiguous: ambiguous.length,
    already_has_image: alreadyHasImage.length,
    matches,
    unmatched_products: unmatched,
    ambiguous_products: ambiguous,
    products_with_existing_image: alreadyHasImage,
  };

  const outputDirectory = path.join(process.cwd(), "reports");
  fs.mkdirSync(outputDirectory, { recursive: true });

  fs.writeFileSync(
    path.join(outputDirectory, "passeri-product-images-report.json"),
    JSON.stringify(report, null, 2)
  );

  const sql = [
    "-- Immagini Passeri: corrispondenze esatte da verificare",
    "-- Nessun aggiornamento automatico è stato eseguito.",
    "",
    ...matches.map(
      (item) =>
        `UPDATE products SET image_url = '${item.image_url.replace(/'/g, "''")}' WHERE id = '${item.id}' AND (image_url IS NULL OR image_url = '');`
    ),
    "",
  ].join("\n");

  fs.writeFileSync(
    path.join(outputDirectory, "passeri-product-images.sql"),
    sql
  );

  console.log("\n===== RISULTATO =====");
  console.log(`Prodotti sul sito: ${uniqueWebsiteProducts.length}`);
  console.log(`Corrispondenze esatte: ${matches.length}`);
  console.log(`Senza corrispondenza: ${unmatched.length}`);
  console.log(`Ambigue: ${ambiguous.length}`);
  console.log(`Con immagine già presente: ${alreadyHasImage.length}`);
  console.log("\nReport creati nella cartella reports.");
  console.log("Il database NON è stato modificato.");
}

main().catch((error) => {
  console.error("Errore durante il recupero:", error);
  process.exitCode = 1;
});
