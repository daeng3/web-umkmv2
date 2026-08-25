"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { loginAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/form-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "";

export function LoginForm({ next, authError }: { next?: string; authError?: boolean }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(loginAction, {});
  const [email, setEmail] = useState("");
  const [resetMsg, setResetMsg] = useState<string | null>(null);

  async function handleReset() {
    if (!email) {
      setResetMsg("Isi email dulu, lalu klik 'Lupa password?' lagi.");
      return;
    }
    try {
      const supabase = createClient();
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${SITE_URL}/auth/callback?next=/dashboard`,
      });
      setResetMsg("Tautan atur ulang password sudah dikirim ke email kamu (jika terdaftar).");
    } catch {
      setResetMsg("Gagal mengirim tautan. Coba lagi nanti.");
    }
  }

  return (
    <form action={formAction} className="space-y-4">
      {authError && <Alert tone="error">Sesi tidak valid. Silakan masuk lagi.</Alert>}
      {state.error && <Alert tone="error">{state.error}</Alert>}
      {resetMsg && <Alert tone="info">{resetMsg}</Alert>}
      {next && <input type="hidden" name="next" value={next} />}

      <Field label="Email" htmlFor="email" error={state.fieldErrors?.email} required>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!state.fieldErrors?.email}
          required
        />
      </Field>

      <Field label="Password" htmlFor="password" error={state.fieldErrors?.password} required>
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>

      <button
        type="button"
        onClick={handleReset}
        className="text-sm font-medium text-primary hover:underline"
      >
        Lupa password?
      </button>

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Memproses…" : "Masuk"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Belum punya akun?{" "}
        <Link href="/daftar-penjual" className="font-semibold text-primary hover:underline">
          Daftar sebagai penjual
        </Link>
      </p>
    </form>
  );
}
