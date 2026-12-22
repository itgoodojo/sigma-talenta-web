import { Mona_Sans, Inter, Geist_Mono } from "next/font/google";

export const monaSans = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
});

export const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const fontClassName = `${monaSans.variable} ${inter.variable} ${geistMono.variable}`;
