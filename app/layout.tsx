import type { Metadata, Viewport } from "next";
import { Mukta, Yatra_One } from "next/font/google";
import "./globals.css";

const display = Yatra_One({ weight: "400", subsets: ["latin"], variable: "--display" });
const body = Mukta({ weight: ["500", "700"], subsets: ["latin"], variable: "--body" });

export const metadata: Metadata = {
  title: "Kundali & Vastu Spin Wheel",
  description: "Spin the wheel for Kundali, palmistry and Vastu offers.",
};
export const viewport: Viewport = { themeColor: "#073f3d" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
