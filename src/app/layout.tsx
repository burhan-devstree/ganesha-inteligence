import type { Metadata, Viewport } from "next";
import { Noto_Sans, Outfit } from "next/font/google";
import { SmoothScroll } from "@/components/SmoothScroll";
import { DemoProvider } from "@/lib/demo";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { RouteEffects } from "@/components/site/RouteEffects";
import { NextPage } from "@/components/page/NextPage";
import "./globals.css";

// The client's own pair, as used on ganeshaecosphere.com: Noto Sans for
// headings and figures, Outfit for running text.
const heading = Noto_Sans({
  variable: "--font-noto",
  subsets: ["latin"],
  display: "swap",
});
const body = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const DESCRIPTION =
  "Ganesha Intelligence: a working preview of the manufacturing intelligence and breakdown management platform proposed for Ganesha Ecosphere's PET Chips division. Powered by DevsTree. All figures are sample data.";

export const metadata: Metadata = {
  title: {
    default: "Ganesha Intelligence | Proposal demo for Ganesha Ecosphere",
    template: "%s | Ganesha Intelligence",
  },
  description: DESCRIPTION,
  applicationName: "Ganesha Intelligence",
  authors: [{ name: "DevsTree", url: "https://www.devstree.com/" }],
  creator: "DevsTree",
  publisher: "DevsTree",
  keywords: ["Ganesha Intelligence", "manufacturing intelligence", "PET chips", "breakdown management", "Dynamics 365", "plant dashboards"],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Ganesha Intelligence",
    title: "Ganesha Intelligence | Proposal demo for Ganesha Ecosphere",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: "Ganesha Intelligence | Proposal demo for Ganesha Ecosphere",
    description: DESCRIPTION,
  },
  appleWebApp: { title: "Ganesha Intelligence" },
  // a private proposal demo: keep it out of search engines
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#123530",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${heading.variable} ${body.variable} antialiased`}>
      <body>
        <SmoothScroll>
          <DemoProvider>
            <RouteEffects />
            <Nav />
            <main id="main">{children}</main>
            <NextPage />
            <Footer />
          </DemoProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
