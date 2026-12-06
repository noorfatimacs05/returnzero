import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Log in" };

export default async function Page({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  return (
    <LoginForm
      next={typeof sp.next === "string" ? sp.next : undefined}
      notice={typeof sp.notice === "string" ? sp.notice : undefined}
    />
  );
}
