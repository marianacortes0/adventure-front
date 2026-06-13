import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fija la raíz de Turbopack a este proyecto: hay un package-lock.json suelto
  // en el home del usuario que confundía la inferencia del workspace root.
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
