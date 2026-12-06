"use client";
import { Printer } from "@phosphor-icons/react";
import { btn } from "./ui";

export function PrintButton() {
  return <button onClick={() => window.print()} className={btn.primary}><Printer size={16} /> Print label</button>;
}
