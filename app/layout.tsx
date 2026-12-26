import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { NavStateProvider } from "@/app/components/NavStateProvider";
import { MotionProvider } from "@/app/components/MotionProvider";
import { PageTransition } from "@/app/components/PageTransition";
import { PortfolioChrome } from "@/app/components/PortfolioChrome";
import { SwarmContent } from "@/app/components/SwarmContent";
import { HomeHero } from "@/app/components/HomeHero";
import { Renovation } from "@/app/components/Renovation";
import { SelectionHandles } from "@/app/components/SelectionHandles";
import { SkipLink } from "@/app/components/SkipLink";
import { WorkDisk } from "@/app/components/WorkDisk";
import { site } from "@/app/config/site";
import "./globals.css";
import "./signature.css";
import "./work.css";

const inter = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: site.wordmark,
  description: `${site.name}, ${site.role}.`,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} overscroll-none [scrollbar-width:none] antialiased`}>
      <body className="bg-canvas font-sans text-base text-emphasis">
        <HomeHero />
        <Renovation />
        <SelectionHandles />
        <div className="hidden lg:contents">
          <MotionProvider>
            <NavStateProvider>
              <SkipLink />
              <WorkDisk />
              <PortfolioChrome />
              <PageTransition />
              <main id="content" tabIndex={-1} className="page-chrome outline-none empty:hidden px-gutter pt-8 pb-16 lg:mr-sidebar lg:px-gutter-lg lg:pt-10">
                <SwarmContent>{children}</SwarmContent>
              </main>
            </NavStateProvider>
          </MotionProvider>
        </div>
      </body>
    </html>
  );
}
