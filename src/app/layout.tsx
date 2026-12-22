import type { Metadata } from "next";
import {
  Barlow_Condensed,
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { PortfolioProvider } from "@/components/providers/PortfolioProvider";
import { PageTransitionProvider } from "@/components/providers/PageTransitionProvider";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";
import { TopographicBg } from "@/components/layout/TopographicBg";
import { TelemetryNavbar } from "@/components/layout/TelemetryNavbar";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { CinematicPreloader } from "@/components/layout/CinematicPreloader";
import { GlobalThreeStage } from "@/components/three/GlobalThreeStage";

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Priyanshu Bhardwaj — Backend Engineer & AI Systems",
  description:
    "Backend Engineer & AI Systems developer — 4x Production Intern across Decawork AI (YC S26), American Express, Interact AI, and Examate.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${barlowCondensed.variable} ${instrumentSerif.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('portfolio-theme');var m=(t==='dark'||t==='light')?t:'light';document.documentElement.setAttribute('data-theme',m);document.documentElement.style.colorScheme=m;}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full bg-[#090A0B] text-white selection:bg-[#D2FF00] selection:text-[#090A0B]">
        <PortfolioProvider>
          <PageTransitionProvider>
            <SmoothScrollProvider>
              <CinematicPreloader />
              <TopographicBg />
              <GlobalThreeStage />
              <div aria-hidden="true" className="grain-overlay fixed inset-0 z-[1] opacity-50" />
              <TelemetryNavbar />
              <CommandPalette />
              <CustomCursor />
              <div className="relative z-10">{children}</div>
            </SmoothScrollProvider>
          </PageTransitionProvider>
        </PortfolioProvider>
      </body>
    </html>
  );
}
