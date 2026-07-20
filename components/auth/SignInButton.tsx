"use client";

import { useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./AuthProvider";

export function SignInButton() {
  const { user, loading } = useAuth();
  const supabase = useMemo(() => createClient(), []);

  if (loading) return null;

  if (user) {
    return (
      <button
        onClick={() => supabase.auth.signOut()}
        className="text-sm underline"
      >
        Sign out ({user.email})
      </button>
    );
  }

  return (
    <button
      onClick={() =>
        supabase.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: `${window.location.origin}/auth/callback` },
        })
      }
      className="text-sm underline"
    >
      Sign in with Google to save progress
    </button>
  );
}
