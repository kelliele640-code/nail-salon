import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { ActionBar } from "@/components/ActionBar";
import { DemoBar } from "@/components/DemoBar";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant", subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"],
});
const jost = Jost({ variable: "--font-jost", subsets: ["latin"], weight: ["300", "400", "500"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://pedinnailshoward.com"),
  title: { default: "Pedi N Nails Howard", template: "%s · Pedi N Nails Howard, Toronto" },
  description: "Manicures, pedicures, Gel-X, acrylics and nail art in Toronto. Book online.",
  // Draft: remove once real details are in, so search engines can list the site.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`} data-scroll-behavior="smooth">
      {/* The inline script adds "has-hero" before first paint, so the homepage header doesn't jump once React loads. */}
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: 'if(location.pathname==="/")document.body.classList.add("has-hero")' }} />
        <DemoBar />
        <Header />
        <main id="top">{children}</main>
        <Footer />
        <ActionBar />
      </body>
    </html>
  );
}
