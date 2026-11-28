/** @type {import('next').NextConfig} */
const isExport = process.env.NEXT_EXPORT === 'true' || 
                 process.env.npm_lifecycle_event === 'build:static' ||
                 process.env.npm_lifecycle_event === 'export';

let rawBackend = (process.env.BACKEND_URL || 'http://localhost:8080').trim();
if (rawBackend && !rawBackend.startsWith('http://') && !rawBackend.startsWith('https://')) {
  rawBackend = `https://${rawBackend}`;
}
const BACKEND_URL = rawBackend.replace(/\/$/, '');

const nextConfig = {
  ...(isExport ? { output: 'export', trailingSlash: true, images: { unoptimized: true } } : {}),
  reactStrictMode: true,
  // 1. Remove X-Powered-By: Next.js header
  poweredByHeader: false,
  // 2. Disable browser source maps in production
  productionBrowserSourceMaps: false,
  // 3. Strip console logs in production bundles to avoid leaking state/data
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error'] } : false,
  },
  ...(!isExport ? {
    // 4. Hardened Security Headers (Anti-Clickjacking, Anti-MIME Sniffing, XSS filtering)
    async headers() {
      return [
        {
          source: '/:path*',
          headers: [
            { key: 'X-DNS-Prefetch-Control', value: 'on' },
            { key: 'X-XSS-Protection', value: '1; mode=block' },
            { key: 'X-Frame-Options', value: 'DENY' },
            { key: 'X-Content-Type-Options', value: 'nosniff' },
            { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
            { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' },
          ],
        },
      ];
    },
    async rewrites() {
      return [
        {
          source: '/api/:path*',
          destination: `${BACKEND_URL}/api/:path*`,
        },
        {
          source: '/uploads/:path*',
          destination: `${BACKEND_URL}/uploads/:path*`,
        },
      ];
    },
  } : {}),
};

export default nextConfig;

