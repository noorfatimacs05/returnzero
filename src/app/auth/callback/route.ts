import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

/**
 * Landing point for every link Supabase sends the user back with:
 * Google sign-in, "verify your email" and "reset your password".
 * Supabase uses PKCE, so we get either ?code=… or ?token_hash=…&type=….
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const rawNext = url.searchParams.get("next") || "/app";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/app";
  const to = (path: string) => NextResponse.redirect(new URL(path, url.origin));

  const errorDesc = url.searchParams.get("error_description");
  if (errorDesc) return to(`/login?notice=${encodeURIComponent(errorDesc)}`);

  const supabase = await createClient();
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return to(next);
    // Link opened in a different browser: the email is already verified by Supabase,
    // the session just can't be handed over here. Ask them to log in.
    return to("/login?notice=verified");
  }
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return to(type === "recovery" ? "/reset-password" : next);
  }
  return to("/login?notice=link-expired");
}
