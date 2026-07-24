"use client";

import { useMemo } from "react";
import { Button } from "@astryxdesign/core";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./AuthProvider";

export function SignInButton() {
  const { user, loading } = useAuth();
  const supabase = useMemo(() => createClient(), []);

  if (loading) return null;

  if (user) {
    return (
      <Button
        variant="ghost"
        size="sm"
        label={`Sign out (${user.email})`}
        onClick={() => supabase.auth.signOut()}
      />
    );
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      label="Sign in with Google to save progress"
      onClick={() =>
        supabase.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: `${window.location.origin}/auth/callback` },
        })
      }
    />
  );
}
