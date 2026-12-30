import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { checkCloudConfig } from "./src/services/cloudConfig.ts";

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  checkCloudConfig(
    env,
    command === "build" &&
      (mode === "cloud" || process.env.VERCEL_ENV === "production"),
  );
  return { plugins: [react()] };
});
