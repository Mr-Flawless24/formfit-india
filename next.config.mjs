/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export for S3 + CloudFront. Public pages contain no server code.
  output: "export",
  // Fallback for pages served behind CloudFront custom error responses.
  trailingSlash: false,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
