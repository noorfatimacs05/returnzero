# Auth setup: email verification, forgot password, Google sign-in

The code is done. These are the dashboard steps only you can do.
Supabase project: `rovlrvmpqoqnickhkfda` · https://supabase.com/dashboard/project/rovlrvmpqoqnickhkfda

## 1. Redirect URLs (do this first, 1 minute)
Supabase → **Authentication → URL Configuration**
- **Site URL:** `https://returnzero-phi.vercel.app`.
- **Redirect URLs → Add URL:**
  - `http://localhost:3000/**`
  - `https://returnzero-phi.vercel.app/**`
- Save.

## 2. Google sign-in (about 10 minutes)
**A. Google Cloud** → https://console.cloud.google.com
1. Top bar → project picker → **New project** → name `ReturnZero` → Create, then select it.
2. **APIs & Services → OAuth consent screen** → Get started:
   - App name `ReturnZero`, support email = your Gmail → Next
   - Audience: **External** → Next → contact email → Finish / Create.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**
   - Application type: **Web application**, name `ReturnZero web`
   - **Authorized redirect URIs → Add URI:** `https://rovlrvmpqoqnickhkfda.supabase.co/auth/v1/callback`
   - Create → copy the **Client ID** and **Client secret**.
4. If the consent screen says "Testing", either click **Publish app** (Audience page), or add each tester's Gmail under **Test users**. In Testing mode only listed Gmail accounts can sign in.

**B. Supabase** → **Authentication → Sign In / Providers → Google**
- Turn **Enable Sign in with Google** on, paste Client ID and Client secret → Save.

Test: `http://localhost:3000/login` → "Continue with Google".

## 3. Emails that reach everyone (about 5 minutes)
Supabase's built-in email only reaches people in your Supabase team, and only 2 to 3 an hour.
Use your Gmail instead:
1. https://myaccount.google.com/security → turn on **2-Step Verification**.
2. https://myaccount.google.com/apppasswords → name it `Supabase` → copy the 16-letter password (no spaces).
3. Supabase → **Authentication → Emails → SMTP Settings** → Enable custom SMTP:
   - Sender email: your Gmail · Sender name: `ReturnZero`
   - Host `smtp.gmail.com` · Port `465` · Username: your Gmail · Password: the app password
   - Save.
4. Supabase → **Authentication → Rate Limits** → "Rate limit for sending emails" → raise to e.g. `100` per hour → Save.

## 4. Vercel environment variables (before deploying)
Vercel → project `returnzero` → **Settings → Environment Variables**
- `GEMINI_MODEL` = `gemini-3.5-flash-lite` (the old value no longer works)
- `EMAIL_VERIFICATION` = `on` (add it; leave it off if you skip step 3)

## What happens if emails can't be sent
With `EMAIL_VERIFICATION=on`, if Supabase hits its email limit, has no SMTP, or refuses the address:
- **Sign up:** the account is created anyway and the seller goes straight to store setup.
- **Log in with an unverified account:** we try to resend the link; if that can't be sent, the account is confirmed (only with the correct password) and the seller is logged in.
- **Forgot password** can't fall back (the link is the only proof it's you); it shows a "try again in a few minutes" message.
