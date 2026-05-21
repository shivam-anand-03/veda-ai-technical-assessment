import "../styles/globals.css";
import type { Metadata, Viewport } from "next";

import { AppRootProviders } from "@/components/providers/app-root-providers";
import { appfonts } from "@/fonts";
import { cn } from "@/lib/utils";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "Upgence",
    template: "%s | Upgence",
  },
  description: "",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function AppRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased",
          appfonts,
        )}
      >
        <AppRootProviders>
          <main>{children}</main>
        </AppRootProviders>
      </body>
    </html>
  );
}
