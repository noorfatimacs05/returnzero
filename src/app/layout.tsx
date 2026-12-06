import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono, Instrument_Serif } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const sans = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400", style: ["italic", "normal"] });

export const metadata: Metadata = {
  title: { default: "ReturnZero: confirm every COD order before it ships", template: "%s · ReturnZero" },
  description: "ReturnZero stops refused cash-on-delivery parcels. AI turns WhatsApp messages into orders, a shared risk network flags fake buyers, and customers confirm with one tap before you ship.",
};

export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f7f8f6" }, { media: "(prefers-color-scheme: dark)", color: "#0a100f" }] };

const themeScript = `try{var t=localStorage.getItem('rz-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable} ${serif.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        {children}
        <Toaster position="top-center" toastOptions={{ className: "!rounded-xl !border !border-line !bg-surface !text-ink !shadow-none !font-sans" }} />
      </body>
    </html>
  );
}
