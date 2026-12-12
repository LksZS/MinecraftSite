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
    default: "Minecraft — An Independent Interactive Experience",
    template: "%s — Minecraft · Independent Concept",
  },
  description:
    "A fan-made, interactive exploration of Minecraft: the worlds, the ways you build, the creatures, the community. An independent concept project, not affiliated with Mojang or Microsoft.",
  applicationName: "Minecraft · Independent Concept",
  keywords: ["Minecraft", "voxel", "sandbox", "WebGL", "Three.js", "concept", "fan project"],
  authors: [{ name: "Independent fan project" }],
  openGraph: {
    title: "MINECRAFT — An Independent Interactive Experience",
    description: "Explore the Overworld, the Nether and the End. Build block by block. Meet what lives there.",
    type: "website",
  },
  robots: { index: true, follow: true },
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
