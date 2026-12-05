/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export for S3 + CloudFront / AWS Amplify Hosting.
  output: "export",
  // Emit <route>/index.html directories so static hosts resolve clean URLs without custom per-route rewrites.
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
