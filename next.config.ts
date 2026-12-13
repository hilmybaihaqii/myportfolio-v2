import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Folder induk punya package-lock.json sendiri; tetapkan proyek ini sebagai root
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
