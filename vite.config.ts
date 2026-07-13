import { defineConfig } from "vite";
import vinext from "vinext";
import { nitro } from "nitro/vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ command }) => {
  const isProductionBuild = command === "build";

  return {
    server: {
      host: "0.0.0.0",
      port: 3000,
      allowedHosts: ["terminal.local"],
    },

    plugins: [
      tailwindcss(),
      vinext(),

      // Nitro is required for Vercel builds,
      // but currently causes Vinext development-server errors.
      ...(isProductionBuild ? [nitro()] : []),
    ],
  };
});