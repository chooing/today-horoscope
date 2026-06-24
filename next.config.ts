import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 'use cache' + cacheLife 사용을 위한 Cache Components 활성화 (Next 16, unstable_cache 대체).
  cacheComponents: true,
};

export default nextConfig;
