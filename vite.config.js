import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // GitHub Pages project-site deployment:
  // Set this to "/YOUR-REPOSITORY-NAME/" if deploying to a project repository.
  base: "/",
});