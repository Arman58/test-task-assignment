/** @type {import('next').NextConfig} */
const nextConfig = {
  // Silence "multiple lockfiles" warning when repo root has another package-lock
  turbopack: { root: process.cwd() },
};

export default nextConfig;
