import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { business } from "../features/public-site/business";

export const metadata: Metadata = {
  title: business.name,
  icons: { icon: "/brand/cabinet-74.png" },
  description: `Онлайн-запис у барбершоп ${business.name} у Харкові.`,
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uk">
      <body className="grid min-h-svh place-items-center">{children}</body>
    </html>
  );
}
