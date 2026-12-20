import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { NavStateProvider } from "@/app/components/NavStateProvider";
import { MotionProvider } from "@/app/components/MotionProvider";
import { Sidebar } from "@/app/components/Sidebar";
import { TopBar } from "@/app/components/TopBar";
import { Renovation } from "@/app/components/Renovation";
import { site } from "@/app/config/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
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
        <Renovation />
        <div className="hidden lg:contents">
          <a
            href="#content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-tile focus:bg-wash focus:px-3 focus:py-2 focus:text-ink"
          >
            Skip to content
          </a>
          <MotionProvider>
            <NavStateProvider>
              <Sidebar />
              <TopBar />
              <main id="content" className="px-gutter pt-8 pb-16 lg:ml-sidebar lg:px-gutter-lg lg:pt-10">
                {children}
              </main>
            </NavStateProvider>
          </MotionProvider>
        </div>
      </body>
    </html>
  );
}
