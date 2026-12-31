import type { Metadata, Viewport } from "next";
import { fontClasses } from "./fonts";
import "./globals.css";
import "./styles/shelf.css";
import "./styles/pages.css";
import "./styles/cards.css";
import "./styles/visuals.css";
import "./styles/desk.css";
import "./styles/endterm.css";
import "./styles/written.css";
import "./styles/landing.css";
import "./styles/motion.css";
import "./styles/mobile.css";
import { TopBar } from "@/components/TopBar";
import { WelcomeStrip } from "@/components/HomeStats";
import { ArchiveBanner } from "@/components/Archived";
import { Footer } from "@/components/Footer";
import { PepperProvider } from "@/components/PepperProvider";
import { PageMotion, PepperCurtain } from "@/components/Motion";
import { KitchenNews } from "@/components/KitchenNews";
import { NamePrompt } from "@/components/NamePrompt";
import { Rescore } from "@/components/Rescore";
import { PickUp } from "@/components/PickUp";
import { Tour } from "@/components/Tour";
import { ReportButton } from "@/components/ReportIssue";
import { Safe } from "@/components/SelfHeal";
import { VisitCount } from "@/components/VisitCount";
import { dateScript, healScript, themeScript } from "@/lib/boot";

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
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={fontClasses}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript + ";" + dateScript + ";" + healScript }} />
      </head>
      <body>
        <a href="#main" className="sr-only">Skip to content</a>
        <PepperProvider>
          <ArchiveBanner />
          <div className="topstack">
            <Safe><TopBar /></Safe>
            <Safe><WelcomeStrip /></Safe>
          </div>
          <PageMotion>{children}</PageMotion>
          <Safe><Footer /></Safe>
          <Safe><ReportButton /></Safe>
          <Safe><Rescore /></Safe>
          <Safe><KitchenNews /></Safe>
          <Safe><PickUp /></Safe>
          <Safe><Tour /></Safe>
          <Safe><NamePrompt /></Safe>
          <Safe><PepperCurtain /></Safe>
        </PepperProvider>
        {process.env.VERCEL_ENV === "production" && <Safe><VisitCount /></Safe>}
      </body>
    </html>
  );
}
