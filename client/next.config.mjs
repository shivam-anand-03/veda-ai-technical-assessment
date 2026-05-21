/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [],
  output: "standalone",
  ...(process.env.NODE_ENV !== "production"
    ? {
        allowedDevOrigins: [
         "*"
        ],
      }
    : {}),
};

export default nextConfig;
