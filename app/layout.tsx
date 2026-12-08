import type { Metadata } from "next";
import localFont from "next/font/local";
import { Gochi_Hand } from "next/font/google";
import "./globals.css";

const urbanist = localFont({
  src: "../public/fonts/Urbanist/Urbanist-VariableFont_wght.ttf",
  variable: "--nf-urbanist",
  weight: "100 900",
});

const googleSans = localFont({
  src: "../public/fonts/Google_Sans_Flex/GoogleSansFlex-VariableFont.ttf",
  variable: "--nf-google-sans",
  weight: "100 900",
});

const bigShoulders = localFont({
  src: "../public/fonts/Big_Shoulders/BigShoulders-VariableFont_opsz,wght.ttf",
  variable: "--nf-big-shoulders",
  weight: "100 900",
});

const gochi = Gochi_Hand({
  subsets: ["latin"],
  variable: "--nf-gochi",
  weight: "400",
});

export const metadata: Metadata = {
  title: "codedbysahil",
  description: "Design engineer — mobile, web, and product.",
  icons: { icon: "/images/favIcon.jpeg" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${urbanist.variable} ${googleSans.variable} ${bigShoulders.variable} ${gochi.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
