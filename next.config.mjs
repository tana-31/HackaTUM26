/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["@prisma/client"],
  // ship the demo database with every server function (copied to /tmp on Vercel)
  outputFileTracingIncludes: { "/**": ["./prisma/demo.db"] },
};
export default nextConfig;
