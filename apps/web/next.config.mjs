/** @type {import('next').NextConfig} */
import fs from 'fs';
const packageJson = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url)));

const nextConfig = {
  env: {
    NEXT_PUBLIC_APP_VERSION: packageJson.version,
  },
  transpilePackages: [
    '@reactive-resume/ui',
    '@reactive-resume/utils',
    '@reactive-resume/schema',
    '@reactive-resume/config',
    '@reactive-resume/resume',
    '@reactive-resume/pdf',
    '@reactive-resume/fonts',
  ],
  experimental: {
    swcPlugins: [
      ['@lingui/swc-plugin', {}],
    ],
  },
};

export default nextConfig;
