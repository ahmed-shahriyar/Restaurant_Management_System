import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
      proxy: {
    '/staff': 'http://localhost:5000',
    '/customers': 'http://localhost:5000',
    '/products': 'http://localhost:5000',
    '/orders': 'http://localhost:5000',
    '/order-details': 'http://localhost:5000',
  },
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
