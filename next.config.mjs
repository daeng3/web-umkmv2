/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Supabase Storage public URLs: https://<project-ref>.supabase.co/storage/v1/object/public/...
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  // We don't ship an ESLint config in this scaffold; don't fail the build on it.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
