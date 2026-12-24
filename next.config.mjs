/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export for S3 + CloudFront / AWS Amplify Hosting.
  output: "export",
  // Emit <route>/index.html directories so static hosts resolve clean URLs without custom per-route rewrites.
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
        stream: false,
        canvas: false,
      };
    }
    config.resolve.alias = {
      ...config.resolve.alias,
      canvas: false,
    };
    return config;
  },
};

export default nextConfig;
