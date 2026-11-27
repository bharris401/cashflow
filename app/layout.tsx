import { cookies } from "next/headers";
import { ThemeSelector } from "@/components/theme-selector";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { version } from "@/package.json";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cashflow Predictor",
  description: "A mobile-first cashflow forecast tool for future balances and upcoming expenses.",
  icons: {
    icon: { url: "/cashflow-icon.png", type: "image/png" },
    apple: "/cashflow-icon.png",
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const theme = (await cookies()).get("cashflow-theme")?.value === "light" ? "light" : "dark";
  return (
    <html
      lang="en"
      data-theme={theme}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <div className="mx-auto flex w-full max-w-7xl justify-end px-4 pt-4 sm:px-6 lg:px-8"><ThemeSelector initialTheme={theme} /></div>
        {children}
        <footer className="footer footer-center mx-auto w-full max-w-7xl px-4 py-5 text-xs text-ui-muted sm:px-6 lg:px-8">
          <p>Cashflow Predictor <span className="font-mono" aria-label={`Version ${version}`}>v{version}</span></p>
        </footer>
      </body>
    </html>
  );
}
