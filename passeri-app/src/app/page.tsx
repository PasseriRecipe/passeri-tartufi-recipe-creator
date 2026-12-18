import Link from "next/link";

const categories = [
  {
    name: "Antipasti",
    description: "Piccoli inizi, grandi emozioni",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=900&q=85",
  },
  {
    name: "Primi piatti",
    description: "La tradizione incontra il tartufo",
    image:
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=900&q=85",
  },
  {
    name: "Secondi",
    description: "Creatività e gusto",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=900&q=85",
  },
  {
    name: "Dessert",
    description: "Un finale sorprendente",
    image:
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=900&q=85",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f8f6f1] text-[#201e1a]">
      

      {/* HERO */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-16 md:grid-cols-2 md:py-24">
        <div className="max-w-xl">
          <p className="mb-6 text-xs font-medium tracking-[0.35em] text-[#a17c3c]">
            THE ART OF TRUFFLE CUISINE
          </p>

          <h1 className="text-5xl font-light leading-[1.12] tracking-tight md:text-7xl">
            La tua creatività.
            <br />
            <span className="font-serif italic text-[#a17c3c]">
              Il nostro tartufo.
            </span>
          </h1>

          <p className="mt-8 max-w-md text-base leading-8 text-[#777168]">
            Scopri nuove possibilità in cucina. Scegli i prodotti Passeri
            Tartufi, raccontaci cosa hai in dispensa e crea ricette uniche
            con il supporto dell'intelligenza artificiale.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="/recipe-creator"
              className="bg-[#201e1a] px-8 py-4 text-xs tracking-[0.16em] text-white transition hover:bg-[#a17c3c]"
            >
              CREA LA TUA RICETTA <span className="ml-3">→</span>
            </a>

           <Link
  href="/catalogo"
  className="border border-[#c9c0b1] px-8 py-4 text-xs tracking-[0.16em] transition hover:border-[#a17c3c]"
>
  SCOPRI I PRODOTTI
</Link>
          </div>

          <div className="mt-14 flex gap-10 border-t border-[#e5ded2] pt-7">
            <div>
              <p className="font-serif text-2xl text-[#a17c3c]">01</p>
              <p className="mt-1 text-[10px] tracking-widest text-[#777168]">
                SCEGLI
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl text-[#a17c3c]">02</p>
              <p className="mt-1 text-[10px] tracking-widest text-[#777168]">
                CREA
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl text-[#a17c3c]">03</p>
              <p className="mt-1 text-[10px] tracking-widest text-[#777168]">
                GUSTA
              </p>
            </div>
          </div>
        </div>

        <div className="relative">
          <div
            className="min-h-[420px] bg-cover bg-center md:min-h-[570px]"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=1400&q=90')",
            }}
          />
          <div className="absolute -bottom-5 -left-5 bg-[#a17c3c] px-7 py-5 text-white">
            <p className="text-[10px] tracking-[0.25em]">PASSERI TARTUFI</p>
            <p className="mt-1 font-serif text-xl italic">
              A new way to create
            </p>
          </div>
        </div>
      </section>

      {/* INTRODUZIONE */}
      <section id="creator" className="bg-[#201e1a] px-6 py-20 text-center text-white">
        <p className="text-xs tracking-[0.35em] text-[#c5a46a]">
          YOUR PERSONAL AI CHEF
        </p>
        <h2 className="mx-auto mt-5 max-w-3xl font-serif text-3xl font-light leading-snug md:text-5xl">
          Ogni prodotto può diventare
          <span className="text-[#c5a46a]"> una nuova ispirazione.</span>
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-[#c5c0b7]">
          Dalla cucina di casa alla ristorazione professionale:
          un nuovo modo di interpretare il tartufo, valorizzando
          ogni ingrediente e ogni idea.
        </p>
        <Link
    href="/recipe-creator"
    className="mt-9 inline-block border border-[#c5a46a] px-8 py-4 text-xs tracking-widest text-[#c5a46a] transition hover:bg-[#c5a46a] hover:text-[#201e1a]"
      >
        SCOPRI COME FUNZIONA →
        </Link>
      </section>

      {/* CATEGORIE */}
      <section id="categorie" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs tracking-[0.3em] text-[#a17c3c]">
              FIND YOUR INSPIRATION
            </p>
            <h2 className="mt-4 font-serif text-4xl font-light md:text-5xl">
              Cosa vuoi cucinare?
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-[#777168]">
            Dall'antipasto al dessert, lasciati ispirare e crea
            qualcosa di speciale.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
  key={category.name}
  href="/recipe-creator"
  className="group"
>
              <div
                className="h-72 overflow-hidden bg-cover bg-center transition duration-500 group-hover:opacity-85"
                style={{ backgroundImage: `url('${category.image}')` }}
              />
              <div className="border-b border-[#ded7ca] py-5">
                <h3 className="font-serif text-2xl">{category.name}</h3>
                <p className="mt-2 text-xs text-[#777168]">
                  {category.description}
                </p>
                <p className="mt-4 text-xs tracking-widest text-[#a17c3c]">
                  CREA ORA →
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CATALOGO */}
      <section id="catalogo" className="bg-[#eeeae1] px-6 py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">
          <div>
            <p className="text-xs tracking-[0.3em] text-[#a17c3c]">
              THE PASSERI COLLECTION
            </p>
            <h2 className="mt-5 font-serif text-4xl font-light leading-tight md:text-5xl">
              Il tartufo,
              <br />
              in tutte le sue interpretazioni.
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-8 text-[#777168]">
              Esplora il mondo Passeri Tartufi e trova il prodotto
              perfetto per dare vita alla tua prossima ricetta.
            </p>
            <Link
  href="/catalogo"
  className="mt-8 inline-block bg-[#201e1a] px-8 py-4 text-xs tracking-widest text-white transition hover:bg-[#a17c3c]"
>
  ESPLORA IL CATALOGO →
</Link>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {["Tartufi e conservati", "Salse e creme", "Oli e condimenti", "Specialità gourmet"].map(
              (item) => (
                <div
                  key={item}
                  className="flex min-h-36 items-end border border-[#d8d0c2] bg-[#f8f6f1] p-5"
                >
                  <p className="font-serif text-xl">{item}</p>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* COME FUNZIONA */}
      <section id="come-funziona" className="mx-auto max-w-7xl px-6 py-24 text-center">
        <p className="text-xs tracking-[0.3em] text-[#a17c3c]">
          SIMPLE. CREATIVE. PERSONAL.
        </p>
        <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">
          La ricetta inizia da te.
        </h2>

        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {[
            ["01", "Scegli il prodotto", "Seleziona uno o più prodotti Passeri Tartufi."],
            ["02", "Raccontaci la tua idea", "Indica ingredienti disponibili, persone e stile di cucina."],
            ["03", "Crea la tua ricetta", "Ricevi una proposta gastronomica pensata intorno alle tue scelte."],
          ].map(([number, title, description]) => (
            <div key={number} className="px-5">
              <p className="font-serif text-4xl text-[#a17c3c]">{number}</p>
              <h3 className="mt-5 font-serif text-2xl">{title}</h3>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-[#777168]">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#201e1a] px-6 py-12 text-center text-white">
        <p className="text-xl font-semibold tracking-[0.22em]">PASSERI</p>
        <p className="mt-2 text-[9px] tracking-[0.48em] text-[#c5a46a]">
          TARTUFI
        </p>
        <p className="mt-7 text-xs text-[#aaa49a]">
          The art of truffle cuisine.
        </p>
        <p className="mt-5 text-[10px] text-[#777168]">
          © 2026 Passeri Tartufi · Recipe Creator
        </p>
      </footer>
    </main>
  );
}

