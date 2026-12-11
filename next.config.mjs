/** @type {import('next').NextConfig} */
const nextConfig = {
  // Genera una carpeta mínima para ejecutar en Docker (ver Dockerfile)
  output: 'standalone',
  // No detener la compilación por avisos de estilo de código
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
