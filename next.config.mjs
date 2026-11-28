/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  // Only add basePath & assetPrefix if your URL is username.github.io/repo-name
  // (Omit both lines if using username.github.io or a custom domain)
basePath: "/cproject-web",
assetPrefix: "/cproject-web/",
};

export default nextConfig;