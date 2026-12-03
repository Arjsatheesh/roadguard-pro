import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ToastProvider } from "@/components/ui/toast-provider";
import { MobileSosDock } from "@/components/layout/mobile-sos-dock";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RoadGuard Pro | 24/7 Roadside Assistance Across India",
  description:
    "Fast, reliable roadside assistance — towing, puncture repair, fuel delivery, battery jump start, and more. Help within minutes, anywhere in India.",
  keywords: [
    "roadside assistance",
    "towing service India",
    "emergency fuel delivery",
    "flat tire help",
    "car breakdown",
    "RoadGuard Pro",
  ],
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('rg-theme');if(t!=='light'){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground pb-20 md:pb-0">
        <ThemeProvider>
          <ToastProvider>
            {children}
            <MobileSosDock />
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
