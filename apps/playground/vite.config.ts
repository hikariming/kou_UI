import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import { i18n } from "./i18n/plugin.ts";

const page = (path: string) => resolve(import.meta.dirname, path);

export default defineConfig({
  // Relative paths, so the build works at a domain root and in a subfolder
  base: "./",
  appType: "mpa",
  plugins: [i18n(), react(), vue({ template: { compilerOptions: { hoistStatic: false } } }), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        home: page("index.html"),
        admin: page("admin/index.html"),
        dispatch: page("dispatch/index.html"),
        gallery: page("gallery/index.html")
      }
    }
  },
  server: {
    port: 4180,
    host: "127.0.0.1"
  }
});
