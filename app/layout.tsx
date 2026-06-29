import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import { SmoothScroll } from "@/components/shared/SmoothScroll";
import { Toaster } from "sonner";
import { CustomCursor } from "@/components/shared/CustomCursor";
import { QueryProvider } from "@/components/shared/QueryProvider";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PrimeXElectronics — Electric · Electronics · Accessories",
    template: "%s | PrimeXElectronics",
  },
  description:
    "Discover premium electronics, cutting-edge gadgets, and innovative accessories at PrimeXElectronics. Shop the latest smartphones, laptops, audio equipment, and more.",
  keywords: [
    "electronics",
    "gadgets",
    "smartphones",
    "laptops",
    "accessories",
    "PrimeX",
    "premium electronics",
  ],
  authors: [{ name: "PrimeXElectronics" }],
  creator: "PrimeXElectronics",
  publisher: "PrimeXElectronics",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://primexelectronics.com"
  ),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_SITE_URL,
    siteName: "PrimeXElectronics",
    title: "PrimeXElectronics — Electric · Electronics · Accessories",
    description:
      "Discover premium electronics, cutting-edge gadgets, and innovative accessories.",
    images: [
      {
        url: "/logo.jpg",
        width: 1200,
        height: 630,
        alt: "PrimeXElectronics",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PrimeXElectronics",
    description:
      "Discover premium electronics, cutting-edge gadgets, and innovative accessories.",
    images: ["/logo.jpg"],
  },
  icons: {
    icon: "/logo.jpg",
    shortcut: "/logo.jpg",
    apple: "/logo.jpg",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased bg-background text-foreground`}
        suppressHydrationWarning
      >
        <QueryProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
            disableTransitionOnChange={false}
          >
            <SmoothScroll>
              <CustomCursor />
              <WhatsAppButton />
              {children}
              <Toaster
                position="top-right"
                toastOptions={{
                  style: {
                    background: "hsl(var(--card))",
                    color: "hsl(var(--card-foreground))",
                    border: "1px solid hsl(var(--border))",
                  },
                }}
              />
            </SmoothScroll>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
