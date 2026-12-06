"use client";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { Eye, EyeSlash, CircleNotch, EnvelopeSimple, CheckCircle } from "@phosphor-icons/react";
import {
  login, signup, forgotPassword, resetPassword, resendVerification, signInWithGoogle, type FormState,
} from "@/app/actions/auth";
import { btn, input, Field } from "./ui";

function Password({ name = "password", autoComplete, placeholder = "At least 8 characters" }: { name?: string; autoComplete: string; placeholder?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input name={name} type={show ? "text" : "password"} className={input + " pr-11"} autoComplete={autoComplete} required minLength={8} placeholder={placeholder} />
      <button type="button" onClick={() => setShow(!show)} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-faint hover:text-ink" aria-label={show ? "Hide password" : "Show password"}>
        {show ? <EyeSlash size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button disabled={pending} className={btn.primary + " h-11 w-full"}>
      {pending && <CircleNotch size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

function ErrorBox({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return <p role="alert" className="rounded-xl bg-bad-soft px-3 py-2 text-sm text-bad">{children}</p>;
}
function OkBox({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return <p role="status" className="rounded-xl bg-ok-soft px-3 py-2 text-sm text-ok">{children}</p>;
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.95H1.27v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.37-2.29v-3.1H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.39l4-3.1z" />
      <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.43-3.43A11.94 11.94 0 0 0 12 0 12 12 0 0 0 1.27 6.61l4 3.1C6.22 6.88 8.87 4.77 12 4.77z" />
    </svg>
  );
}

function GoogleSubmit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className={btn.ghost + " h-11 w-full gap-2.5"}>
      {pending ? <CircleNotch size={16} className="animate-spin" /> : <GoogleMark />}
      {label}
    </button>
  );
}

function GoogleButton({ next, label = "Continue with Google" }: { next?: string; label?: string }) {
  return (
    <form action={signInWithGoogle}>
      <input type="hidden" name="next" value={next || "/app"} />
      <GoogleSubmit label={label} />
    </form>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3 py-1 text-xs text-faint">
      <span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" />
    </div>
  );
}

const NOTICES: Record<string, { tone: "ok" | "bad"; text: string }> = {
  verified: { tone: "ok", text: "Your email is verified. Log in to continue." },
  "link-expired": { tone: "bad", text: "That link has expired or was already used. Ask for a new one." },
  "google-off": { tone: "bad", text: "Google sign-in isn't switched on for this site yet. Use your email for now." },
  "google-error": { tone: "bad", text: "We couldn't start Google sign-in. Please try again." },
};

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  const [resend, resendAction, resending] = useActionState<FormState, FormData>(resendVerification, {});
  const n = notice ? NOTICES[notice] ?? { tone: "bad" as const, text: notice } : null;
  return (
    <div className="space-y-4">
      <div className="mb-7">
        <h1 className="text-[28px] font-bold tracking-[-0.02em]">Welcome back</h1>
        <p className="mt-1 text-sm text-muted">Log in to see today&apos;s orders.</p>
      </div>
      {n && (n.tone === "ok" ? <OkBox>{n.text}</OkBox> : <ErrorBox>{n.text}</ErrorBox>)}
      <form action={action} noValidate className="space-y-4">
        <input type="hidden" name="next" value={next || "/app"} />
        <Field label="Email"><input name="email" type="email" className={input} autoComplete="email" defaultValue={state.fields?.email} placeholder="you@store.pk" required /></Field>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[13px] font-medium">Password</span>
            <Link href="/forgot-password" className="text-[13px] font-medium text-accent hover:underline">Forgot password?</Link>
          </div>
          <Password autoComplete="current-password" />
        </div>
        <ErrorBox>{state.error}</ErrorBox>
        <Submit pending={pending}>Log in</Submit>
      </form>
      <Divider />
      <GoogleButton next={next} />
      {state.fields?.unverified && (
        <form action={resendAction} className="space-y-2">
          <input type="hidden" name="email" value={state.fields.email} />
          <button disabled={resending} className={btn.ghost + " h-10 w-full"}>{resending && <CircleNotch size={16} className="animate-spin" />} Send the verification link again</button>
          <OkBox>{resend.ok}</OkBox>
          <ErrorBox>{resend.error}</ErrorBox>
        </form>
      )}
      <p className="pt-2 text-center text-sm text-muted">New to ReturnZero? <Link href="/signup" className="font-medium text-ink underline underline-offset-4">Create an account</Link></p>
    </div>
  );
}

function CheckEmail({ email }: { email: string }) {
  const [resend, resendAction, resending] = useActionState<FormState, FormData>(resendVerification, {});
  return (
    <div className="fade-in text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-accent-soft text-accent"><EnvelopeSimple size={28} weight="duotone" /></span>
      <h1 className="mt-5 text-[26px] font-bold tracking-[-0.02em]">Check your email</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">We sent a verification link to <span className="font-semibold text-ink">{email}</span>. Click it to finish creating your account.</p>
      <ul className="mx-auto mt-6 max-w-[300px] space-y-2 text-left text-sm text-muted">
        <li className="flex gap-2"><CheckCircle size={18} weight="fill" className="shrink-0 text-accent" />The link opens your store setup.</li>
        <li className="flex gap-2"><CheckCircle size={18} weight="fill" className="shrink-0 text-accent" />Can&apos;t find it? Check your spam folder.</li>
      </ul>
      <form action={resendAction} className="mt-6 space-y-2">
        <input type="hidden" name="email" value={email} />
        <button disabled={resending} className={btn.ghost + " h-10 w-full"}>{resending && <CircleNotch size={16} className="animate-spin" />} Send the link again</button>
        <OkBox>{resend.ok}</OkBox>
        <ErrorBox>{resend.error}</ErrorBox>
      </form>
      <p className="pt-5 text-sm text-muted">Already verified? <Link href="/login" className="font-medium text-ink underline underline-offset-4">Log in</Link></p>
    </div>
  );
}

export function SignupForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signup, {});
  if (state.checkEmail) return <CheckEmail email={state.checkEmail} />;
  return (
    <div className="space-y-4">
      <div className="mb-7">
        <p className="mb-3 text-xs font-semibold text-accent">Step 1 of 2 · Your account</p>
        <h1 className="text-[28px] font-bold tracking-[-0.02em]">Stop paying for returns</h1>
        <p className="mt-1 text-sm text-muted">Free for your first 50 orders a month.</p>
      </div>
      <form action={action} noValidate className="space-y-4">
        <Field label="Full name"><input name="name" className={input} autoComplete="name" defaultValue={state.fields?.name} placeholder="Hira Malik" required /></Field>
        <Field label="Email"><input name="email" type="email" className={input} autoComplete="email" defaultValue={state.fields?.email} placeholder="you@store.pk" required /></Field>
        <Field label="Password"><Password autoComplete="new-password" /></Field>
        <ErrorBox>{state.error}</ErrorBox>
        <Submit pending={pending}>Continue</Submit>
      </form>
      <Divider />
      <GoogleButton next="/app/onboarding" label="Sign up with Google" />
      <p className="pt-2 text-center text-sm text-muted">Already have an account? <Link href="/login" className="font-medium text-ink underline underline-offset-4">Log in</Link></p>
    </div>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(forgotPassword, {});
  return (
    <form action={action} noValidate className="space-y-4">
      <div className="mb-7">
        <h1 className="text-[28px] font-bold tracking-[-0.02em]">Forgot your password?</h1>
        <p className="mt-1 text-sm text-muted">Enter your email and we&apos;ll send you a link to set a new one.</p>
      </div>
      <Field label="Email"><input name="email" type="email" className={input} autoComplete="email" defaultValue={state.fields?.email} placeholder="you@store.pk" required /></Field>
      <ErrorBox>{state.error}</ErrorBox>
      <OkBox>{state.ok}</OkBox>
      <Submit pending={pending}>Send reset link</Submit>
      <p className="pt-2 text-center text-sm text-muted">Remembered it? <Link href="/login" className="font-medium text-ink underline underline-offset-4">Back to log in</Link></p>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(resetPassword, {});
  return (
    <form action={action} noValidate className="space-y-4">
      <div className="mb-7">
        <h1 className="text-[28px] font-bold tracking-[-0.02em]">Set a new password</h1>
        <p className="mt-1 text-sm text-muted">Choose something you haven&apos;t used before.</p>
      </div>
      <Field label="New password"><Password autoComplete="new-password" /></Field>
      <Field label="Type it again"><Password name="confirm" autoComplete="new-password" placeholder="Same password again" /></Field>
      <ErrorBox>{state.error}</ErrorBox>
      <Submit pending={pending}>Save new password</Submit>
      <p className="pt-2 text-center text-sm text-muted"><Link href="/forgot-password" className="font-medium text-ink underline underline-offset-4">Send a new reset link</Link></p>
    </form>
  );
}
