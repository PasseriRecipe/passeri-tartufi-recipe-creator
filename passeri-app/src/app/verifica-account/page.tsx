
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function VerificaAccountPage() {
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function verificaUtente() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        setError("Nessun utente autenticato. Effettua nuovamente l'accesso.");
      } else {
        setEmail(data.user.email ?? "");
        setUserId(data.user.id);
      }

      setLoading(false);
    }

    verificaUtente();
  }, []);

  return (
    <main className="min-h-screen bg-[#f8f6f1] flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-white border border-[#e8e1d4] rounded-2xl p-8">
        <p className="text-sm tracking-[0.3em] text-[#a78340] font-semibold">
          PASSERI TARTUFI
        </p>

        <h1 className="text-2xl font-serif mt-5 mb-6">
          Verifica account
        </h1>

        {loading ? (
          <p>Verifica in corso...</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : (
          <div className="space-y-4">
            <p className="text-green-700 font-semibold">
              Account riconosciuto correttamente!
            </p>

            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="font-medium">{email}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">ID utente</p>
              <p className="text-xs break-all">{userId}</p>
            </div>
          </div>
        )}

        <a
          href="/recipe-creator"
          className="inline-block mt-8 text-sm text-[#a78340] hover:underline"
        >
          ← Torna al Recipe Creator
        </a>
      </div>
    </main>
  );
}
