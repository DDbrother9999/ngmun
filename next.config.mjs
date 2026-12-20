/** @type {import('next').NextConfig} */
const nextConfig = {
    basePath: '/ngmun',

    images: {
      unoptimized: true,
      domains: ['res.cloudinary.com']
    },
    env: {
        NEXT_PUBLIC_BASE_PATH: '/ngmun',
        NEXT_PUBLIC_APPS_SCRIPT_URL: process.env.APPS_SCRIPT_URL || '',
    },
    publicRuntimeConfig: {
        basePath: '/ngmun',
      },

    async redirects() {
      return [
        { source: '/', destination: '/ngmun', basePath: false, permanent: false },
      ];
    },
  };


  export default function config(phase) {
    if (phase === 'phase-production-build' && !process.env.APPS_SCRIPT_URL) {
      throw new Error('APPS_SCRIPT_URL must be set when building: the email signup is built with it.');
    }
    return nextConfig;
  }
