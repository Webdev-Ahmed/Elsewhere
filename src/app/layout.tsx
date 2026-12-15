import type { Metadata } from "next";
import { ViewTransition } from "react";
import "@fontsource/shippori-mincho/500.css";
import "@fontsource/zen-kaku-gothic-new/400.css";
import "@fontsource/zen-kaku-gothic-new/500.css";
import "./globals.css";
import { SiteFooter } from "@/components/SiteFooter";
import { WorldOpener } from "@/components/worlds/WorldOpener";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: { default: "Elsewhere", template: "%s | Elsewhere" },
  description: "An archive for fictional worlds.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="flex min-h-svh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:bg-sheet focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <ViewTransition name="site-header" default="none">
          <SiteHeader />
        </ViewTransition>
        <main id="main" className="flex flex-1 flex-col">
          {children}
        </main>
        <ViewTransition name="site-footer" default="none">
          <SiteFooter />
        </ViewTransition>
        <WorldOpener />
      </body>
    </html>
  );
}
