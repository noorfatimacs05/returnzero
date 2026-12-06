"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getOrigin } from "@/lib/origin";
import { supabaseFetch } from "@/lib/supabase/fetch";

export type FormState = { error?: string; fields?: Record<string, string>; ok?: string; checkEmail?: string };

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
/** EMAIL_VERIFICATION=on: new accounts must click the link Supabase emails them. Off: instant accounts (demo-safe). */
const verifyEmails = () => process.env.EMAIL_VERIFICATION === "on";

function friendly(message: string) {
  const m = message.toLowerCase();
  if (m.includes("rate limit")) return "Too many emails sent in a short time. Please wait a few minutes and try again.";
  if (m.includes("sending") && m.includes("email")) return "We couldn't send the email right now. Please try again in a minute.";
  if (m.includes("already registered") || m.includes("already exists")) return "An account with this email already exists. Log in instead.";
  if (m.includes("email address") && m.includes("invalid")) return "That email address can't receive mail. Please use a real email.";
  if (m.includes("not authorized")) return "We can't send email to this address yet. Please try another email or continue with Google.";
  return message;
}

type AuthErr = { message: string; code?: string };
/** True when Supabase couldn't deliver an email (hourly limit, no SMTP, address it won't mail). */
function emailUndeliverable(e: AuthErr) {
  const code = e.code || "";
  if (["over_email_send_rate_limit", "email_address_invalid", "email_address_not_authorized"].includes(code)) return true;
  const m = e.message.toLowerCase();
  return m.includes("rate limit") || (m.includes("sending") && m.includes("email")) || m.includes("not authorized") || (m.includes("email address") && m.includes("invalid"));
}

type Sb = Awaited<ReturnType<typeof createClient>>;
/** Email can't go out, so let the person in anyway: create (or confirm) the account and sign in. */
async function letInWithoutEmail(supabase: Sb, email: string, password: string, name?: string): Promise<string | null> {
  if (name) {
    const { error } = await supabase.rpc("register_user", { p_email: email, p_password: password, p_name: name });
    if (error && !/already exists/i.test(error.message)) return error.message;
  }
  // Covers an account that was created but never verified. Only works with the right password.
  await supabase.rpc("confirm_pending_user", { p_email: email, p_password: password });
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? error.message : null;
}

export async function signup(_: FormState, fd: FormData): Promise<FormState> {
  const name = String(fd.get("name") || "").trim();
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  const fields = { name, email };
  if (name.length < 2) return { error: "Enter your full name.", fields };
  if (!EMAIL_RE.test(email)) return { error: "That email doesn't look right.", fields };
  if (password.length < 8) return { error: "Use at least 8 characters for the password.", fields };
  const supabase = await createClient();

  if (verifyEmails()) {
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: name }, emailRedirectTo: `${await getOrigin()}/auth/callback?next=/app/onboarding` },
    });
    if (error) {
      if (!emailUndeliverable(error)) return { error: friendly(error.message), fields };
      const failed = await letInWithoutEmail(supabase, email, password, name);
      if (failed) return { error: failed === "Invalid login credentials" ? "An account with this email already exists. Log in instead." : friendly(failed), fields };
      redirect("/app/onboarding");
    }
    // Supabase returns a user with no identities when the email is already taken.
    if (data.user && data.user.identities?.length === 0) return { error: "An account with this email already exists. Log in instead.", fields };
    if (!data.session) return { checkEmail: email, fields };
    redirect("/app/onboarding");
  }

  const { error } = await supabase.rpc("register_user", { p_email: email, p_password: password, p_name: name });
  if (error) return { error: error.message, fields };
  const { error: e2 } = await supabase.auth.signInWithPassword({ email, password });
  if (e2) return { error: e2.message, fields };
  redirect("/app/onboarding");
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  const next = String(fd.get("next") || "/app");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "email_not_confirmed" || /not confirmed/i.test(error.message)) {
      const { error: sendErr } = await supabase.auth.resend({
        type: "signup", email,
        options: { emailRedirectTo: `${await getOrigin()}/auth/callback?next=/app/onboarding` },
      });
      if (sendErr && emailUndeliverable(sendErr)) {
        // Supabase can't email right now: don't lock the seller out.
        const failed = await letInWithoutEmail(supabase, email, password);
        if (failed) return { error: failed === "Invalid login credentials" ? "Email or password is incorrect." : friendly(failed), fields: { email } };
        redirect(next.startsWith("/app") ? next : "/app");
      }
      return {
        error: sendErr ? "Please verify your email first. We sent you a link a moment ago, check your inbox." : `Please verify your email first. We just sent a new link to ${email}.`,
        fields: { email, unverified: "1" },
      };
    }
    return { error: error.message === "Invalid login credentials" ? "Email or password is incorrect." : error.message, fields: { email } };
  }
  redirect(next.startsWith("/app") ? next : "/app");
}

export async function resendVerification(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Enter your email first." };
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup", email,
    options: { emailRedirectTo: `${await getOrigin()}/auth/callback?next=/app/onboarding` },
  });
  if (error) return { error: friendly(error.message) };
  return { ok: `A new verification link is on its way to ${email}.` };
}

export async function forgotPassword(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "That email doesn't look right.", fields: { email } };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await getOrigin()}/auth/callback?next=/reset-password`,
  });
  if (error) return { error: friendly(error.message), fields: { email } };
  // Same message whether or not the account exists, so emails can't be probed.
  return { ok: `If an account exists for ${email}, a reset link is on its way. Check your inbox and spam folder.` };
}

export async function resetPassword(_: FormState, fd: FormData): Promise<FormState> {
  const password = String(fd.get("password") || "");
  const confirm = String(fd.get("confirm") || "");
  if (password.length < 8) return { error: "Use at least 8 characters for the password." };
  if (password !== confirm) return { error: "The two passwords don't match." };
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "This reset link has expired. Ask for a new one." };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: friendly(error.message) };
  redirect("/app?reset=1");
}

async function googleEnabled() {
  try {
    const r = await supabaseFetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
    });
    const s = (await r.json()) as { external?: { google?: boolean } };
    return Boolean(s.external?.google);
  } catch {
    return true; // can't tell; let Supabase decide
  }
}

export async function signInWithGoogle(fd: FormData): Promise<void> {
  const next = String(fd.get("next") || "/app");
  // Without this check a disabled provider shows the user a raw JSON error page.
  if (!(await googleEnabled())) redirect("/login?notice=google-off");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${await getOrigin()}/auth/callback?next=${encodeURIComponent(next.startsWith("/app") ? next : "/app")}` },
  });
  if (error || !data.url) redirect("/login?notice=google-error");
  redirect(data.url);
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
