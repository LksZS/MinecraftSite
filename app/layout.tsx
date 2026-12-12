import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "@fontsource/silkscreen/400.css";
import "@fontsource/silkscreen/700.css";
import "./globals.css";
import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";
import Cursor from "@/components/layout/Cursor";
import EasterEgg from "@/components/layout/EasterEgg";
import TexturePackBoot from "@/components/layout/TexturePackBoot";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Preloader from "@/components/layout/Preloader";
import { PageTransition } from "@/components/layout/PageTransition";
import ChromeGate from "@/components/layout/ChromeGate";

export const metadata: Metadata = {
  title: {
    default: "BEYOND THE BLOCK — Explore. Create. Discover.",
    template: "%s — BEYOND THE BLOCK",
  },
  description:
    "An immersive, independent interactive experience set in a voxel universe. Explore five biomes, build in the Block Lab, meet the creatures, craft, and create — all in your browser.",
  applicationName: "Beyond The Block",
  keywords: ["Minecraft", "voxel", "WebGL", "interactive", "Three.js", "concept"],
  authors: [{ name: "Beyond The Block" }],
  openGraph: {
    title: "BEYOND THE BLOCK",
    description: "A world without limits. Your imagination is the only boundary.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#101711",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <body className="min-h-screen bg-obsidian text-bone">
        <ChromeGate kind="chrome">
          <SmoothScroll />
          <Preloader />
          <EasterEgg />
          <TexturePackBoot />
          <Navigation />
        </ChromeGate>
        <Cursor />
        <PageTransition>{children}</PageTransition>
        <ChromeGate kind="footer">
          <Footer />
        </ChromeGate>
      </body>
    </html>
  );
}
