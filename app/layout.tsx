import type { Metadata, Viewport } from "next";
import { Anton, Caveat, Fraunces, Inter, Space_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";
import "./styles/shelf.css";
import "./styles/pages.css";
import "./styles/visuals.css";
import "./styles/desk.css";
import "./styles/endterm.css";
import "./styles/mobile.css";
import { TopBar } from "@/components/TopBar";
import { WelcomeStrip } from "@/components/HomeStats";
import { Footer } from "@/components/Footer";
import { PepperProvider } from "@/components/PepperProvider";
import { Tour } from "@/components/Tour";
import { ReportButton } from "@/components/ReportIssue";
import { themeScript } from "@/components/ThemeToggle";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-mono", display: "swap" });
const pixel = Space_Grotesk({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-pixel", display: "swap" });
const hand = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-hand", display: "swap" });
const serif = Fraunces({ subsets: ["latin"], weight: ["600"], variable: "--font-serif", display: "swap" });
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

/** No sign-in check here: that would make every page render per visitor. See PepperProvider. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${mono.variable} ${pixel.variable} ${hand.variable} ${display.variable} ${serif.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main" className="sr-only">Skip to content</a>
        <PepperProvider>
          <TopBar />
          <WelcomeStrip />
          <main id="main">{children}</main>
          <Footer />
          <ReportButton />
          <Tour />
        </PepperProvider>
      </body>
    </html>
  );
}
