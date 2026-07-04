import type { Metadata } from "next";
import Script from "next/script";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import "@/styles/globals.css";

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

const BING_VERIFY = process.env.NEXT_PUBLIC_BING_VERIFY;

export const metadata: Metadata = {
  metadataBase: new URL("https://enishi-lab.com"),
  title: {
    default: "ENISHI-LAB — テクノロジーで、人間らしさを守る。",
    template: "%s | ENISHI-LAB",
  },
  description:
    "ENISHI-LABは、人の縁・記憶・暮らしを豊かにするプロダクトを作る会社です。Family Quest、MGX、ご縁ノートなど、人間らしい時間を取り戻すためのツールを開発しています。",
  openGraph: {
    type: "website",
    locale: "ja_JP",
    url: "https://enishi-lab.com",
    siteName: "ENISHI-LAB",
    title: "ENISHI-LAB — テクノロジーで、人間らしさを守る。",
    description:
      "ENISHI-LABは、人の縁・記憶・暮らしを豊かにするプロダクトを作る会社です。",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "ENISHI-LAB",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ENISHI-LAB — テクノロジーで、人間らしさを守る。",
    description:
      "ENISHI-LABは、人の縁・記憶・暮らしを豊かにするプロダクトを作る会社です。",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  ...(BING_VERIFY && {
    verification: {
      other: { "msvalidate.01": BING_VERIFY },
    },
  }),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.png" type="image/png" sizes="1254x1254" />
        <link rel="apple-touch-icon" href="/logo-icon.png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var t = localStorage.getItem('enishi-theme');
                if (t) document.documentElement.setAttribute('data-theme', t);
              } catch(e) {}
            `,
          }}
        />
        {/* Schema.org Organization + WebSite */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://enishi-lab.com/#organization",
                  name: "ENISHI-LAB",
                  url: "https://enishi-lab.com",
                  logo: {
                    "@type": "ImageObject",
                    url: "https://enishi-lab.com/logo.png",
                  },
                  description:
                    "テクノロジーで人間の縁・記憶・暮らしを豊かにするプロダクトを作る会社。",
                  foundingDate: "2024",
                  address: {
                    "@type": "PostalAddress",
                    addressCountry: "JP",
                  },
                },
                {
                  "@type": "WebSite",
                  "@id": "https://enishi-lab.com/#website",
                  url: "https://enishi-lab.com",
                  name: "ENISHI-LAB",
                  description: "テクノロジーで、人間らしさを守る。",
                  publisher: {
                    "@id": "https://enishi-lab.com/#organization",
                  },
                },
              ],
            }),
          }}
        />
      </head>
      <body>
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_ID}');
              `}
            </Script>
          </>
        )}
        <Header />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
