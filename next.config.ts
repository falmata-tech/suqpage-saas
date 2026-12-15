import createNextIntlPlugin from "next-intl/plugin";
import { platformAssetRewrites } from "./lib/platform-assets";
import { platformEnvironment } from "./lib/platform-environment.mjs";
import type { NextConfig } from "next";
import { trustedOriginPolicy } from "./lib/trusted-origins";

const isDev = process.env.NODE_ENV !== "production";
const distDir = platformEnvironment().SUQPAGE_NEXT_DIST_DIR || ".next";
if (distDir !== ".next" && !/^\.next-acceptance\/(?:suqpage|mirtpage)-acceptance-[A-Za-z0-9_-]+$/.test(distDir)) {
  throw new Error("SUQPAGE_NEXT_DIST_DIR must identify a generated Suqpage acceptance directory");
}
const tsconfigPath = platformEnvironment().SUQPAGE_NEXT_TSCONFIG || "tsconfig.json";
if (tsconfigPath !== "tsconfig.json" && !/^\.acceptance-tsconfig-(?:suqpage|mirtpage)-acceptance-[A-Za-z0-9_-]+\.json$/.test(tsconfigPath)) {
  throw new Error("SUQPAGE_NEXT_TSCONFIG must identify a generated Suqpage acceptance config");
}
const originPolicy = trustedOriginPolicy(process.env);
const serverActionOrigins = originPolicy.serverActionHosts;
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://tile.openstreetmap.org",
  "font-src 'self' data:",
  "connect-src 'self' https://tile.openstreetmap.org",
  "frame-src 'self' https://www.youtube-nocookie.com https://www.tiktok.com https://www.facebook.com https://www.instagram.com",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const publicEnvironment = platformEnvironment();
const nextConfig: NextConfig = {
  env: {
    AFRICMADE_BUILD_SOURCE: /^[a-f0-9]{40}$/.test(process.env.COMMIT_REF || "") ? process.env.COMMIT_REF! : "",
    AFRICMADE_BUILD_SITE: /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(process.env.SITE_ID || "") ? process.env.SITE_ID! : "",
    AFRICMADE_BUILD_DEPLOY: /^[a-f0-9]{24}$/.test(process.env.DEPLOY_ID || "") ? process.env.DEPLOY_ID! : "",
    NEXT_PUBLIC_SUQPAGE_PWA_ENABLED: publicEnvironment.NEXT_PUBLIC_SUQPAGE_PWA_ENABLED ?? "true",
    NEXT_PUBLIC_SUQPAGE_MAP_PROVIDER: publicEnvironment.NEXT_PUBLIC_SUQPAGE_MAP_PROVIDER ?? "osm-standard",
    NEXT_PUBLIC_SUQPAGE_TIKTOK_URL: publicEnvironment.NEXT_PUBLIC_SUQPAGE_TIKTOK_URL ?? "",
    NEXT_PUBLIC_SUQPAGE_YOUTUBE_URL: publicEnvironment.NEXT_PUBLIC_SUQPAGE_YOUTUBE_URL ?? "",
  },
  poweredByHeader: false,
  distDir,
  typescript: { tsconfigPath },
  allowedDevOrigins: isDev ? originPolicy.devResourceHostnames : undefined,
  experimental: {
    // A restored Turbopack dev cache can repeatedly reload open tabs after a restart.
    // https://github.com/vercel/next.js/issues/100251
    turbopackFileSystemCacheForDev: false,
    serverActions: { bodySizeLimit: "6mb", allowedOrigins: serverActionOrigins },
  },
  async rewrites() { return [...platformAssetRewrites]; },
  async redirects() {
    return [
      { source: "/discover", destination: "/", permanent: false },
      { source: "/sponsors", destination: "/featured", permanent: false },
    ];
  },
  outputFileTracingIncludes: {
    "/*": [
      "./lib/world-place-catalog.json",
      "./node_modules/next/dist/server/lib/source-maps.js",
      "./node_modules/next/dist/server/lib/lru-cache.js",
      "./node_modules/@img/sharp-linux-x64/**/*",
      "./node_modules/@img/sharp-libvips-linux-x64/**/*",
    ],
  },
  outputFileTracingExcludes: {
    "/*": [
      "./.env*",
      "./.git/**/*",
      "./.local/**/*",
      "./backups/**/*",
      "./data/**/*",
      "./public/uploads/runtime/**/*",
      "./test-results/**/*",
      "./playwright-report/**/*",
      "./app/**/*",
      "./docs/**/*",
      "./scripts/**/*",
      "./showroom-sdk/**/*",
      "./specs/**/*",
      "./public/**/*",
      "./*.md",
      "./Dockerfile",
      "./docker-compose.yml",
      "./package-lock.json",
    ],
  },
  async headers() { return [
    { source: "/sw.js", headers: [
      ...securityHeaders,
      { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
      { key: "Service-Worker-Allowed", value: "/" },
    ] },
    { source: "/manifest.webmanifest", headers: [
      ...securityHeaders,
      { key: "Cache-Control", value: "public, max-age=3600, must-revalidate" },
    ] },
    { source: "/(.*)", headers: securityHeaders },
    ...["/login", "/request", "/dashboard/:path*", "/invite/:path*", "/preview/:path*", "/auth/:path*", "/contact-success", "/blocked-businesses", "/offline"].map(source=>({source,headers:[
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
    ]})),
    ...["/tracking/:path*", "/api/tracking/:path*", "/api/mobile/v1/tracking/:path*"].map(source=>({source,headers:[
      { key: "Cache-Control", value: "private, no-store" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
    ]})),
    { source: "/transport-plan", headers: [
      { key: "Cache-Control", value: "private, no-store" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
    ] },
    { source: "/api/transport-plan", headers: [
      { key: "Cache-Control", value: "private, no-store" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
    ] },
    { source: "/api/mobile/v1/transport-plan", headers: [
      { key: "Cache-Control", value: "private, no-store" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
    ] },
  ]; },
};
export default createNextIntlPlugin("./i18n/request.ts")(nextConfig);
