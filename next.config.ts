import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdf-parse and mammoth use Node.js built-ins; exclude from webpack bundling
  serverExternalPackages: ["pdf-parse", "mammoth"],
};

export default nextConfig;
