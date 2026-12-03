import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev only: lets a phone on the home network load the dev server's scripts
  // (http://192.168.x.x:<port>). Next blocks non-localhost origins by default.
  allowedDevOrigins: ["192.168.*.*"],
};

export default nextConfig;
