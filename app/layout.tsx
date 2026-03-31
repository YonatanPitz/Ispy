import type { Metadata } from "next";
import { Baloo_2 } from "next/font/google";
import "./globals.css";

const baloo = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "I Spy! - Find Hidden Objects",
  description:
    "A fun I Spy game for kids! Pick a theme and find all the hidden objects in colorful scenes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${baloo.variable} h-full`}>
      <body className="min-h-full flex flex-col font-baloo antialiased">
        {children}
      </body>
    </html>
  );
}
