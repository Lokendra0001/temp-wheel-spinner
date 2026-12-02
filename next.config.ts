import type { NextConfig } from "next";
// The parent folder has its own lockfiles; pin the root to this project.
const config: NextConfig = { turbopack: { root: __dirname }, devIndicators: false };
export default config;
