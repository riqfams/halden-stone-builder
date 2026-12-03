import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const sans = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter-tight",
  display: "swap",
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

const description =
  "Concept site by Ariq for Halden Stone Builders, a fictional design-and-build company. We build what lasts.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Halden Stone Builders — We build what lasts.",
    template: "%s — Halden Stone Builders",
  },
  description,
  openGraph: {
    type: "website",
    siteName: "Halden Stone Builders (concept)",
    title: "Halden Stone Builders — We build what lasts.",
    description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Halden Stone Builders — We build what lasts.",
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#0E0E0C",
  colorScheme: "dark",
};

/*
 * Runs before first paint:
 * - "js": load-in elements start hidden (see globals.css)
 * - "intro": show the CSS preloader once per session, never under reduced motion
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var r=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r&&!sessionStorage.getItem('hs-intro')){d.classList.add('intro','intro-played');sessionStorage.setItem('hs-intro','1');setTimeout(function(){d.classList.remove('intro')},1300)}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        {/* Preloader: pure CSS (draw logo mark, then reveal), so it never waits for JS. Max 1.2s. */}
        <div className="preloader" aria-hidden="true">
          <svg width="56" height="56" viewBox="0 0 22 22" focusable="false">
            <path
              d="M11 1.5 20 6.5V15.5L11 20.5 2 15.5V6.5Z M2 6.5 11 11.5 20 6.5 M11 11.5V20.5"
              fill="none"
              stroke="#D9A441"
              strokeWidth="0.6"
              pathLength={1}
            />
          </svg>
        </div>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
