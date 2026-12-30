import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "@fontsource/jost/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shudh — 100% Pure Cotton Sanitary Pads | For a Pure You",
  description: "Shudh pads are made with pure cotton: soft on skin, breathable all day. Order on WhatsApp, pay by UPI or cash on delivery.",
  icons: { icon: "/images/shudh-emblem.png" },
  openGraph: { title: "Shudh — For a Pure You", description: "100% pure cotton sanitary pads.", images: ["/images/shudh-lockup.png"] },
};

export const viewport: Viewport = { themeColor: "#2E6417" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
