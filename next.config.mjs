/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
      unoptimized: true,
      domains: ['res.cloudinary.com']
    },
    env: {
        NEXT_PUBLIC_APPS_SCRIPT_URL: process.env.APPS_SCRIPT_URL || '',
    },

    async redirects() {
      return [
        { source: '/', destination: '/ngmun', permanent: false },
        { source: '/ngmun/:path+', destination: '/:path+', permanent: true },
      ];
    },

    async rewrites() {
      return [
        { source: '/bg/:guide', destination: '/bg/:guide.pdf' },
      ];
    },
  };


  export default function config(phase) {
    if (phase === 'phase-production-build' && !process.env.APPS_SCRIPT_URL) {
      throw new Error('APPS_SCRIPT_URL must be set when building: the email signup is built with it.');
    }
    return nextConfig;
  }
