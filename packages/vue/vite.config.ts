import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: { entry: { index: "src/index.ts", locales: "src/locales.ts", icons: "src/icons.ts", markdown: "src/markdown.ts" }, formats: ["es"] },
    minify: false,
    rollupOptions: { external: ["vue", /^@kou-ui\/tokens/] }
  }
});
