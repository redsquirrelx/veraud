import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import path from 'path'

/// <reference types="vitest/config" />

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, path.resolve(process.cwd(), ".."), '')

  return {
    plugins: [
      react(),
      {
        // Los tests viven en tests/units/frontend/ y tests/integration/frontend/, fuera del árbol que tiene node_modules.
        // Resuelve sus imports desnudos como si estuvieran en frontend/.
        name: "resolve-unit-test-deps-from-frontend",
        enforce: "pre",
        async resolveId(source, importer) {
          const normalizedImporter = importer?.replace(/\\/g, "/") ?? ""
          if (!importer || !(normalizedImporter.includes("/tests/units/frontend/") || normalizedImporter.includes("/tests/integration/frontend/"))) return null
          if (source.startsWith(".") || source.startsWith("/") || source.startsWith("\0")) return null
          const resolved = await this.resolve(source, path.resolve(process.cwd(), "package.json"), { skipSelf: true })
          return resolved?.id ?? null
        }
      }
    ],
    envDir: "..",
    server: {
      port: Number(env.PORT_FRONTEND ?? 5173),
      allowedHosts: env.HOST.split(",").map(e => e.trim()),
      fs: {
        allow: [path.resolve(process.cwd(), "..")]
      }
    },
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test-setup.ts"]
    }
  }
})
