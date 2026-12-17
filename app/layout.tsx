import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "HutaoBot — Sticker Studio",
  description: "Buat sticker WhatsApp dari gambar, video, GIF, dan audio dengan mudah.",
  applicationName: "HutaoBot"
};
export const viewport: Viewport = { themeColor: "#090909", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}