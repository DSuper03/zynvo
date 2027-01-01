const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: `
      default-src 'self';
      base-uri 'self';
      object-src 'none';
      frame-ancestors 'none';
      script-src 'self' 'unsafe-eval' 'unsafe-inline' https://*.clerk.accounts.dev https://clerk.accounts.dev https://clerk.com https://clerk.zynvosocial.com https://clerk.zynvosocial.com https://challenges.cloudflare.com https://www.googletagmanager.com https://accounts.google.com https://apis.google.com https://www.gstatic.com https://us-assets.i.posthog.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://adservice.google.com https://partner.googleadservices.com https://www.google.com https://*.adtrafficquality.google https://*.protect.clerk.com;
      script-src-elem 'self' 'unsafe-inline' https://*.clerk.accounts.dev https://clerk.accounts.dev https://clerk.com https://clerk.zynvosocial.com https://clerk.zynvosocial.com https://challenges.cloudflare.com https://www.googletagmanager.com https://accounts.google.com https://apis.google.com https://www.gstatic.com https://us-assets.i.posthog.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://adservice.google.com https://partner.googleadservices.com https://www.google.com https://*.adtrafficquality.google https://*.protect.clerk.com;
      style-src 'self' 'unsafe-inline';
      img-src 'self' data: blob: https: http: https://i.pinimg.com https://images.unsplash.com https://source.unsplash.com https://i.pravatar.cc https://ik.imagekit.io https://api.dicebear.com https://example.com https://api.qrserver.com https://img.clerk.com https://*.clerk.accounts.dev https://clerk.zynvosocial.com https://clerk.zynvosocial.com https://*.googleusercontent.com https://ssl.gstatic.com https://www.googletagmanager.com https://www.google-analytics.com https://s3-us-west-2.amazonaws.com https://*.tile.openstreetmap.org https://tiles.openfreemap.org https://demotiles.maplibre.org;
      connect-src 'self' data: https://zynvo-backend-worker.anirbanghosh060.workers.dev https://upload.imagekit.io https://api.dicebear.com https://api.qrserver.com https://*.clerk.accounts.dev https://clerk.accounts.dev https://clerk.com https://clerk.zynvosocial.com https://www.google-analytics.com https://www.googletagmanager.com https://tiles.openfreemap.org https://demotiles.maplibre.org https://accounts.google.com https://www.googleapis.com https://oauth2.googleapis.com https://www.gstatic.com https://clerk-telemetry.com https://us.i.posthog.com https://us-assets.i.posthog.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.adtrafficquality.google https://*.protect.clerk.com:*;
      font-src 'self' data:;
      frame-src 'self' https://www.youtube-nocookie.com https://*.clerk.accounts.dev https://clerk.accounts.dev https://clerk.com https://clerk.zynvosocial.com https://clerk.zynvosocial.com https://accounts.google.com https://challenges.cloudflare.com https://www.instagram.com https://instagram.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com https://*.adtrafficquality.google https://*.protect.clerk.com;
      worker-src 'self' blob:;
    `
      .replace(/\s{2,}/g, ' ')
      .trim(),
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
];

import bundleAnalyzer from '@next/bundle-analyzer';
import { withSentryConfig } from '@sentry/nextjs';

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

// BACKEND_BASE_URL is server-only and never exposed to the browser.
// Do NOT replace this with NEXT_PUBLIC_ — that would defeat the proxy layer.
// The frontend calls /api/v1/* and /api/v2/* which are handled by the Next.js
// catch-all proxy routes in src/app/api/v1/[...path] and src/app/api/v2/[...path].

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    // OpenNext bundles are also validated with the standalone tsc command;
    // existing application type errors should not prevent Worker packaging.
    ignoreBuildErrors: true,
  },
  // Next 16 uses Turbopack by default; empty config acknowledges plugins may add webpack
  turbopack: {},
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'source.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'ik.imagekit.io',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'api.dicebear.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'example.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'i.pinimg.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'api.qrserver.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'img.clerk.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'logo.clearbit.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.google.com',
        port: '',
        pathname: '/s2/favicons',
      },
      {
        protocol: 'https',
        hostname: 'google.com',
        port: '',
        pathname: '/s2/favicons',
      },
    ],
  },

  reactStrictMode: true,
  // ESLint is configured via next lint / eslint config (not in next.config in Next 15+)
  experimental: {
    // Keep production builds within CI and developer-machine memory limits.
    cpus: 2,
    webpackMemoryOptimizations: true,
    // optimizeCss requires critters package - disabled for now
    optimizeCss: false,
    externalDir: true,
  },

  // Performance optimizations
  compiler: {
    // Remove console.log in production
    removeConsole:
      process.env.NODE_ENV === 'production'
        ? { exclude: ['error', 'warn'] }
        : false,
  },

  // Tree-shake some icon libraries for smaller bundles
  // NOTE: React Icons is left as-is because its package layout
  // does not support per-icon deep imports like "react-icons/fa/FaSchool".
  modularizeImports: {
    'lucide-react': {
      transform: 'lucide-react/dist/esm/icons/{{kebabCase member}}',
    },
    '@tabler/icons-react': {
      transform: '@tabler/icons-react/dist/esm/icons/{{member}}',
    },
  },
  async redirects() {
    return [
      // Keep the canonical host consistent now that Cloudflare serves the zone.
      // This also prevents the apex from exposing a stale origin response.
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'zynvosocial.com',
          },
        ],
        destination: 'https://www.zynvosocial.com/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'app.zynvosocial.com',
          },
        ],
        destination: 'https://www.zynvosocial.com/application',
        permanent: true,
      },
      {
        source: '/campus-social-media',
        destination: '/',
        permanent: true,
      },
      {
        source: '/ai-social-platform',
        destination: '/',
        permanent: true,
      },
      {
        source: '/intelligent-networking',
        destination: '/',
        permanent: true,
      },
    ];
  },
  compress: true,
  poweredByHeader: false,
  generateEtags: true,

  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [
      {
        source: '/ingest/static/:path*',
        destination: 'https://us-assets.i.posthog.com/static/:path*',
      },
      {
        source: '/ingest/array/:path*',
        destination: 'https://us-assets.i.posthog.com/array/:path*',
      },
      {
        source: '/ingest/:path*',
        destination: 'https://us.i.posthog.com/:path*',
      },
      // The generic /api/* → backend rewrite has been intentionally removed.
      // All /api/v1/* and /api/v2/* traffic is handled by Next.js catch-all
      // route handlers in src/app/api/v1/[...path] and src/app/api/v2/[...path].
      // The backend URL is a server-only secret (BACKEND_BASE_URL) and is
      // never sent to the browser.
    ];
  },
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value:
              process.env.NODE_ENV === 'development'
                ? 'exp://192.168.0.101:8081'
                : 'https://zynvosocial.com',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type, Authorization, X-Request-Id',
          },
          {
            key: 'Access-Control-Allow-Credentials',
            value: 'true',
          },
        ],
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Platform-Type',
            value: 'Agentic Social Media Platform',
          },
          {
            key: 'X-Platform-Name',
            value: 'Zynvo',
          },
          {
            key: 'X-Platform-Category',
            value: 'AI-Powered Campus Networking',
          },
          {
            key: 'X-Content-Classification',
            value: 'Intelligent Social Media Platform',
          },
          ...securityHeaders,
          {
            key: 'Link',
            value:
              '</llms.txt>; rel="llms", </sitemap.xml>; rel="sitemap", </.well-known/agent-index.json>; rel="http://dns-aid.org/rel/agent-index", </.well-known/agent-card.json>; rel="service-doc", </.well-known/api-catalog>; rel="api-catalog"',
          },
        ],
      },
      {
        source: '/sitemap.xml',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=3600',
          },
          {
            key: 'Content-Type',
            value: 'application/xml',
          },
        ],
      },
      {
        source: '/robots.txt',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=3600',
          },
          {
            key: 'Content-Type',
            value: 'text/plain',
          },
        ],
      },
    ];
  },
};

// Apply bundle analyzer and export
const bundledConfig = withBundleAnalyzer(nextConfig);

export default withSentryConfig(bundledConfig, {
  // Set SENTRY_AUTH_TOKEN in CI to upload source maps.
  authToken: process.env.SENTRY_AUTH_TOKEN,
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  silent: !process.env.CI,
  tunnelRoute: '/monitoring',
  disableLogger: true,
  widenClientFileUpload: true,
});
