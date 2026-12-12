import type { Metadata } from "next";
import LoginClient from "./LoginClient";

export const metadata: Metadata = {
  title: "Log in",
  description: "A local fan-made Minecraft session — no account, nothing sent anywhere.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return <LoginClient />;
}
