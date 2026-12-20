import type { Metadata, Viewport } from "next";
import { Anton, Caveat, Inter, Space_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";
import "./styles/shelf.css";
import "./styles/pages.css";
import "./styles/visuals.css";
import { auth } from "@/auth";
import { getUser } from "@/lib/store";
import { TopBar } from "@/components/TopBar";
import { WelcomeStrip } from "@/components/HomeStats";
import { Footer } from "@/components/Footer";
import { PepperProvider } from "@/components/PepperProvider";
import { ReportButton } from "@/components/ReportIssue";
import { themeScript } from "@/components/ThemeToggle";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-mono", display: "swap" });
const pixel = Space_Grotesk({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-pixel", display: "swap" });
const hand = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-hand", display: "swap" });
const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Pepper — TDS end-term prep", template: "%s · Pepper" },
  description: "An unofficial study shelf for the Tools in Data Science end term, made by a student with Claude.",
  robots: { index: false, follow: false },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2eee4" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f0e" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const email = session?.user?.email ?? null;
  let name: string | null = session?.user?.name ?? null;
  if (email) {
    try {
      name = (await getUser(email))?.display_name ?? name;
    } catch {
      /* DB unavailable — fall back to the session name */
    }
  }
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${mono.variable} ${pixel.variable} ${hand.variable} ${display.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main" className="sr-only">Skip to content</a>
        <PepperProvider signedIn={!!email}>
          <TopBar signedIn={!!email} name={name} />
          <WelcomeStrip />
          <main id="main">{children}</main>
          <Footer />
          <ReportButton />
        </PepperProvider>
      </body>
    </html>
  );
}
