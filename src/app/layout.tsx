import type { Metadata } from "next";
import { Archivo_Black, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart";

const logo = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-logo",
});

const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "SixSeven",
  description: "Streetwear from SixSeven: tees, hoodies, bottoms and accessories.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${logo.variable} ${sans.variable}`}>
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
