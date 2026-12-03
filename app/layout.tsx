import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Bengali, Noto_Sans_Devanagari, Noto_Sans_Tamil, Sora } from "next/font/google";
import { FAQ, PRICING, SITE } from "@/lib/constants";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { CursorGlow } from "@/components/ui/CursorGlow";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap" });
const sora = Sora({ subsets: ["latin", "latin-ext"], weight: ["500", "600", "700", "800"], variable: "--font-sora", display: "swap" });
// Indic scripts load only when their characters appear on screen (unicode-range), so they are not preloaded.
const deva = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: ["400", "500", "600", "700"], variable: "--font-noto-deva", display: "swap", preload: false });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], weight: ["500", "700"], variable: "--font-noto-tamil", display: "swap", preload: false });
const bengali = Noto_Sans_Bengali({ subsets: ["bengali"], weight: ["500", "700"], variable: "--font-noto-bengali", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: SITE.title,
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "AI ad maker",
    "photo to ad",
    "Instagram ad creator",
    "WhatsApp status ads",
    "Hindi ad maker",
    "ad creative generator India",
    "small business marketing",
  ],
  authors: [{ name: SITE.company, url: SITE.url }],
  creator: SITE.company,
  publisher: SITE.company,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#07070B",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

function JsonLd() {
  const plans = PRICING.plans.map((p) => ({
    "@type": "Offer",
    name: p.name,
    price: String(p.price.INR.monthly),
    priceCurrency: "INR",
    category: "subscription",
  }));
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: SITE.name,
      applicationCategory: "DesignApplication",
      operatingSystem: "Web",
      url: SITE.url,
      description: SITE.description,
      inLanguage: ["en", "hi", "ta", "bn"],
      offers: plans,
      featureList: [
        "Automatic business category detection",
        "AI background scenes",
        "8 ad styles per photo",
        "Editable text layers",
        "English, Hindi, Hinglish and regional languages",
        "Brand kit",
        "Every platform size in one click",
        "Bulk mode for 50 products",
      ],
      publisher: {
        "@type": "Organization",
        name: SITE.company,
        url: SITE.url,
        email: SITE.email,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.items.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe here: all values are our own constants
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable} ${deva.variable} ${tamil.variable} ${bengali.variable}`} suppressHydrationWarning>
      <body>
        <JsonLd />
        <SmoothScroll>{children}</SmoothScroll>
        <CursorGlow />
      </body>
    </html>
  );
}
