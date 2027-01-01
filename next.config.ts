import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  agentRules: false,
  redirects: async () => [
    { source: '/login', destination: '/', permanent: false },
    { source: '/errors', destination: '/connections', permanent: false },
  ],
};

export default nextConfig;
