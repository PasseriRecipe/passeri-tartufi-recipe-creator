
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AccountMenu() {
  const router = useRouter();

  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    async function loadUser() {
      const { data, error } = await supabase.auth.getUser();

      if (!error && data.user) {
        setEmail(data.user.email ?? null);
      }

      setLoading(false);
    }

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    setSigningOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      setSigningOut(false);
      alert("Non è stato possibile uscire dall'account.");
      return;
    }

    setEmail(null);
    router.push("/accedi");
    router.refresh();
  }

  if (loading) {
    return (
      <span className="text-sm text-gray-400">
        Verifica account...
      </span>
    );
  }

  if (!email) {
    return (
      <a
        href="/accedi"
        className="text-sm font-semibold text-[#a78340] hover:underline"
      >
        ACCEDI
      </a>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-gray-600 hidden sm:inline">
        {email}
      </span>

      <button
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        className="text-xs font-semibold tracking-wide text-[#a78340] hover:underline disabled:opacity-50"
      >
        {signingOut ? "USCITA..." : "ESCI"}
      </button>
    </div>
  );
}
