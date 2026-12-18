
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AccediPage() {
  const router = useRouter();

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (isRegister) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/accedi`,
          },
        });

        if (error) throw error;

        if (data.session) {
          router.push("/recipe-creator");
          router.refresh();
        } else {
          setMessage(
            "Registrazione completata! Controlla la tua email per confermare l'account."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        router.push("/recipe-creator");
        router.refresh();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Si è verificato un errore."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f6f1] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md bg-white border border-[#e8e1d4] rounded-2xl p-8 shadow-sm">

        <div className="text-center mb-8">
          <p className="text-[#a78340] tracking-[0.3em] text-sm font-semibold">
            PASSERI TARTUFI
          </p>

          <h1 className="text-3xl font-serif text-[#211e19] mt-5">
            {isRegister ? "Crea il tuo account" : "Bentornato"}
          </h1>

          <p className="text-sm text-gray-500 mt-3">
            {isRegister
              ? "Registrati per accedere al Recipe Creator."
              : "Accedi alla tua area personale."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#a78340]"
              placeholder="La tua email"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete={isRegister ? "new-password" : "current-password"}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#a78340]"
              placeholder="Almeno 8 caratteri"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              {error}
            </p>
          )}

          {message && (
            <p className="text-sm text-green-700 bg-green-50 p-3 rounded-lg">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#211e19] text-white rounded-lg py-3 font-medium hover:bg-[#a78340] transition disabled:opacity-50"
          >
            {loading
              ? "Attendi..."
              : isRegister
                ? "REGISTRATI"
                : "ACCEDI"}
          </button>

        </form>

        <div className="text-center mt-7 text-sm text-gray-600">
          {isRegister
            ? "Hai già un account?"
            : "Non hai ancora un account?"}

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
              setMessage("");
            }}
            className="ml-2 text-[#a78340] font-semibold hover:underline"
          >
            {isRegister ? "Accedi" : "Registrati"}
          </button>
        </div>

        <div className="text-center mt-8">
          <a
            href="/"
            className="text-xs text-gray-400 hover:text-[#a78340]"
          >
            ← Torna alla homepage
          </a>
        </div>

      </div>
    </main>
  );
}
