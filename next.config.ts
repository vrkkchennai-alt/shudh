import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static site — no server needed. Upload the "out" folder to any host (Vercel, Netlify, Hostinger, GoDaddy…).
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
