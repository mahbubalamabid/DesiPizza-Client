const nextConfig = {
  reactCompiler: true,
  serverExternalPackages: ["mongodb"],
  experimental: {
    cpus: 2,
  },
  async rewrites() {
    const backend = (
      process.env.BACKEND_URL ||
      process.env.NEXT_PUBLIC_SERVER_URL ||
      "http://localhost:5000"
    ).replace(/\/$/, "");
    return [
      {
        source: "/backend/:path*",
        destination: `${backend}/:path*`,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
