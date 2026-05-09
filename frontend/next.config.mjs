/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    esmExternals: false,
  },
  transpilePackages: [
    'antd',
    '@ant-design/icons',
    '@ant-design/icons-svg',
    '@ant-design/cssinjs',
    '@rc-component/util',
    '@rc-component/trigger',
    'rc-util',
    'rc-pagination',
    'rc-picker',
    'rc-tree',
    'rc-table',
    'rc-input',
    'rc-menu',
    'rc-notification',
    'rc-tooltip',
    'rc-dialog',
    'rc-dropdown',
  ],
};

export default nextConfig;
