import type { Metadata } from "next";
import LoginClient from "./LoginClient";

export const metadata: Metadata = {
  title: "Log in",
  description: "Enter Beyond the Block — a local fan-made voxel session.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return <LoginClient />;
}
